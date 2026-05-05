"use clinet"

import { toast } from "react-toastify";
import { AddMaterialsAPI } from "../redux/actions/notes/AddMaterialsAction";
import { AppDispatch } from "../redux/store";
import { useUploadStore } from "../zustand/uploadStore";
import { useRouter } from "next/navigation";
import { closeAllModals, forceCloseModal } from "./constants";
import { deleteFileFromDB, getFileFromDB } from "./indexedDB/uploadDB";
import { useLibraryStore } from "../zustand/libraryStore";
let isUploadManagerRunning = false;
const CHUNK_SIZE = 5 * 1024 * 1024;

export const uploadSmallFile = async (
    dispatch: AppDispatch,
    sessionId: string,
    fileId: string,
    router?: any,
    path?: string,
    library_id?: string,
    folderId?: string
) => {
    try {
        const file = await getFileFromDB(fileId);

        if (!file) {
            console.error("File missing from IndexedDB");
            return;
        }
        const formData = new FormData();
        formData.append("file", file);
        formData.append("chunk_index", "0");
        formData.append("total_chunks", "1");
        formData.append("filename", file.name);
        formData.append("session_id", sessionId);
        formData.append("file_id", fileId);
        if (library_id) {
            formData.append("library_id", library_id);
        }
        if (folderId) {
            formData.append("folder", folderId);
        }
        const result = await dispatch(AddMaterialsAPI(formData))
        if (
            result.type === "addMaterials/addMaterialsRequestSuccess"
        ) {
            console.log(result, "result")
            useUploadStore.getState().updateUpload(fileId, {
                progress: 100,
                status: "completed",
            });
            await deleteFileFromDB(fileId)
            console.log(result?.payload, "result")
            toast.success('Uploaded Successfully')
            useUploadStore.getState().clearUploads();
            useLibraryStore.getState().setSelectedFolder(null);
            // ✅ Navigate once
            if (path === 'notes' && folderId) {
                // closeAllModals()
                forceCloseModal("commonUpload");
                forceCloseModal("uploadedFile");
                setTimeout(() => {
                    document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
                    document.body.classList.remove("modal-open");
                    document.body.style.removeProperty("padding-right");

                    router.push(`/dashboard/notes/folder-detail/${folderId}`)

                }, 300);
                // setTimeout(() => {
                //     router.push('/dashboard/notes')
                // }, 350)
                localStorage.removeItem('addfrom');
            } else if (path === 'audio-recap') {
                // closeAllModals()
                forceCloseModal("commonUpload");
                forceCloseModal("uploadedFile");
                setTimeout(() => {
                    document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
                    document.body.classList.remove("modal-open");
                    document.body.style.removeProperty("padding-right");

                    router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
                }, 300);
                // setTimeout(() => {
                //     router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
                // }, 350)
                localStorage.removeItem('addfrom');
            } else if (path === 'flash-cards') {
                // closeAllModals()
                forceCloseModal("commonUpload");
                forceCloseModal("uploadedFile");
                setTimeout(() => {
                    document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
                    document.body.classList.remove("modal-open");
                    document.body.style.removeProperty("padding-right");

                    router.push('/dashboard/flash-cards/create-flash-cards/create-from-material');
                }, 300);
                // setTimeout(() => {
                //     router.push('/dashboard/flash-cards/create-flash-cards/create-from-material');
                // }, 350)
                localStorage.removeItem('addfrom');
            } else if (path === 'tests') {
                // closeAllModals()
                forceCloseModal("commonUpload");
                forceCloseModal("uploadedFile");
                setTimeout(() => {
                    document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
                    document.body.classList.remove("modal-open");
                    document.body.style.removeProperty("padding-right");

                    router.push('/dashboard/tests/create-quiz/select-material');
                }, 300);
                // setTimeout(() => {
                //     router.push('/dashboard/tests/create-quiz/select-material');
                // }, 350)
                localStorage.removeItem('addfrom');
            }
            return;
        }
        else {
            throw result.payload;
        }
    } catch (error: any) {
        useUploadStore.getState().updateUpload(fileId, {
            status: "failed",
        });

        const modalIds = ["uploadedFile", "commonUpload"];

        modalIds.forEach((id) => {
            const modalEl = document.getElementById(id);
            if (modalEl) {
                const modalInstance = window.bootstrap.Modal.getInstance(modalEl);
                modalInstance?.hide();
            }
        });

        // ✅ FORCE CLEAN BACKDROP
        document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
        document.body.classList.remove("modal-open");
        document.body.style.removeProperty("padding-right");


        useUploadStore.getState().clearUploads();
        toast.error(
            error?.data ||
            error?.message ||
            "Upload failed. Please try again."
        );
        return; // 🔥 STOP LOOP HERE
    }
};

export const uploadFileInChunks = async (
    dispatch: AppDispatch,
    sessionId: string,
    fileId: string,
    uploaded_chunks: number = 0, // ✅ default 0
    router?: any,
    path?: string,
    library_id?: string,
    folderId?: string
) => {
    const file = await getFileFromDB(fileId);

    // SAFETY CHECK
    if (!file) {
        console.error("File not found in IndexedDB:", fileId);

        useUploadStore.getState().updateUpload(fileId, {
            status: "failed",
        });

        return; // 🚨 Stop execution
    }
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

    for (let i = uploaded_chunks; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = file.slice(start, end);

        const formData = new FormData();
        formData.append("file", chunk);
        formData.append("chunk_index", i.toString());
        formData.append("total_chunks", totalChunks.toString());
        formData.append("filename", file.name);
        formData.append("session_id", sessionId);
        formData.append("file_id", fileId);
        if (library_id) {
            formData.append("library_id", library_id);
        }
        if (folderId) {
            formData.append("folder", folderId);
        }
        try {
            const result = await dispatch(AddMaterialsAPI(formData));

            if (
                result.type === "addMaterials/addMaterialsRequestSuccess"
            ) {

                console.log(result, "result")
                const data = result.payload;

                const [uploaded, total] = data.progress
                    .split("/")
                    .map(Number);

                const percent = Math.round((uploaded / total) * 100);

                // 🔥 Update Zustand directly (not component)
                useUploadStore.getState().updateUpload(fileId, {
                    progress: percent,
                });

                if (data.file_completed) {
                    console.log(result?.payload, "result")
                    toast.success('Uploaded Successfully')
                    useUploadStore.getState().updateUpload(fileId, {
                        status: "completed",
                        progress: 100,
                        fileUrl: data.file_url,
                    });
                    await deleteFileFromDB(fileId);
                    useUploadStore.getState().clearUploads()
                    useLibraryStore.getState().setSelectedFolder(null);
                    // ✅ Navigate once
                    if (path === 'notes' && folderId) {
                        // closeAllModals()
                        forceCloseModal("commonUpload");
                        forceCloseModal("uploadedFile");
                        setTimeout(() => {
                            document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
                            document.body.classList.remove("modal-open");
                            document.body.style.removeProperty("padding-right");

                            router.push(`/dashboard/notes/folder-detail/${folderId}`)

                        }, 300);
                        // setTimeout(() => {
                        //     router.push('/dashboard/notes')
                        // }, 350)
                        localStorage.removeItem('addfrom');
                    } else if (path === 'audio-recap') {
                        // closeAllModals()
                        forceCloseModal("commonUpload");
                        forceCloseModal("uploadedFile");
                        setTimeout(() => {
                            document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
                            document.body.classList.remove("modal-open");
                            document.body.style.removeProperty("padding-right");

                            router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
                        }, 300);
                        // setTimeout(() => {
                        //     router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
                        // }, 350)
                        localStorage.removeItem('addfrom');
                    } else if (path === 'flash-cards') {
                        // closeAllModals()
                        forceCloseModal("commonUpload");
                        forceCloseModal("uploadedFile");
                        setTimeout(() => {
                            document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
                            document.body.classList.remove("modal-open");
                            document.body.style.removeProperty("padding-right");

                            router.push('/dashboard/flash-cards/create-flash-cards/create-from-material');
                        }, 300);
                        // setTimeout(() => {
                        //     router.push('/dashboard/flash-cards/create-flash-cards/create-from-material');
                        // }, 350)
                        localStorage.removeItem('addfrom');
                    } else if (path === 'tests') {
                        // closeAllModals()
                        forceCloseModal("commonUpload");
                        forceCloseModal("uploadedFile");
                        setTimeout(() => {
                            document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
                            document.body.classList.remove("modal-open");
                            document.body.style.removeProperty("padding-right");

                            router.push('/dashboard/tests/create-quiz/select-material');
                        }, 300);
                        // setTimeout(() => {
                        //     router.push('/dashboard/tests/create-quiz/select-material');
                        // }, 350)
                        localStorage.removeItem('addfrom');
                    }
                    break;
                }

            } else {
                throw result.payload;
            }
        } catch (error: any) {
            useUploadStore.getState().updateUpload(fileId, {
                status: "failed",
            });

            const modalIds = ["uploadedFile", "commonUpload"];

            modalIds.forEach((id) => {
                const modalEl = document.getElementById(id);
                if (modalEl) {
                    const modalInstance = window.bootstrap.Modal.getInstance(modalEl);
                    modalInstance?.hide();
                }
            });

            // ✅ FORCE CLEAN BACKDROP
            document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
            document.body.classList.remove("modal-open");
            document.body.style.removeProperty("padding-right");


            useUploadStore.getState().clearUploads();

            console.log(error, "Error")
            toast.error(
                error?.data ||
                error?.message ||
                "Upload failed. Please try again."
            );
            break; // 🔥 STOP LOOP HERE
        }
    }
};

const resumeUpload = async (
    dispatch: AppDispatch,
    file: File,
    sessionId: string,
    fileId: string,
    uploadedChunks: number
) => {
    const CHUNK_SIZE = 5 * 1024 * 1024;
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

    for (let i = uploadedChunks; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = file.slice(start, end);

        const formData = new FormData();
        formData.append("file", chunk);
        formData.append("chunk_index", i.toString());
        formData.append("total_chunks", totalChunks.toString());
        formData.append("filename", file.name);
        formData.append("session_id", sessionId);
        formData.append("file_id", fileId);

        await dispatch(AddMaterialsAPI(formData));
    }
};

// export const startPendingUploads = (dispatch: AppDispatch) => {
//     const uploads = useUploadStore.getState().uploads;

//     console.log(uploads, "uploads")

//     uploads
//         .filter(u => u.status === "processing" && !u._running && u._file)
//         .forEach(upload => {
//             useUploadStore.getState().updateUpload(upload.fileId, { _running: true });

//             const file = upload._file!;
//             if (!file) {
//                 console.log('no file')
//             }
//             if (file.size < 5 * 1024 * 1024) {
//                 uploadSmallFile(dispatch, file, upload.sessionId, upload.fileId);
//             } else {
//                 uploadFileInChunks(dispatch, file, upload.sessionId, upload.fileId);
//             }
//         });
// };

// export const startPendingUploads = async (dispatch: AppDispatch) => {
//     const uploads = useUploadStore.getState().uploads;


//     console.log(uploads, "uploads")

//     const pendingUploads = uploads.filter(u => u.status === "processing" && !u._running);
//     console.log(pendingUploads, "pendingUploads");

//     for (const upload of pendingUploads) {
//         try {
//             if (!upload.fileUrl) {
//                 console.warn(`File missing for ${upload.fileName}, user must reselect`);
//                 useUploadStore.getState().updateUpload(upload.fileId, { status: "failed" });
//                 continue;
//             }

//             // 1️⃣ Mark as running
//             useUploadStore.getState().updateUpload(upload.fileId, { _running: true });

//             // 2️⃣ Fetch the file from backend URL (because _file no longer exists in memory)
//             const response = await fetch(upload.fileUrl);

//             console.log(response, "responseresponse")
//             if (!response.ok) throw new Error("Failed to fetch file from backend");

//             const blob = await response.blob();
//             const file = new File([blob], upload.fileName, { type: blob.type, lastModified: Date.now() });

//             console.log(file, "resumed file");

//             // 3️⃣ Resume uploading
//             if (file.size < 5 * 1024 * 1024) {
//                 await uploadSmallFile(dispatch, file, upload.sessionId, upload.fileId);
//             } else {
//                 await uploadFileInChunks(dispatch, file, upload.sessionId, upload.fileId);
//             }

//         } catch (err) {
//             console.error(`Error resuming upload for ${upload.fileName}:`, err);
//             useUploadStore.getState().updateUpload(upload.fileId, { status: "failed", _running: false });
//         }
//     }
// };

// export const startPendingUploadsFromBackend = async (dispatch: AppDispatch) => {
//     const uploads = useUploadStore.getState().uploads;

//     // Filter uploads that are still processing and not already running
//     const pendingUploads = uploads.filter(
//         (u) => u.status === "processing" && !u._running && u.fileUrl
//     );

//     for (const upload of pendingUploads) {
//         try {
//             // Mark as running in Zustand
//             useUploadStore.getState().updateUpload(upload.fileId, { _running: true });

//             // Fetch the file from backend URL
//             const response = await fetch(upload.fileUrl!);
//             if (!response.ok) throw new Error("Failed to fetch file from backend");

//             const blob = await response.blob();
//             const file = new File([blob], upload.fileName);

//             // Resume uploading using existing logic
//             if (file.size < CHUNK_SIZE) {
//                 await uploadSmallFile(dispatch, file, upload.sessionId, upload.fileId);
//             } else {
//                 await uploadFileInChunks(dispatch, file, upload.sessionId, upload.fileId);
//             }
//         } catch (err) {
//             console.error("Error resuming upload:", upload.fileName, err);
//             useUploadStore.getState().updateUpload(upload.fileId, { status: "failed" });
//         }
//     }
// }


// export const startPendingUploads = async (dispatch: AppDispatch) => {
//     if (isUploadManagerRunning) return;

//     isUploadManagerRunning = true;

//     try {
//         const uploads = useUploadStore.getState().uploads;

//         const pendingUploads = uploads.filter(
//             (u) => u.status === "processing" && !u._running
//         );

//         if (!pendingUploads.length) {
//             return;
//         }

//         const MAX_CONCURRENT = 2;
//         const queue = [...pendingUploads];

//         const runNext = async (): Promise<void> => {
//             const upload = queue.shift();
//             if (!upload) return;

//             try {
//                 // 🚨 Get file from IndexedDB (NOT from backend URL)
//                 const file = await getFileFromDB(upload.fileId);

//                 if (!file) {
//                     console.warn("File missing in IndexedDB:", upload.fileId);
//                     useUploadStore.getState().updateUpload(upload.fileId, {
//                         status: "failed",
//                     });
//                     return runNext();
//                 }

//                 // Mark running
//                 useUploadStore.getState().updateUpload(upload.fileId, {
//                     _running: true,
//                 });

//                 // Resume based on size
//                 if (file.size < CHUNK_SIZE) {
//                     await uploadSmallFile(
//                         dispatch,
//                         upload.sessionId,
//                         upload.fileId
//                     );
//                 } else {
//                     await uploadFileInChunks(
//                         dispatch,
//                         upload.sessionId,
//                         upload.fileId,
//                         0 // resume logic handled internally if needed
//                     );
//                 }

//                 // Mark completed safely
//                 useUploadStore.getState().updateUpload(upload.fileId, {
//                     status: "completed",
//                     progress: 100,
//                     _running: false,
//                 });

//             } catch (err) {
//                 console.error("Upload resume failed:", err);

//                 useUploadStore.getState().updateUpload(upload.fileId, {
//                     status: "failed",
//                     _running: false,
//                 });
//             }

//             return runNext();
//         };

//         await Promise.all(
//             Array.from(
//                 { length: Math.min(MAX_CONCURRENT, queue.length) },
//                 runNext
//             )
//         );

//     } finally {
//         isUploadManagerRunning = false;
//     }
// };


export const startPendingUploads = async (dispatch: AppDispatch) => {
    if (isUploadManagerRunning) {
        return { successCount: 0, failedCount: 0 };
    }

    isUploadManagerRunning = true;

    let successCount = 0;
    let failedCount = 0;

    try {
        const uploads = useUploadStore.getState().uploads;

        // const pendingUploads = uploads.filter(
        //     (u) => u.status === "processing" && !u._running
        // );
        const pendingUploads = uploads.filter(
            (u) => u.status === "processing" && !u._running
        );

        // 🔧 Mark them running immediately
        pendingUploads.forEach(upload => {
            useUploadStore.getState().updateUpload(upload.fileId, {
                _running: true,
            });
        });

        if (!pendingUploads.length) {
            return { successCount: 0, failedCount: 0 };
        }

        const MAX_CONCURRENT = 2;
        const queue = [...pendingUploads];

        const runNext = async (): Promise<void> => {
            const upload = queue.shift();
            if (!upload) return;

            try {
                const file = await getFileFromDB(upload.fileId);

                if (!file) {
                    failedCount++;
                    useUploadStore.getState().updateUpload(upload.fileId, {
                        status: "failed",
                    });
                    return runNext();
                }

                useUploadStore.getState().updateUpload(upload.fileId, {
                    _running: true,
                });

                if (file.size < CHUNK_SIZE) {
                    await uploadSmallFile(dispatch, upload.sessionId, upload.fileId);
                } else {
                    await uploadFileInChunks(dispatch, upload.sessionId, upload.fileId, 0);
                }

                successCount++;

                useUploadStore.getState().updateUpload(upload.fileId, {
                    status: "completed",
                    progress: 100,
                    _running: false,
                });

            } catch (err) {
                failedCount++;

                useUploadStore.getState().updateUpload(upload.fileId, {
                    status: "failed",
                    _running: false,
                });
            }

            return runNext();
        };

        await Promise.all(
            Array.from(
                { length: Math.min(MAX_CONCURRENT, queue.length) },
                runNext
            )
        );

        return { successCount, failedCount };

    } finally {
        isUploadManagerRunning = false;
    }
};



// "use clinet"

// import { toast } from "react-toastify";
// import { AddMaterialsAPI } from "../redux/actions/notes/AddMaterialsAction";
// import { AppDispatch } from "../redux/store";
// import { useUploadStore } from "../zustand/uploadStore";
// import { useRouter } from "next/navigation";
// import { closeAllModals, forceCloseModal } from "./constants";
// import { deleteFileFromDB, getFileFromDB } from "./indexedDB/uploadDB";
// import { useLibraryStore } from "../zustand/libraryStore";
// let isUploadManagerRunning = false;
// const CHUNK_SIZE = 5 * 1024 * 1024;

// const simulateProcessing = (fileId: string, callback: () => void) => {
//     let progress = 1;
//     useUploadStore.getState().updateUpload(fileId, {
//         progress: progress,
//     });
//     const interval = setInterval(() => {
//         progress += 24;
//         useUploadStore.getState().updateUpload(fileId, {
//             progress: Math.min(progress, 100),
//         });
//         if (progress >= 100) {
//             clearInterval(interval);
//             callback();
//         }
//     }, 500);
// };

// export const uploadSmallFile = async (
//     dispatch: AppDispatch,
//     sessionId: string,
//     fileId: string,
//     router?: any,
//     path?: string,
//     library_id?: string,
//     folderId?: string
// ) => {
//     try {
//         const file = await getFileFromDB(fileId);

//         if (!file) {
//             console.error("File missing from IndexedDB");
//             return;
//         }
//         const formData = new FormData();
//         formData.append("file", file);
//         formData.append("chunk_index", "0");
//         formData.append("total_chunks", "1");
//         formData.append("filename", file.name);
//         formData.append("session_id", sessionId);
//         formData.append("file_id", fileId);
//         if (library_id) {
//             formData.append("library_id", library_id);
//         }
//         if (folderId) {
//             formData.append("folder", folderId);
//         }
//         // Set progress to 1% before uploading small file
//         useUploadStore.getState().updateUpload(fileId, {
//             progress: 1,
//         });
//         const result = await dispatch(AddMaterialsAPI(formData))
//         if (
//             result.type === "addMaterials/addMaterialsRequestSuccess"
//         ) {
//             console.log(result, "result")
//             // Upload completed, set to 100%
//             useUploadStore.getState().updateUpload(fileId, {
//                 progress: 100,
//             });
//             await deleteFileFromDB(fileId)
//             console.log(result?.payload, "result")
//             // Start processing
//             useUploadStore.getState().updateUpload(fileId, {
//                 status: "processing",
//                 progress: 0,
//             });
//             simulateProcessing(fileId, () => {
//                 useUploadStore.getState().updateUpload(fileId, {
//                     status: "completed",
//                     progress: 100,
//                 });
//                 toast.success('Uploaded Successfully')
//                 useUploadStore.getState().clearUploads();
//                 useLibraryStore.getState().setSelectedFolder(null);
//                 // ✅ Navigate once
//                 if (path === 'notes' && folderId) {
//                     // closeAllModals()
//                     forceCloseModal("commonUpload");
//                     forceCloseModal("uploadedFile");
//                     setTimeout(() => {
//                         document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//                         document.body.classList.remove("modal-open");
//                         document.body.style.removeProperty("padding-right");

//                         router.push(`/dashboard/notes/folder-detail/${folderId}`)

//                     }, 300);
//                     // setTimeout(() => {
//                     //     router.push('/dashboard/notes')
//                     // }, 350)
//                     localStorage.removeItem('addfrom');
//                 } else if (path === 'audio-recap') {
//                     // closeAllModals()
//                     forceCloseModal("commonUpload");
//                     forceCloseModal("uploadedFile");
//                     setTimeout(() => {
//                         document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//                         document.body.classList.remove("modal-open");
//                         document.body.style.removeProperty("padding-right");

//                         router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
//                     }, 300);
//                     // setTimeout(() => {
//                     //     router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
//                     // }, 350)
//                     localStorage.removeItem('addfrom');
//                 } else if (path === 'flash-cards') {
//                     // closeAllModals()
//                     forceCloseModal("commonUpload");
//                     forceCloseModal("uploadedFile");
//                     setTimeout(() => {
//                         document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//                         document.body.classList.remove("modal-open");
//                         document.body.style.removeProperty("padding-right");

//                         router.push('/dashboard/flash-cards/create-flash-cards/create-from-material');
//                     }, 300);
//                     // setTimeout(() => {
//                     //     router.push('/dashboard/flash-cards/create-flash-cards/create-from-material');
//                     // }, 350)
//                     localStorage.removeItem('addfrom');
//                 } else if (path === 'tests') {
//                     // closeAllModals()
//                     forceCloseModal("commonUpload");
//                     forceCloseModal("uploadedFile");
//                     setTimeout(() => {
//                         document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//                         document.body.classList.remove("modal-open");
//                         document.body.style.removeProperty("padding-right");

//                         router.push('/dashboard/tests/create-quiz/select-material');
//                     }, 300);
//                     // setTimeout(() => {
//                     //     router.push('/dashboard/tests/create-quiz/select-material');
//                     // }, 350)
//                     localStorage.removeItem('addfrom');
//                 }
//             });
//             return;
//         }
//         else {
//             throw result.payload;
//         }
//     } catch (error: any) {
//         useUploadStore.getState().updateUpload(fileId, {
//             status: "failed",
//         });

//         const modalIds = ["uploadedFile", "commonUpload"];

//         modalIds.forEach((id) => {
//             const modalEl = document.getElementById(id);
//             if (modalEl) {
//                 const modalInstance = window.bootstrap.Modal.getInstance(modalEl);
//                 modalInstance?.hide();
//             }
//         });

//         // ✅ FORCE CLEAN BACKDROP
//         document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//         document.body.classList.remove("modal-open");
//         document.body.style.removeProperty("padding-right");


//         useUploadStore.getState().clearUploads();
//         toast.error(
//             error?.data ||
//             error?.message ||
//             "Upload failed. Please try again."
//         );
//         return; // 🔥 STOP LOOP HERE
//     }
// };

// export const uploadFileInChunks = async (
//     dispatch: AppDispatch,
//     sessionId: string,
//     fileId: string,
//     uploaded_chunks: number = 0, // ✅ default 0
//     router?: any,
//     path?: string,
//     library_id?: string,
//     folderId?: string
// ) => {
//     const file = await getFileFromDB(fileId);

//     // SAFETY CHECK
//     if (!file) {
//         console.error("File not found in IndexedDB:", fileId);

//         useUploadStore.getState().updateUpload(fileId, {
//             status: "failed",
//         });

//         return; // 🚨 Stop execution
//     }
//     const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
//     let currentUploadProgress = uploaded_chunks === 0 ? 1 : Math.round((uploaded_chunks / totalChunks) * 100);

//     // Initialize or update progress if starting fresh
//     if (uploaded_chunks === 0) {
//         useUploadStore.getState().updateUpload(fileId, {
//             progress: 1,
//         });
//     }

//     for (let i = uploaded_chunks; i < totalChunks; i++) {
//         const start = i * CHUNK_SIZE;
//         const end = Math.min(start + CHUNK_SIZE, file.size);
//         const chunk = file.slice(start, end);

//         const formData = new FormData();
//         formData.append("file", chunk);
//         formData.append("chunk_index", i.toString());
//         formData.append("total_chunks", totalChunks.toString());
//         formData.append("filename", file.name);
//         formData.append("session_id", sessionId);
//         formData.append("file_id", fileId);
//         if (library_id) {
//             formData.append("library_id", library_id);
//         }
//         if (folderId) {
//             formData.append("folder", folderId);
//         }
//         try {
//             const result = await dispatch(AddMaterialsAPI(formData));

//             if (
//                 result.type === "addMaterials/addMaterialsRequestSuccess"
//             ) {

//                 console.log(result, "result")
//                 const data = result.payload;

//                 const [uploaded, total] = data.progress
//                     .split("/")
//                     .map(Number);

//                 const percent = Math.round((uploaded / total) * 100);

//                 // 🔥 Update progress only if it increases (never decrease)
//                 if (percent >= currentUploadProgress) {
//                     currentUploadProgress = percent;
//                     useUploadStore.getState().updateUpload(fileId, {
//                         progress: percent,
//                     });
//                 }

//                 if (data.file_completed) {
//                     console.log(result?.payload, "result")
//                     // Ensure upload progress is at 100%
//                     useUploadStore.getState().updateUpload(fileId, {
//                         progress: 100,
//                     });
//                     await deleteFileFromDB(fileId);

//                     // Start processing phase
//                     useUploadStore.getState().updateUpload(fileId, {
//                         status: "processing",
//                         progress: 0,
//                         fileUrl: data.file_url,
//                     });

//                     simulateProcessing(fileId, () => {
//                         useUploadStore.getState().updateUpload(fileId, {
//                             status: "completed",
//                             progress: 100,
//                         });
//                         toast.success('Uploaded Successfully')
//                         useUploadStore.getState().clearUploads()
//                         useLibraryStore.getState().setSelectedFolder(null);
//                         // ✅ Navigate once
//                         if (path === 'notes' && folderId) {
//                             // closeAllModals()
//                             forceCloseModal("commonUpload");
//                             forceCloseModal("uploadedFile");
//                             setTimeout(() => {
//                                 document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//                                 document.body.classList.remove("modal-open");
//                                 document.body.style.removeProperty("padding-right");

//                                 router.push(`/dashboard/notes/folder-detail/${folderId}`)

//                             }, 300);
//                             // setTimeout(() => {
//                             //     router.push('/dashboard/notes')
//                             // }, 350)
//                             localStorage.removeItem('addfrom');
//                         } else if (path === 'audio-recap') {
//                             // closeAllModals()
//                             forceCloseModal("commonUpload");
//                             forceCloseModal("uploadedFile");
//                             setTimeout(() => {
//                                 document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//                                 document.body.classList.remove("modal-open");
//                                 document.body.style.removeProperty("padding-right");

//                                 router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
//                             }, 300);
//                             // setTimeout(() => {
//                             //     router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
//                             // }, 350)
//                             localStorage.removeItem('addfrom');
//                         } else if (path === 'flash-cards') {
//                             // closeAllModals()
//                             forceCloseModal("commonUpload");
//                             forceCloseModal("uploadedFile");
//                             setTimeout(() => {
//                                 document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//                                 document.body.classList.remove("modal-open");
//                                 document.body.style.removeProperty("padding-right");

//                                 router.push('/dashboard/flash-cards/create-flash-cards/create-from-material');
//                             }, 300);
//                             // setTimeout(() => {
//                             //     router.push('/dashboard/flash-cards/create-flash-cards/create-from-material');
//                             // }, 350)
//                             localStorage.removeItem('addfrom');
//                         } else if (path === 'tests') {
//                             // closeAllModals()
//                             forceCloseModal("commonUpload");
//                             forceCloseModal("uploadedFile");
//                             setTimeout(() => {
//                                 document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//                                 document.body.classList.remove("modal-open");
//                                 document.body.style.removeProperty("padding-right");

//                                 router.push('/dashboard/tests/create-quiz/select-material');
//                             }, 300);
//                             // setTimeout(() => {
//                             //     router.push('/dashboard/tests/create-quiz/select-material');
//                             // }, 350)
//                             localStorage.removeItem('addfrom');
//                         }
//                     });
//                     break;
//                 }

//             } else {
//                 throw result.payload;
//             }
//         } catch (error: any) {
//             useUploadStore.getState().updateUpload(fileId, {
//                 status: "failed",
//             });

//             const modalIds = ["uploadedFile", "commonUpload"];

//             modalIds.forEach((id) => {
//                 const modalEl = document.getElementById(id);
//                 if (modalEl) {
//                     const modalInstance = window.bootstrap.Modal.getInstance(modalEl);
//                     modalInstance?.hide();
//                 }
//             });

//             // ✅ FORCE CLEAN BACKDROP
//             document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//             document.body.classList.remove("modal-open");
//             document.body.style.removeProperty("padding-right");


//             useUploadStore.getState().clearUploads();

//             console.log(error, "Error")
//             toast.error(
//                 error?.data ||
//                 error?.message ||
//                 "Upload failed. Please try again."
//             );
//             break; // 🔥 STOP LOOP HERE
//         }
//     }
// };

// const resumeUpload = async (
//     dispatch: AppDispatch,
//     file: File,
//     sessionId: string,
//     fileId: string,
//     uploadedChunks: number
// ) => {
//     const CHUNK_SIZE = 5 * 1024 * 1024;
//     const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

//     for (let i = uploadedChunks; i < totalChunks; i++) {
//         const start = i * CHUNK_SIZE;
//         const end = Math.min(start + CHUNK_SIZE, file.size);
//         const chunk = file.slice(start, end);

//         const formData = new FormData();
//         formData.append("file", chunk);
//         formData.append("chunk_index", i.toString());
//         formData.append("total_chunks", totalChunks.toString());
//         formData.append("filename", file.name);
//         formData.append("session_id", sessionId);
//         formData.append("file_id", fileId);

//         await dispatch(AddMaterialsAPI(formData));
//     }
// };

// // export const startPendingUploads = (dispatch: AppDispatch) => {
// //     const uploads = useUploadStore.getState().uploads;

// //     console.log(uploads, "uploads")

// //     uploads
// //         .filter(u => u.status === "processing" && !u._running && u._file)
// //         .forEach(upload => {
// //             useUploadStore.getState().updateUpload(upload.fileId, { _running: true });

// //             const file = upload._file!;
// //             if (!file) {
// //                 console.log('no file')
// //             }
// //             if (file.size < 5 * 1024 * 1024) {
// //                 uploadSmallFile(dispatch, file, upload.sessionId, upload.fileId);
// //             } else {
// //                 uploadFileInChunks(dispatch, file, upload.sessionId, upload.fileId);
// //             }
// //         });
// // };

// // export const startPendingUploads = async (dispatch: AppDispatch) => {
// //     const uploads = useUploadStore.getState().uploads;


// //     console.log(uploads, "uploads")

// //     const pendingUploads = uploads.filter(u => u.status === "processing" && !u._running);
// //     console.log(pendingUploads, "pendingUploads");

// //     for (const upload of pendingUploads) {
// //         try {
// //             if (!upload.fileUrl) {
// //                 console.warn(`File missing for ${upload.fileName}, user must reselect`);
// //                 useUploadStore.getState().updateUpload(upload.fileId, { status: "failed" });
// //                 continue;
// //             }

// //             // 1️⃣ Mark as running
// //             useUploadStore.getState().updateUpload(upload.fileId, { _running: true });

// //             // 2️⃣ Fetch the file from backend URL (because _file no longer exists in memory)
// //             const response = await fetch(upload.fileUrl);

// //             console.log(response, "responseresponse")
// //             if (!response.ok) throw new Error("Failed to fetch file from backend");

// //             const blob = await response.blob();
// //             const file = new File([blob], upload.fileName, { type: blob.type, lastModified: Date.now() });

// //             console.log(file, "resumed file");

// //             // 3️⃣ Resume uploading
// //             if (file.size < 5 * 1024 * 1024) {
// //                 await uploadSmallFile(dispatch, file, upload.sessionId, upload.fileId);
// //             } else {
// //                 await uploadFileInChunks(dispatch, file, upload.sessionId, upload.fileId);
// //             }

// //         } catch (err) {
// //             console.error(`Error resuming upload for ${upload.fileName}:`, err);
// //             useUploadStore.getState().updateUpload(upload.fileId, { status: "failed", _running: false });
// //         }
// //     }
// // };

// // export const startPendingUploadsFromBackend = async (dispatch: AppDispatch) => {
// //     const uploads = useUploadStore.getState().uploads;

// //     // Filter uploads that are still processing and not already running
// //     const pendingUploads = uploads.filter(
// //         (u) => u.status === "processing" && !u._running && u.fileUrl
// //     );

// //     for (const upload of pendingUploads) {
// //         try {
// //             // Mark as running in Zustand
// //             useUploadStore.getState().updateUpload(upload.fileId, { _running: true });

// //             // Fetch the file from backend URL
// //             const response = await fetch(upload.fileUrl!);
// //             if (!response.ok) throw new Error("Failed to fetch file from backend");

// //             const blob = await response.blob();
// //             const file = new File([blob], upload.fileName);

// //             // Resume uploading using existing logic
// //             if (file.size < CHUNK_SIZE) {
// //                 await uploadSmallFile(dispatch, file, upload.sessionId, upload.fileId);
// //             } else {
// //                 await uploadFileInChunks(dispatch, file, upload.sessionId, upload.fileId);
// //             }
// //         } catch (err) {
// //             console.error("Error resuming upload:", upload.fileName, err);
// //             useUploadStore.getState().updateUpload(upload.fileId, { status: "failed" });
// //         }
// //     }
// // }


// // export const startPendingUploads = async (dispatch: AppDispatch) => {
// //     if (isUploadManagerRunning) return;

// //     isUploadManagerRunning = true;

// //     try {
// //         const uploads = useUploadStore.getState().uploads;

// //         const pendingUploads = uploads.filter(
// //             (u) => u.status === "processing" && !u._running
// //         );

// //         if (!pendingUploads.length) {
// //             return;
// //         }

// //         const MAX_CONCURRENT = 2;
// //         const queue = [...pendingUploads];

// //         const runNext = async (): Promise<void> => {
// //             const upload = queue.shift();
// //             if (!upload) return;

// //             try {
// //                 // 🚨 Get file from IndexedDB (NOT from backend URL)
// //                 const file = await getFileFromDB(upload.fileId);

// //                 if (!file) {
// //                     console.warn("File missing in IndexedDB:", upload.fileId);
// //                     useUploadStore.getState().updateUpload(upload.fileId, {
// //                         status: "failed",
// //                     });
// //                     return runNext();
// //                 }

// //                 // Mark running
// //                 useUploadStore.getState().updateUpload(upload.fileId, {
// //                     _running: true,
// //                 });

// //                 // Resume based on size
// //                 if (file.size < CHUNK_SIZE) {
// //                     await uploadSmallFile(
// //                         dispatch,
// //                         upload.sessionId,
// //                         upload.fileId
// //                     );
// //                 } else {
// //                     await uploadFileInChunks(
// //                         dispatch,
// //                         upload.sessionId,
// //                         upload.fileId,
// //                         0 // resume logic handled internally if needed
// //                     );
// //                 }

// //                 // Mark completed safely
// //                 useUploadStore.getState().updateUpload(upload.fileId, {
// //                     status: "completed",
// //                     progress: 100,
// //                     _running: false,
// //                 });

// //             } catch (err) {
// //                 console.error("Upload resume failed:", err);

// //                 useUploadStore.getState().updateUpload(upload.fileId, {
// //                     status: "failed",
// //                     _running: false,
// //                 });
// //             }

// //             return runNext();
// //         };

// //         await Promise.all(
// //             Array.from(
// //                 { length: Math.min(MAX_CONCURRENT, queue.length) },
// //                 runNext
// //             )
// //         );

// //     } finally {
// //         isUploadManagerRunning = false;
// //     }
// // };


// export const startPendingUploads = async (dispatch: AppDispatch) => {
//     if (isUploadManagerRunning) {
//         return { successCount: 0, failedCount: 0 };
//     }

//     isUploadManagerRunning = true;

//     let successCount = 0;
//     let failedCount = 0;

//     try {
//         const uploads = useUploadStore.getState().uploads;

//         // const pendingUploads = uploads.filter(
//         //     (u) => u.status === "processing" && !u._running
//         // );
//         const pendingUploads = uploads.filter(
//             (u) => u.status === "processing" && !u._running
//         );

//         // 🔧 Mark them running immediately
//         pendingUploads.forEach(upload => {
//             useUploadStore.getState().updateUpload(upload.fileId, {
//                 _running: true,
//             });
//         });

//         if (!pendingUploads.length) {
//             return { successCount: 0, failedCount: 0 };
//         }

//         const MAX_CONCURRENT = 2;
//         const queue = [...pendingUploads];

//         const runNext = async (): Promise<void> => {
//             const upload = queue.shift();
//             if (!upload) return;

//             try {
//                 const file = await getFileFromDB(upload.fileId);

//                 if (!file) {
//                     failedCount++;
//                     useUploadStore.getState().updateUpload(upload.fileId, {
//                         status: "failed",
//                     });
//                     return runNext();
//                 }

//                 useUploadStore.getState().updateUpload(upload.fileId, {
//                     _running: true,
//                 });

//                 if (file.size < CHUNK_SIZE) {
//                     await uploadSmallFile(dispatch, upload.sessionId, upload.fileId);
//                 } else {
//                     await uploadFileInChunks(dispatch, upload.sessionId, upload.fileId, 0);
//                 }

//                 successCount++;

//                 useUploadStore.getState().updateUpload(upload.fileId, {
//                     status: "completed",
//                     progress: 100,
//                     _running: false,
//                 });

//             } catch (err) {
//                 failedCount++;

//                 useUploadStore.getState().updateUpload(upload.fileId, {
//                     status: "failed",
//                     _running: false,
//                 });
//             }

//             return runNext();
//         };

//         await Promise.all(
//             Array.from(
//                 { length: Math.min(MAX_CONCURRENT, queue.length) },
//                 runNext
//             )
//         );

//         return { successCount, failedCount };

//     } finally {
//         isUploadManagerRunning = false;
//     }
// };
