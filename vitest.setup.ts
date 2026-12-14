import 'fake-indexeddb/auto';

declare global {
  interface Window {
    indexedDB: IDBFactory;
    IDBDatabase: typeof IDBDatabase;
    IDBTransaction: typeof IDBTransaction;
    IDBObjectStore: typeof IDBObjectStore;
    IDBIndex: typeof IDBIndex;
  }
}

export {};
