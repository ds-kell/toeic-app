// Chỉ áp phần Android của config plugin expo-widgets, kèm nút phát âm cho widget.
//
// 1) Plugin gốc luôn thêm target extension + App Group cho iOS khi có ios.bundleIdentifier, dù không có
//    widget iOS nào → dễ làm hỏng bản build IPA. Widget iOS chưa làm nên bỏ qua hẳn phần iOS.
//    Khi làm widget iOS: thay plugin này bằng "expo-widgets" kèm cấu hình ios.supportedFamilies.
//
// 2) Widget chạy trong runtime riêng, không phát được âm thanh. Nút 🔊 trong widget có
//    target "speak|<tên res/raw>|<en-US|en-GB>|<từ>"; ta ghi đè lớp <Widget>Provider do expo-widgets
//    sinh ra để bắt target đó và phát file âm thanh làm sẵn (MediaPlayer) hoặc TTS của máy.
//    Ghi ở withFinalizedMod để chạy SAU withDangerousMod của expo-widgets (không bị ghi đè).
const fs = require('fs');
const path = require('path');
const { withFinalizedMod } = require('expo/config-plugins');
const withAndroidWidgets = require('expo-widgets/plugin/build/android/withAndroidWidgets').default;

const providerKt = (pkg, cls, name) => `package ${pkg}

import android.content.Context
import android.content.Intent
import expo.modules.widgets.ExpoWidgetsAppWidgetProvider

// TỰ SINH bởi plugins/withAndroidWidgetsOnly.js — đừng sửa tay.
// Bắt 2 loại target riêng của app trước khi expo-widgets xử lý:
//   "speak|…" → phát âm (WidgetSpeaker), "open" → mở app.
class ${cls} : ExpoWidgetsAppWidgetProvider(${JSON.stringify(name)}) {
  override fun onReceive(context: Context, intent: Intent) {
    val target = intent.getStringExtra("expo.modules.widgets.extra.TARGET")
    if (intent.action == "expo.modules.widgets.ACTION_WIDGET_INTERACTION" && target != null) {
      if (target.startsWith("speak|")) {
        val pending = goAsync()
        WidgetSpeaker.speak(context.applicationContext, target) { pending.finish() }
        return
      }
      if (target == "open") {
        context.packageManager.getLaunchIntentForPackage(context.packageName)?.let { launch ->
          launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)
          try {
            context.startActivity(launch)
          } catch (e: Exception) {
            android.util.Log.w("HardWordsWidget", "Không mở được app từ widget", e)
          }
        }
        return
      }
    }
    super.onReceive(context, intent)
  }
}
`;

const speakerKt = (pkg) => `package ${pkg}

import android.content.Context
import android.media.MediaPlayer
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale
import java.util.concurrent.atomic.AtomicBoolean

// TỰ SINH bởi plugins/withAndroidWidgetsOnly.js — đừng sửa tay.
// Phát âm cho nút 🔊 của widget. target = "speak|<tên res/raw>|<en-US|en-GB>|<từ>".
object WidgetSpeaker {
  private val main = Handler(Looper.getMainLooper())
  private var player: MediaPlayer? = null
  private var tts: TextToSpeech? = null
  private var ttsReady = false
  private val waiting = mutableListOf<() -> Unit>()

  fun speak(context: Context, target: String, onDone: () -> Unit) {
    val parts = target.split("|", limit = 4)
    val res = parts.getOrNull(1).orEmpty()
    val accent = parts.getOrNull(2).orEmpty()
    val text = parts.getOrNull(3).orEmpty()
    val finished = AtomicBoolean(false)
    val done: () -> Unit = { if (finished.compareAndSet(false, true)) onDone() }
    // Không giữ receiver quá lâu dù file/TTS không báo xong
    main.postDelayed({ done() }, 9000)
    main.post {
      if (res.isNotEmpty() && playClip(context, res, done)) return@post
      if (text.isNotEmpty()) speakTts(context, text, accent, done) else done()
    }
  }

  private fun playClip(context: Context, res: String, done: () -> Unit): Boolean {
    val id = context.resources.getIdentifier(res, "raw", context.packageName)
    if (id == 0) return false
    return try {
      player?.release()
      val p = MediaPlayer.create(context, id) ?: return false
      player = p
      p.setOnCompletionListener { mp ->
        mp.release()
        if (player === mp) player = null
        done()
      }
      p.setOnErrorListener { mp, _, _ ->
        mp.release()
        if (player === mp) player = null
        done()
        true
      }
      p.start()
      true
    } catch (e: Exception) {
      false
    }
  }

  private fun speakTts(context: Context, text: String, accent: String, done: () -> Unit) {
    val locale = if (accent == "en-GB") Locale.UK else Locale.US
    val say: () -> Unit = {
      val engine = tts
      if (engine == null || !ttsReady) {
        done()
      } else {
        engine.language = if (engine.isLanguageAvailable(locale) >= TextToSpeech.LANG_AVAILABLE) locale else Locale.ENGLISH
        engine.setSpeechRate(0.9f)
        engine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
          override fun onStart(utteranceId: String?) {}
          override fun onDone(utteranceId: String?) {
            main.post { done() }
          }
          @Deprecated("Deprecated in Java")
          override fun onError(utteranceId: String?) {
            main.post { done() }
          }
        })
        engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "widget-" + System.nanoTime())
      }
    }
    val existing = tts
    if (existing != null) {
      if (ttsReady) say() else waiting.add(say)
      return
    }
    waiting.add(say)
    tts = TextToSpeech(context.applicationContext) { status ->
      main.post {
        ttsReady = status == TextToSpeech.SUCCESS
        val queued = waiting.toList()
        waiting.clear()
        queued.forEach { it() }
      }
    }
  }
}
`;

/** Giống getProviderClassName của expo-widgets: "<Name>Provider". */
const providerClass = (name) => `${name}Provider`;

function withWidgetSpeaker(config, widgets) {
  return withFinalizedMod(config, [
    'android',
    async (cfg) => {
      const pkg = cfg.android?.package;
      if (!pkg || !widgets.length) return cfg;
      const dir = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/java', ...pkg.split('.'));
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'WidgetSpeaker.kt'), speakerKt(pkg));
      for (const w of widgets) {
        const file = path.join(dir, `${providerClass(w.name)}.kt`);
        // Chỉ ghi đè khi expo-widgets đã sinh đúng lớp này (tránh lệch tên nếu thư viện đổi quy ước)
        if (fs.existsSync(file)) fs.writeFileSync(file, providerKt(pkg, providerClass(w.name), w.name));
      }
      return cfg;
    },
  ]);
}

module.exports = function withAndroidWidgetsOnly(config, props = {}) {
  const widgets = (props.widgets ?? []).filter((w) => w.android !== null);
  config = withAndroidWidgets(config, { ...props, widgets: props.widgets ?? [] });
  return withWidgetSpeaker(config, widgets);
};
