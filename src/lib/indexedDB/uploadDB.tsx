import { openDB } from "idb";

const DB_NAME = "upload-db";
const STORE_NAME = "files";

export const initDB = async () => {
    return openDB(DB_NAME, 1, {
        upgrade(db) {
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        },
    });
};

export const saveFileToDB = async (fileId: string, file: File) => {
    const db = await initDB();
    await db.put(STORE_NAME, file, fileId);
};

export const getFileFromDB = async (fileId: string): Promise<File | undefined> => {
    const db = await initDB();
    return db.get(STORE_NAME, fileId);
};

export const deleteFileFromDB = async (fileId: string) => {
    const db = await initDB();
    await db.delete(STORE_NAME, fileId);
};