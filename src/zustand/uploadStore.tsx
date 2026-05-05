import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UploadStatus = "uploading" | "processing" | "completed" | "failed";

interface UploadItem {
    fileId: string;
    fileName: string;
    sessionId: string;
    progress: number;
    status: UploadStatus;
    fileUrl?: string;
    _file?: File;
    _running?: boolean;
}

interface UploadState {
    uploads: UploadItem[];
    addUpload: (upload: UploadItem) => void;
    updateUpload: (
        fileId: string,
        data: Partial<UploadItem>
    ) => void;
    clearUploads: () => void; // ✅ new action
    clearAll: () => void;
}

export const useUploadStore = create<UploadState>()(
    persist(
        (set) => ({
            uploads: [],

            addUpload: (upload) =>
                set((state) => ({
                    // uploads: [...state.uploads, upload],
                    uploads: [...state.uploads, upload],
                })),

            updateUpload: (fileId, data) =>
                set((state) => ({
                    uploads: state.uploads.map((item) =>
                        item.fileId === fileId
                            ? { ...item, ...data }
                            : item
                    ),
                })),
            clearUploads: () =>
                set({ uploads: [] }), // ✅ reset all uploads
            // clears both memory and persisted storage
            clearAll: () => {
                set({ uploads: [] });
                useUploadStore.persist.clearStorage();
            },
        }),

        {
            name: "upload-storage",
            partialize: (state) => {
                // Exclude _file from localStorage
                return {
                    uploads: state.uploads.map(({ _file, ...rest }) => rest),
                };
            },
        }
    )
);
