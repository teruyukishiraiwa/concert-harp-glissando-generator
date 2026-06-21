import { sanitizeDoc, type HarpDoc } from './share';

const DB_NAME = 'concert-harp-glissando';
const STORE = 'presets';
const DB_VERSION = 1;

export interface PresetRecord {
  id: string;
  name: string;
  createdAt: number;
  doc: HarpDoc;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode);
        const request = run(transaction.objectStore(STORE));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        transaction.oncomplete = () => db.close();
      }),
  );
}

export async function listPresets(): Promise<PresetRecord[]> {
  const records = (await tx<PresetRecord[]>('readonly', (store) => store.getAll())) ?? [];
  return records
    .map((record) => ({ ...record, doc: sanitizeDoc(record.doc) }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function savePreset(name: string, doc: HarpDoc): Promise<PresetRecord> {
  const record: PresetRecord = {
    id: crypto.randomUUID(),
    name: name.trim() || 'Untitled',
    createdAt: Date.now(),
    doc,
  };
  await tx('readwrite', (store) => store.put(record));
  return record;
}

export async function deletePreset(id: string): Promise<void> {
  await tx('readwrite', (store) => store.delete(id));
}
