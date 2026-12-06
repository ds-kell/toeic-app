import { SQLiteProvider } from 'expo-sqlite';
import { Suspense } from 'react';
import { TabStack } from '@/components/TabStack';
import { Loading } from '@/components/ui';
import { DICT_DB_NAME } from '@/lib/dictionary';

export default function DictionaryLayout() {
  return (
    <Suspense fallback={<Loading label="Đang chuẩn bị từ điển (chỉ lần đầu)…" />}>
      <SQLiteProvider databaseName={DICT_DB_NAME} assetSource={{ assetId: require('@/assets/dict.db') }} useSuspense>
        <TabStack />
      </SQLiteProvider>
    </Suspense>
  );
}
