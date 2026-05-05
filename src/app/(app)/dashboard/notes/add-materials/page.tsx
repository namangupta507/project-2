"use client"

import { NoMaterialValidationErrors } from "@/src/app/interfaces/Interfaces";
import MaterialCard from "@/src/components/cards/MaterialCard";
import { IMAGE_URL } from "@/src/lib/api";
import { getFileFromDB, saveFileToDB } from "@/src/lib/indexedDB/uploadDB";
import { startPendingUploads, uploadFileInChunks, uploadSmallFile } from "@/src/lib/uploadManager";
import { SocialLoginAPI } from "@/src/redux/actions/auth/SocialLoginAction";
import { AddMaterialsAPI } from "@/src/redux/actions/notes/AddMaterialsAction";
import { GenerateCopyUrlTokenAPI } from "@/src/redux/actions/notes/copy-link/GenerateTokenAction";
import { CreateSessionAPI } from "@/src/redux/actions/notes/CreateSessionAction";
import { GetNoMaterialDataApi } from "@/src/redux/actions/notes/GetNoMaterialDataAction";
import { GetUploadHistoryDataApi } from "@/src/redux/actions/notes/GetUploadHistoryAction";
import { UploadNoMaterialAPI } from "@/src/redux/actions/notes/UploadNoMaterialAction";
import { UploadPastNotesAPI } from "@/src/redux/actions/notes/UploadPasteNotesAction";
import { UploadYoutubeVideoAPI } from "@/src/redux/actions/notes/UploadYoutubeVideoAction";
import { socialLoginStateReset } from "@/src/redux/slices/auth/SocialLoginSlice";
import { addMaterialsStateReset } from "@/src/redux/slices/notes/AddMaterialsSlice";
import { GenerateCopyUrlTokensStateReset } from "@/src/redux/slices/notes/copy-link/GenerateTokenSlice";
import { uploadNoMaterialStateReset } from "@/src/redux/slices/notes/UploadNoMaterialSlice";
import { uploadPasteNotesStateReset } from "@/src/redux/slices/notes/UploadPasteNotesSlice";
import { uploadYoutubeVideoStateReset } from "@/src/redux/slices/notes/UploadYoutubeVideoSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useUploadStore } from "@/src/zustand/uploadStore";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import Link from "next/link"
import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

declare global {
    interface Window {
        bootstrap: any;
    }
}
interface GoogleDoc {
    id: string;
    name: string;
    owners?: { displayName: string }[];
    modifiedTime?: string;
}

export default function Page() {
    const router = useRouter()
    const dispatch = useDispatch<AppDispatch>()
    const [noMaterialFormData, setNoMaterialFormData] = useState({
        topic: "",
        subject: "",
        skill: "",
    });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isCopied, setIsCopied] = useState(false);
    const [docs, setDocs] = useState<GoogleDoc[]>([]);
    const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
    const [searchDocs, setSearchDocs] = useState("");
    const { selectedLibraryId, selectedFolderId } = useLibraryStore()
    const [addFrom, setAddFrom] = useState("")
    const [noMaterialValidationErrors, setNoMaterialtValidationErrors] = useState<NoMaterialValidationErrors>({});
    const [path, setPath] = useState('')
    const { addUpload } = useUploadStore()
    const [activeTab, setActiveTab] = useState('all')
    const uploads = useUploadStore((state) => state.uploads);
    const [modalAccept, setModalAccept] = useState<string>("");
    const { response: uploadHistoryResponse, error: uploadHistoryError, loading: uploadHistoryLoading } = useSelector((state: RootState) => state.getUploadHistory);
    const { response: SocialLoginResponse, loading: SocialLoginLoading, error: SocialLoginError } = useSelector((state: RootState) => state.socialLogin);
    const { response: uploadYoutubeVideoResponse, error: uploadYoutubeVideoError, loading: uploadYoutubeVideoLoading } = useSelector((state: RootState) => state.uploadYoutubeVideo);
    const { response: createSessionResponse, error: createSessionError, loading: createSessionLoading } = useSelector((state: RootState) => state.createSession);
    const { response: uploadPasteNotesResponse, error: uploadPasteNotesError, loading: uploadPasteNotesLoading } = useSelector((state: RootState) => state.uploadPasteNotes);
    const { response: getNoMaterialDataResponse, error: getNoMaterialDataError, loading: getNoMaterialDataLoading } = useSelector((state: RootState) => state.getNoMaterialData);
    const { response: uploadNoMaterialResponse, error: uploadNoMaterialError, loading: uploadNoMaterialLoading } = useSelector((state: RootState) => state.uploadNoMaterial);
    const { response: generateCopyUrlResponse, error: generateCopyUrlError, loading: generateCopyUrlLoading } = useSelector((state: RootState) => state.generateCopyUrlToken);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    // const [modalAccept, setModalAccept] = useState(""); // dynamically set by button
    // At the top of your component
    const [youtubeURL, setYoutubeURL] = useState<string>(""); // Stores the YouTube URL
    const [youtubeURLError, setYoutubeURLError] = useState<boolean>(false); // Validation error
    const [generateYTStudyNotes, setGenerateYTStudyNotes] = useState<boolean>(false); // Toggle for generating notes

    const [pastedNotes, setPastedNotes] = useState<string>(""); // Stores the textarea content
    const [pastedNotesError, setPastedNotesError] = useState<boolean>(false); // Validation error

    const [generateStudyNotes, setGenerateStudyNotes] = useState(true);
    const [extractImages, setExtractImages] = useState(false);
    const CHUNK_SIZE = 10 * 1024 * 1024; // 10 MB

    // Only show if generateStudyNotes is true
    const [noteType, setNoteType] = useState(""); // "summarized", "in-depth", "comprehensive"
    const [splitOption, setSplitOption] = useState(""); // "auto", "on", "off"

    const processingCount = uploads.filter((item) => {
        return item.status === "processing";
    }).length;

    const doneCount = uploads.filter(
        (item) => item.status === "completed"
    ).length;

    const failedCount = uploads.filter(
        (item) => item.status === "failed"
    ).length;

    const activeUploads = uploads.filter(u => u.status !== "failed");
    const totalCount = activeUploads.length;

    const totalProgress = activeUploads.reduce(
        (acc, item) => acc + (Number(item.progress) || 0),
        0
    );

    const uploadingProgress =
        activeUploads.length > 0
            ? Math.round(totalProgress / activeUploads.length)
            : 0;

    const processingProgress =
        totalCount > 0
            ? Math.round((doneCount / totalCount) * 100)
            : 0;

    const getTabData = (tab: "all" | "processing" | "completed" | "failed") => {
        if (tab === "all") return uploads;
        return uploads.filter(item => item.status === tab);
    };

    const EmptyState = ({ text }: { text: string }) => (
        <div className="text-center py-4 text-muted">
            <p className="mb-0">{text}</p>
        </div>
    );

    const handleTabChange = (tab: string) => {

        setActiveTab(tab);
    };

    const handleGoogleAuth = useGoogleLogin({
        scope: "https://www.googleapis.com/auth/drive.readonly",
        onSuccess: response => {
            console.log(response, "googleloginresponse");

            dispatch(SocialLoginAPI({
                token: response.access_token,
                platform: "google"
            }));

            // Save drive token
            localStorage.setItem("google_drive_token", response.access_token);
        },
        onError: () => {
            toast.error("Google Login Failed");
        }
    });

    const fetchGoogleDocs = async (accessToken: string) => {
        try {
            const res = await axios.get(
                "https://www.googleapis.com/drive/v3/files",
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    },
                    params: {
                        q: "mimeType='application/vnd.google-apps.document'",
                        fields: "files(id, name)"
                    }
                }
            );

            console.log(res.data.files);
            setDocs(res.data.files);

        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch documents");
        }
    };

    const resetYTVideoModal = () => {
        setYoutubeURL("");
        setYoutubeURLError(false);
        setGenerateYTStudyNotes(false);
        setNoteType("");
        setSplitOption("");
    };

    const resetPasteNotesModal = () => {
        setPastedNotes("");
        setPastedNotesError(false);
    };

    const handleCopyUrl = async () => {
        try {
            await dispatch(GenerateCopyUrlTokenAPI({ library_id: selectedLibraryId }))
        } catch (error) {
            console.log(error)
        }
    }

    const handleImport = async (fileId: string | null) => {
        if (!fileId) return;

        try {
            // 1️⃣ Close Google Drive modal
            const selectionModal = document.getElementById("googleDriveSelection");
            if (selectionModal) {
                const instance = window.bootstrap.Modal.getInstance(selectionModal);
                instance?.hide();
            }

            const accessToken = localStorage.getItem("google_drive_token");

            if (!accessToken) {
                throw new Error("Google access token missing");
            }

            // 2️⃣ First get file metadata (to get name + mimeType)
            const metaResponse = await fetch(
                `https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType`,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            if (!metaResponse.ok) {
                throw new Error("Failed to fetch file metadata");
            }

            const metadata = await metaResponse.json();

            // 3️⃣ Now download actual file
            const fileResponse = await fetch(
                `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            if (!fileResponse.ok) {
                throw new Error("Failed to download file");
            }

            const blob = await fileResponse.blob();

            // 4️⃣ Convert Blob → File (use actual name + mimeType)
            const file = new File([blob], metadata.name, {
                type: metadata.mimeType,
            });

            // 5️⃣ Add to selectedFiles
            setSelectedFiles((prev: any) => [...prev, file]);

            // 6️⃣ Trigger upload
            await handleUpload();

        } catch (error) {
            console.error("Import failed:", error);
        }
    };

    const CHUNK_THRESHOLD = 5 * 1024 * 1024; // 5MB

    const handleUpload = async () => {
        try {

            const payload: any = {}

            payload.total_files = selectedFiles.length

            if (selectedLibraryId) {
                payload.library = selectedLibraryId;
            }

            if (selectedFolderId && addFrom === "notes") {
                payload.folder = selectedFolderId;
            }

            if (generateStudyNotes) {
                payload.generate_note = generateStudyNotes
            }

            if (noteType) {
                payload.note_type = noteType
            }

            if (extractImages) {
                payload.extract_image = extractImages
            }
            if (splitOption) {
                payload.chapter_splitting = splitOption
            }
            const resultAction = await dispatch(
                CreateSessionAPI(payload)
            );

            if (
                resultAction.type ===
                "createSession/createSessionRequestSuccess"
            ) {

                // setGenerateStudyNotes(false);
                setSplitOption('');
                setNoteType('');
                setExtractImages(false)

                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
                // ✅ 1. Hide uploadedFile modal
                const uploadedModalEl = document.getElementById("uploadedFile");
                if (uploadedModalEl) {
                    const uploadedInstance =
                        window.bootstrap.Modal.getInstance(uploadedModalEl) ||
                        new window.bootstrap.Modal(uploadedModalEl);

                    uploadedInstance.hide();
                }

                // ✅ 2. Open commonUpload modal
                const commonModalEl = document.getElementById("commonUpload");
                if (commonModalEl) {
                    const commonInstance =
                        window.bootstrap.Modal.getInstance(commonModalEl) ||
                        new window.bootstrap.Modal(commonModalEl, {
                            backdrop: "static",
                            keyboard: false,
                        });

                    commonInstance.show();
                }
                const sessionId = resultAction.payload.session_id;

                for (const file of selectedFiles) {
                    console.log(file, "fiile")
                    const fileId = `${file.name}_${Date.now()}_${Math.random()}`;

                    await saveFileToDB(fileId, file);
                    useUploadStore.getState().addUpload({
                        fileId,
                        fileName: file.name,
                        fileUrl: `${IMAGE_URL}/media/uploads/${file.name}`,
                        sessionId,
                        progress: 0,
                        status: "processing",
                        _file: file,
                        _running: true,
                    });
                    // Decide upload strategy
                    if (file.size < CHUNK_THRESHOLD) {
                        uploadSmallFile(dispatch, sessionId, fileId, router, path, selectedLibraryId ?? undefined, selectedFolderId ?? undefined);
                    } else {
                        uploadFileInChunks(dispatch, sessionId, fileId, 0, router, path, selectedLibraryId ?? undefined, selectedFolderId ?? undefined);
                    }
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    const handleModalClose = () => {
        setSelectedFiles([]);
        // setGenerateStudyNotes(false);
        setExtractImages(false);
        setNoteType("");
        setSplitOption("");
        setDocs([])
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        const modalEl = document.getElementById("uploadedFile");

        if (modalEl) {
            const modalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
            modalInstance.hide();
        }

        // 🔥 FORCE CLEANUP (important)
        setTimeout(() => {
            document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
            document.body.classList.remove("modal-open");
            document.body.style.removeProperty("padding-right");
            document.body.style.removeProperty("overflow");
        }, 300); // wait for animation
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            const fileArray = Array.from(files) as File[];
            addUniqueFiles(fileArray);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files) {
            const fileArray = Array.from(files) as File[];
            addUniqueFiles(fileArray);
        }
    };

    // Utility to add only new files
    const addUniqueFiles = (files: File[]) => {
        const newFiles = files.filter(
            (file) => !selectedFiles.some(f => f.name === file.name && f.size === file.size)
        );
        if (newFiles.length > 0) {
            setSelectedFiles([...selectedFiles, ...newFiles]);

            // Open modal
            const modal = new (window as any).bootstrap.Modal(document.getElementById("uploadedFile")!);
            modal.show();
        }
    };

    // Drag events
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleCreateNotesMaterial = async () => {
        if (!pastedNotes.trim()) {
            setPastedNotesError(true);
            return;
        }
        try {
            console.log("Creating material with notes:", pastedNotes);
            await dispatch(UploadPastNotesAPI({ text: pastedNotes, library: selectedLibraryId }))
        } catch (error) {
            console.log(error, "error in paste notes")
        }
    };

    const handleImportVideo = async () => {
        if (!youtubeURL.trim()) {
            setYoutubeURLError(true);
            return;
        }

        const payload: any = {}

        if (generateYTStudyNotes) {
            payload.generate_note = generateYTStudyNotes
        }
        if (noteType) {
            payload.note_type = noteType
        }
        if (selectedFolderId && addFrom === "notes") {

            payload.folder = selectedFolderId
        }

        try {
            await dispatch(UploadYoutubeVideoAPI({ link: youtubeURL, library: selectedLibraryId, title: 'youtube-video', ...payload }))
            console.log("Importing YouTube video:", youtubeURL, "Generate notes:", generateYTStudyNotes);
        } catch (error) {
            console.log(error, "error in youtube video upload")
        }

    };

    const filteredDocs = docs.filter((doc) =>
        doc.name.toLowerCase().includes(searchDocs.toLowerCase())
    );

    const noMaterialValidateForm = () => {
        const newErrors: NoMaterialValidationErrors = {};

        if (!noMaterialFormData.topic) {
            newErrors.topic = 'Topic is required';
        }

        setNoMaterialtValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    }
    const handleNoMaterial = async () => {
        try {
            if (!noMaterialValidateForm()) return;

            await dispatch(UploadNoMaterialAPI({ topic: noMaterialFormData?.topic, subject: noMaterialFormData?.subject, library: selectedLibraryId, skill: noMaterialFormData?.skill, folder: selectedFolderId }))
        } catch (error) {
            console.log(error, "error in no material")
        }
    }

    const resetModalState = () => {
        setSelectedFiles([]);
        // setGenerateStudyNotes(false);
        setSplitOption('');
        setNoteType('');
        setExtractImages(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    useEffect(() => {
        const storedPath = localStorage.getItem("addFrom") || "";
        setPath(storedPath);
    }, []);

    useEffect(() => {
        const fetchUploadHistory = async () => {
            try {
                dispatch(GetUploadHistoryDataApi())

            } catch (err) {
                console.error("Failed to fetch upload history:", err);
            }
        };

        fetchUploadHistory();
    }, []);

    useEffect(() => {
        const fetchNoMaterials = async () => {
            try {
                await dispatch(GetNoMaterialDataApi())
            } catch (error) {
                console.log(error)
            }
        }
        fetchNoMaterials()
    }, [])

    useEffect(() => {
        if (!uploadHistoryResponse?.data?.all) return;

        const restoreUploads = () => {
            const pendingUploads = useUploadStore
                .getState()
                .uploads.filter(u => u.status === "processing");

            uploadHistoryResponse.data.all.forEach((item: any) => {

                const exists = pendingUploads.find(
                    (u) => u.fileId === item.file_id
                );

                const totalChunks = Math.ceil(item.file_size / CHUNK_SIZE);

                const progress = item.completed
                    ? 100
                    : Math.round((item.uploaded_chunks / totalChunks) * 100);

                const status =
                    item.upload_status === "success"
                        ? "completed"
                        : item.upload_status === "failed"
                            ? "failed"
                            : "processing";

                if (!exists) {
                    addUpload({
                        fileId: item.file_id,
                        fileName: item.filename,
                        sessionId: item.session_id,
                        progress,
                        status,
                        fileUrl: item.file,
                        _running: false,
                    });
                } else {
                    // Sync backend state
                    useUploadStore.getState().updateUpload(item.file_id, {
                        progress,
                        status,
                    });
                }
            });
        };

        restoreUploads();

        // 🔥 Let upload manager handle resume
        startPendingUploads(dispatch);

    }, [uploadHistoryResponse, dispatch]);

    // useEffect(() => {
    //     console.log("reached")
    //     if (!uploadHistoryResponse) return;

    //     // Populate Zustand from backend
    //     uploadHistoryResponse.data.all.forEach((item: any) => {
    //         const exists = uploads.find((u) => u.fileId === item.file_id);
    //         if (!exists) {
    //             addUpload({
    //                 fileId: item.file_id,
    //                 fileName: item.filename,
    //                 sessionId: item.session_id,
    //                 progress: item.completed
    //                     ? 100
    //                     : Math.round(
    //                         (item.uploaded_chunks /
    //                             Math.ceil(item.file_size / CHUNK_SIZE)) *
    //                         100
    //                     ),
    //                 status:
    //                     item.upload_status === "success"
    //                         ? "completed"
    //                         : item.upload_status === "failed"
    //                             ? "failed"
    //                             : "processing",
    //                 fileUrl: item.file, // important
    //                 _running: false,
    //                 _file: undefined,
    //             });
    //         }
    //     });

    //     // Then resume pending uploads from backend
    //     startPendingUploadsFromBackend(dispatch);
    // }, [uploadHistoryResponse]);

    useEffect(() => {
        if (uploadYoutubeVideoResponse) {
            toast.success(uploadYoutubeVideoResponse?.detail)
            dispatch(uploadYoutubeVideoStateReset())
            // Reset modal state after import
            resetYTVideoModal()

            // Close modal using Bootstrap
            const modalEl = document.getElementById("addYTvideo");

            if (modalEl) {
                const modalInstance = (window as any).bootstrap.Modal.getInstance(modalEl);
                modalInstance?.hide();
            }

            // 🔥 Clean leftover backdrop
            document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
            document.body.classList.remove("modal-open");
            document.body.style.removeProperty("padding-right");
            router.push('/dashboard/notes')
        }
    }, [uploadYoutubeVideoResponse])

    useEffect(() => {
        if (uploadYoutubeVideoError) {
            toast.error(uploadYoutubeVideoError?.data)
            dispatch(uploadYoutubeVideoStateReset())
        }
    }, [uploadYoutubeVideoError])

    useEffect(() => {
        const addFromString = localStorage.getItem("addFrom") || '';
        setAddFrom(addFromString);
    }, [])

    useEffect(() => {
        if (uploadPasteNotesResponse) {
            toast.success(uploadPasteNotesResponse?.detail)
            dispatch(uploadPasteNotesStateReset())
            // Reset modal state after import
            resetPasteNotesModal()

            // Close modal using Bootstrap
            const modalEl = document.getElementById("pasteNotes");

            if (modalEl) {
                const modalInstance = (window as any).bootstrap.Modal.getInstance(modalEl);
                modalInstance?.hide();
            }

            // 🔥 Clean leftover backdrop
            document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
            document.body.classList.remove("modal-open");
            document.body.style.removeProperty("padding-right");

            router.push('/dashboard/notes')
        }
    }, [uploadPasteNotesResponse])

    useEffect(() => {
        if (uploadPasteNotesError) {
            toast.error(uploadPasteNotesError?.data)
            dispatch(uploadPasteNotesStateReset())
        }
    }, [uploadPasteNotesError])

    useEffect(() => {
        if (uploadNoMaterialResponse) {
            toast.success(uploadNoMaterialResponse?.detail)
            dispatch(uploadNoMaterialStateReset())
            // Reset modal state after import
            setNoMaterialFormData({
                topic: "",
                subject: "",
                skill: "",
            });

            setNoMaterialtValidationErrors({})

            // Close modal using Bootstrap

            const modalEl = document.getElementById("genStudyMaterial");

            if (modalEl) {
                const modalInstance = (window as any).bootstrap.Modal.getInstance(modalEl);
                modalInstance?.hide();
            }

            // 🔥 Clean leftover backdrop
            document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
            document.body.classList.remove("modal-open");
            document.body.style.removeProperty("padding-right");
            router.push('/dashboard/notes')
        }
    }, [uploadNoMaterialResponse])

    useEffect(() => {
        if (uploadNoMaterialError) {
            toast.error(uploadNoMaterialError?.data)
            dispatch(uploadNoMaterialStateReset())
        }
    }, [uploadNoMaterialError])

    useEffect(() => {
        if (SocialLoginResponse?.data) {
            dispatch(socialLoginStateReset())
            // Hide importGoogleDocs modal
            const modalElement = document.getElementById("importGoogleDocs");

            if (modalElement) {
                const modalInstance = (window as any).bootstrap.Modal.getInstance(modalElement);
                modalInstance?.hide();
            }
            const token = localStorage.getItem('google_drive_token') || ''
            fetchGoogleDocs(token)
        }
    }, [SocialLoginResponse])


    useEffect(() => {
        if (docs.length > 0) {
            const nextModal = document.getElementById("googleDriveSelection");

            if (nextModal) {
                new (window as any).bootstrap.Modal(nextModal).show();
            }
        }
    }, [docs]);

    useEffect(() => {
        if (SocialLoginError) {
            dispatch(socialLoginStateReset())
            toast.error('Something went wrong')
        }
    }, [SocialLoginError])

    console.log(docs, "docs")

    useEffect(() => {
        const copyUrl = async () => {
            console.log(generateCopyUrlResponse, "generateCopyUrlResponse")
            if (!generateCopyUrlResponse?.data?.token) return;
            const url = process.env.NEXT_PUBLIC_ENVIROMENT === "dev" ? process.env.NEXT_PUBLIC_FRONTEND_DEV_URL : process.env.NEXT_PUBLIC_FRONTEND_PROD_URL
            try {
                await navigator.clipboard.writeText(
                    `${url}/website/upload-materials/${generateCopyUrlResponse?.data?.token}`
                );

                setIsCopied(true);

                setTimeout(() => {
                    setIsCopied(false);
                    dispatch(GenerateCopyUrlTokensStateReset());
                }, 2000);

            } catch (error) {
                console.error("Copy failed:", error);
            }
        };

        copyUrl();
    }, [generateCopyUrlResponse]);

    useEffect(() => {
        if (generateCopyUrlError) {
            dispatch(GenerateCopyUrlTokensStateReset())
            toast.error(generateCopyUrlError?.data || 'Something went wrong')
        }
    }, [generateCopyUrlError])

    // useEffect(() => {
    //     const id = localStorage.getItem('selectedStudyLibraryId') || ''
    //     setLibraryId(id)
    // }, [])

    useEffect(() => {
        const modalEl = document.getElementById("uploadedFile");

        if (!modalEl) return;

        const handler = () => {
            resetModalState();
        };

        modalEl.addEventListener("hidden.bs.modal", handler);

        return () => {
            modalEl.removeEventListener("hidden.bs.modal", handler);
        };
    }, []);
    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/notes">Notes</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Add Materials</li>
                                    </ul>
                                </nav>
                                <div className="hstack justify-content-between gap-2">
                                    <h1>Add Materials</h1>
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row g-2 g-sm-4">
                                <div className="col-lg-7">
                                    <div className="common-outer-card position-relative">
                                        <div className="form_field">
                                            <div className="main_upload_file" onDragOver={handleDragOver}
                                                onDragLeave={handleDragLeave}
                                                onDrop={handleDrop}>
                                                <input type="file" className="d-none" id="dragDropFile" accept=".pdf,.mp4,.mp3,.m4a,.mov,.docx,.pptx,.txt,.ppt,.doc" onChange={handleFileChange} />
                                                <label htmlFor="dragDropFile">
                                                    <div className="vstack align-items-center gap-1">
                                                        <div className="vstack align-items-center gap-1">
                                                            <span><img src="/assets/images/upload-icon-with-bg.png" /></span>
                                                            <span className="heading-clr fs-5 fw-medium">Upload any files from class</span>
                                                            <span className="text-clr"><span className="text-primary">Click to upload</span> or drag and drop files</span>
                                                        </div>
                                                        <div className="upload_type_btns_blk hstack justify-content-center flex-wrap">
                                                            <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#uploadedFile" onClick={() => setModalAccept(".ppt,.pptx")}>Powerpoints</button>
                                                            <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#uploadedFile" onClick={() => setModalAccept(".pdf,.doc,.docx,.txt")}>PDF Document</button>
                                                            <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#uploadedFile" onClick={() => setModalAccept(".mp3,.m4a,.wav,.aac")}>Audio Files</button>
                                                            <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#uploadedFile" onClick={() => setModalAccept(".mp4,.mov,.avi,.mkv")}>Video Files</button>
                                                            {/* <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#importSet">Import Quizlet</button> */}
                                                            <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#addYTvideo">Youtube Video</button>
                                                        </div>
                                                        <div>
                                                            <button className="view_more_btn primary-text-tsp-btn hstack gap-1 text-primary" type="button" data-bs-toggle="collapse" data-bs-target="#viewMoreUploadOpt" aria-expanded="false" aria-controls="viewMoreUploadOpt">View more uploads <i className="hgi hgi-stroke hgi-arrow-down-02 fs-5" /></button>
                                                        </div>
                                                        <div className="collapse" id="viewMoreUploadOpt">
                                                            <div className="upload_type_btns_blk hstack justify-content-center flex-wrap">
                                                                {/* <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#blankNotesUpload">Create Blank Notes</button> */}
                                                                <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#genStudyMaterial" disabled={getNoMaterialDataLoading || !!getNoMaterialDataError} onClick={
                                                                    () => {
                                                                        if (getNoMaterialDataError?.data) {

                                                                            toast.error(getNoMaterialDataError?.data)
                                                                        }
                                                                    }
                                                                }>No Material</button>
                                                                <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#importGoogleDocs">Google Docs</button>
                                                                {/* <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#UploadHandwritten">Handwritten Notes</button> */}
                                                                <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#pasteNotes">Paste Notes</button>
                                                            </div>

                                                        </div>
                                                    </div>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="material_card_wrapper">
                                            <div className="common_lgt_primary_card material_card flex-row mw-100 p-3">
                                                <span className="common_icon_box bg-white">
                                                    <i className="hgi hgi-stroke hgi-user-group-03 text-primary fs-4" />
                                                </span>
                                                <div>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-0">Ask your friends to help upload Materials</h3>
                                                    <p className="fs-14 text-clr mb-0">Share this link with your classmates to collaborate on building study materials</p>
                                                </div>
                                                <div className="hstack justify-content-end gap-3 ms-auto">
                                                    <button className="primary-btn px-md-4" onClick={handleCopyUrl}
                                                    ><i className="hgi hgi-stroke hgi-link-04 fs-5" />{isCopied ? "Copied!" : "Copy Link"}</button>
                                                    {/* {isCopied && (
                                                        <div className="copy-tooltip">
                                                            Copied!
                                                        </div>
                                                    )} */}
                                                </div>
                                            </div>
                                            <div className="common_lgt_primary_card material_card flex-row mw-100 p-3">
                                                <span className="common_icon_box bg-white">
                                                    <i className="hgi hgi-stroke hgi-mic-01 text-primary fs-4" />
                                                </span>
                                                <div>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-0">Are you in class? Start a live lecture</h3>
                                                    <p className="fs-14 text-clr mb-0">Record your lecture in real-time and get AI-powered notes, summaries, and study materials </p>
                                                </div>
                                                <div className="hstack justify-content-end gap-3 ms-auto">
                                                    <button className="primary-btn px-md-4" onClick={() => router.push('/dashboard/live-lecture')}><i className="hgi hgi-stroke hgi-mic-01 fs-5" /> Start Recording</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-lg-4">
                                    <div className="common-outer-card position-relative">
                                        <div className="common_heading_flex">
                                            <div className="w-100">
                                                <h2 className="fs-5 heading-clr fw-semibold mb-2">We will turn it into Digestible Study Materials</h2>
                                            </div>
                                        </div>
                                        <div className="material_card_wrapper">
                                            <div className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3">
                                                <span className="common_icon_box bg-white">
                                                    <i className="hgi hgi-stroke hgi-user-group-03 text-primary fs-4" />
                                                </span>
                                                <div onClick={() => router.push('/dashboard/notes')} style={{ cursor: 'pointer' }}>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-0">Study Material</h3>
                                                    <p className="fs-14 text-clr mb-0">Flashcards, Quizzes, games and more.</p>
                                                </div>
                                            </div>
                                            <div className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3">
                                                <span className="common_icon_box bg-white">
                                                    <i className="hgi hgi-stroke hgi-user-group-03 text-primary fs-4" />
                                                </span>
                                                <div>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-0">Plans &amp; Progress Tracking</h3>
                                                    <p className="fs-14 text-clr mb-0">A Study Plan based off your exact class</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="common-outer-card position-relative">
                                        <div className="common_lgt_primary_card bg-transparent bg-backdrop-none border-0 material_card flex-row mw-100 p-0">
                                            <span className="common_icon_box primary-lgt-bg">
                                                <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                            </span>
                                            <div>
                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Recent Uploads</h3>
                                                <p className="fs-14 text-clr mb-0">
                                                    {processingCount} processing, {doneCount} completed
                                                </p>

                                            </div>
                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                <div
                                                    className="white-outline-btn primary-lgt-bg text-primary px-md-2"
                                                    style={{ width: 52, height: 52 }}
                                                >
                                                    {processingCount}
                                                </div>

                                            </div>
                                        </div>
                                        <div className="outline_tab_card mt-3">
                                            <nav>
                                                <div className="nav nav-tabs border-0" id="nav-tab" role="tablist">
                                                    <button className={`nav-link text-clr fw-medium px-0 ${activeTab === 'all' ? 'active' : ''}`} onClick={() => handleTabChange('all')} id="nav-1-tab" data-bs-toggle="tab" data-bs-target="#nav-1" type="button" role="tab" aria-controls="nav-1" aria-selected="true">All</button>
                                                    <button className={`nav-link text-clr fw-medium px-0 ${activeTab === 'processing' ? 'active' : ''}`} onClick={() => handleTabChange('processing')} id="nav-2-tab" data-bs-toggle="tab" data-bs-target="#nav-2" type="button" role="tab" aria-controls="nav-2" aria-selected="false">Processing</button>
                                                    <button className={`nav-link text-clr fw-medium px-0 ${activeTab === 'done' ? 'active' : ''}`} onClick={() => handleTabChange('done')} id="nav-3-tab" data-bs-toggle="tab" data-bs-target="#nav-3" type="button" role="tab" aria-controls="nav-3" aria-selected="false">Done</button>
                                                    <button className={`nav-link text-clr fw-medium px-0 ${activeTab === 'failed' ? 'active' : ''}`} onClick={() => handleTabChange('failed')} id="nav-4-tab" data-bs-toggle="tab" data-bs-target="#nav-4" type="button" role="tab" aria-controls="nav-4" aria-selected="false">Failed</button>
                                                </div>
                                            </nav>
                                        </div>
                                        {
                                            uploadHistoryLoading ?
                                                <div className="d-flex justify-content-center">
                                                    <PulseLoader color="#ff7427" size={15} />
                                                </div>
                                                : uploadHistoryError ?
                                                    <div className="d-flex justify-content-center"><p className="text-danger">Something went wrong</p></div> :
                                                    <div className="tab_blk">
                                                        <div className="tab-content" id="nav-tabContent">

                                                            <div className={`tab-pane fade ${activeTab === 'all' ? 'show active' : ''}`} id="nav-1">
                                                                <div className="material_card_wrapper">
                                                                    {getTabData("all").length === 0 ? (
                                                                        <EmptyState text="No materials uploaded yet" />
                                                                    ) : (
                                                                        getTabData("all").map((item, index) => (
                                                                            <MaterialCard key={index} item={item} />
                                                                        ))
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className={`tab-pane fade ${activeTab === 'processing' ? 'show active' : ''}`} id="nav-2">
                                                                <div className="material_card_wrapper">
                                                                    {getTabData("processing").length === 0 ? (
                                                                        <EmptyState text="No materials are processing" />
                                                                    ) : (
                                                                        getTabData("processing").map((item, index) => (
                                                                            <MaterialCard key={index} item={item} />
                                                                        ))
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className={`tab-pane fade ${activeTab === 'done' ? 'show active' : ''}`} id="nav-3">
                                                                <div className="material_card_wrapper">
                                                                    {getTabData("completed").length === 0 ? (
                                                                        <EmptyState text="No completed materials yet" />
                                                                    ) : (
                                                                        getTabData("completed").map((item, index) => (
                                                                            <MaterialCard key={index} item={item} />
                                                                        ))
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className={`tab-pane fade ${activeTab === 'failed' ? 'show active' : ''}`} id="nav-4">
                                                                <div className="material_card_wrapper">
                                                                    {getTabData("failed").length === 0 ? (
                                                                        <EmptyState text="No failed uploads" />
                                                                    ) : (
                                                                        getTabData("failed").map((item, index) => (
                                                                            <MaterialCard key={index} item={item} />
                                                                        ))
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                        }

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/*upload file modal */}
            <div className="modal fade" id="uploadedFile" tabIndex={-1} aria-labelledby="uploadedFileLabel" aria-hidden="true" data-bs-backdrop="static">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" aria-label="Close" onClick={handleModalClose}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="uploadedFileLabel">Uploaded File</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Add PDFs, documents, images and more</p>
                            </div>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="my-4">
                                    <div className="hstack justify-content-between gap-2">
                                        <h3 className="fs-6 heading-clr fw-semibold mb-0">Selected Files ({selectedFiles.length})</h3>
                                        <div>
                                            <input
                                                type="file"
                                                className="d-none"
                                                id="addFile"
                                                multiple
                                                accept={modalAccept}
                                                onChange={handleFileChange}
                                                ref={fileInputRef}
                                            />
                                            <label htmlFor="addFile" className="primary-btn for_btn_icon"><i className="hgi hgi-stroke hgi-plus-sign fs-5" /> {selectedFiles.length === 0 ? "Add Files" : "Add more Files"}</label>
                                        </div>
                                    </div>
                                </div>
                                <div className="selected_file_item my-4">
                                    {selectedFiles.map((file, index) => (
                                        <div key={index} className="common-inner-card w-100 hstack gap-2 p-3">
                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                <i className="hgi hgi-stroke hgi-book-02 text-primary fs-4" />
                                            </span>
                                            <div>
                                                <h3 className="fs-6 heading-clr fw-semibold mb-0">{file.name}</h3>
                                                <p className="fs-14 text-clr fw-medium mb-0">
                                                    {(file.size / 1024).toFixed(2)} KB
                                                </p>
                                            </div>
                                            <div className="ms-auto">
                                                <button
                                                    className="delete_danger_btn bg-transparent text-primary"
                                                    onClick={() => {
                                                        const updatedFiles = [...selectedFiles];
                                                        updatedFiles.splice(index, 1);
                                                        setSelectedFiles(updatedFiles);
                                                    }}
                                                >
                                                    <i className="hgi hgi-stroke hgi-delete-03" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4">
                                    <div className="hstack justify-content-between gap-2">
                                        <div>
                                            <h3 className="fs-6 fw-medium heading-clr mb-1">Generate Study Notes</h3>
                                            <p className="text-clr fs-14 mb-0">Transfer your document into digestible study material</p>
                                        </div>
                                        <div className="common_toggle_box">
                                            <input
                                                type="checkbox"
                                                className="d-none"
                                                id="generateStudyNotes"
                                                checked={generateStudyNotes}
                                                onChange={(e) => {
                                                    if (!e.target.checked) {
                                                        toast.error("Generating study notes is mandatory");
                                                        return; // prevent disabling
                                                    }
                                                    setGenerateStudyNotes(true);
                                                }}
                                            />
                                            <label htmlFor="generateStudyNotes" />
                                        </div>
                                    </div>
                                    <div className="hstack justify-content-between gap-2 mt-3">
                                        <div>
                                            <h3 className="fs-6 fw-medium heading-clr mb-1">Extract images from document</h3>
                                            <p className="text-clr fs-14 mb-0">Pull images from your documents to use in notes and </p>
                                        </div>
                                        <div className="common_toggle_box">
                                            <input type="checkbox" className="d-none" id="extractImages" checked={extractImages}
                                                onChange={(e) => setExtractImages(e.target.checked)} />
                                            <label htmlFor="extractImages" />
                                        </div>
                                    </div>
                                </div>
                                {
                                    generateStudyNotes === true
                                    &&
                                    <>
                                        <div className="mt-4">
                                            <div className="hstack justify-content-between gap-2">
                                                <h3 className="fs-14 text-clr fw-medium mb-0">What type of notes would you like to generate?</h3>
                                            </div>
                                            <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
                                                <div className="study_act_card">
                                                    <input type="radio" className="d-none" name="whatGenerate" id="sacheck_1" value="summarized" checked={noteType === "summarized"}
                                                        onChange={(e) => setNoteType(e.target.value)} />
                                                    <label htmlFor="sacheck_1">
                                                        <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                        <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-audio-wave-01 text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">Summarized Notes</h3>
                                                        </div>
                                                    </label>
                                                </div>
                                                <div className="study_act_card">
                                                    <input type="radio" className="d-none" name="whatGenerate" id="sacheck_2" value="in-depth" checked={noteType === "in-depth"}
                                                        onChange={(e) => setNoteType(e.target.value)} />
                                                    <label htmlFor="sacheck_2">
                                                        <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                        <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">In-Depth Notes</h3>
                                                        </div>
                                                    </label>
                                                </div>
                                                <div className="study_act_card">
                                                    <input type="radio" className="d-none" name="whatGenerate" id="sacheck_3" value="comprehensive" checked={noteType === "comprehensive"}
                                                        onChange={(e) => setNoteType(e.target.value)} />
                                                    <label htmlFor="sacheck_3">
                                                        <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                        <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">Comprehensive Notes</h3>
                                                        </div>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <div className="hstack justify-content-between gap-2">
                                                <h3 className="fs-14 text-clr fw-medium mb-0">Advanced</h3>
                                            </div>
                                            <div className="common-outer-card mt-10">
                                                <div className="common_heading_flex">
                                                    <div>
                                                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-1">Chapter Splitting</h2>
                                                        <p className="text-clr fs-14 mb-0">Choose how you want the material to be split into different materials based on chapters</p>
                                                    </div>
                                                </div>
                                                <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
                                                    <div className="study_act_card" style={{ width: 185 }}>
                                                        <input type="radio" className="d-none" name="splitOption" id="splitopt_check_1" value="auto" checked={splitOption === "auto"}
                                                            onChange={(e) => setSplitOption(e.target.value)} />
                                                        <label htmlFor="splitopt_check_1">
                                                            <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                            <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Auto</h3>
                                                                <p className="text-clr fs-14 fw-medium mb-0">Automatic</p>
                                                            </div>
                                                        </label>
                                                    </div>
                                                    <div className="study_act_card" style={{ width: 185 }}>
                                                        <input type="radio" className="d-none" name="splitOption" id="splitopt_check_2" value="on"
                                                            checked={splitOption === "on"}
                                                            onChange={(e) => setSplitOption(e.target.value)} />
                                                        <label htmlFor="splitopt_check_2">
                                                            <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                            <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">On</h3>
                                                                <p className="text-clr fs-14 fw-medium mb-0">Always Split</p>
                                                            </div>
                                                        </label>
                                                    </div>
                                                    <div className="study_act_card" style={{ width: 185 }}>
                                                        <input type="radio" className="d-none" name="splitOption" id="splitopt_check_3" value="off"
                                                            checked={splitOption === "off"}
                                                            onChange={(e) => setSplitOption(e.target.value)} />
                                                        <label htmlFor="splitopt_check_3">
                                                            <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                            <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Off</h3>
                                                                <p className="text-clr fs-14 fw-medium mb-0">Never Split</p>
                                                            </div>
                                                        </label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </>}

                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={handleModalClose}>Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4" onClick={handleUpload}>{createSessionLoading ? <PulseLoader color="#ffffff" size={15} /> : `Upload ${selectedFiles.length} ${selectedFiles.length === 1 ? "File" : "Files"}`}</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Import Set file Modal */}
            <div className="modal fade" id="importSet" tabIndex={-1} aria-labelledby="importSetLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="importSetLabel">Import From Quizlet</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Import Flashcards and study sets from quizlet</p>
                            </div>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="form_field">
                                    <label htmlFor="name">Quizlet Set URL</label>
                                    <div className="input_field">
                                        <input type="url" className="form-control" name="Quizlet Set URL" placeholder="https/:dffsgfsdjfgsdfhsgdffffffffffdhffffffjjj" />
                                    </div>
                                    <span className="text-clr fs-14 d-block mt-2">Paste a Quizlet study set URL to import its flashcards. We’ll convert them into Nursify study materials.</span>
                                    <span className="error d-none">This is required field</span>
                                </div>
                                <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3">
                                    <span className="common_icon_box bg-white text-primary">
                                        <img src="/assets/images/info-primary.svg" alt="info" />
                                    </span>
                                    <div className="calc_div">
                                        <h3 className="fs-6 fw-medium heading-clr mb-0"><strong>Note</strong>: Only publicly shared content is supported. Copy the Quizlet URL using the Share button or from the set’s browser address bar. Links from private sets or game/study modes (like Flashcards, Learn, or Test) are not supported.</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4">Import Set</button>
                        </div>
                    </div>
                </div>
            </div>
            {/* Add YouTube Video file Modal */}
            <div className="modal fade" id="addYTvideo" tabIndex={-1} aria-labelledby="addYTvideoLabel" aria-hidden="true" data-bs-backdrop="static">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={resetYTVideoModal}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="addYTvideoLabel">Add YouTube Video</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Import educational content from Youtube</p>
                            </div>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="form_field">
                                    <label htmlFor="name">YouTube Video URL</label>
                                    <div className="input_field">
                                        <input type="url" className="form-control" name="YouTube Video URL" placeholder="https/:dffsgfsdjfgsdfhsgdffffffffffdhffffffjjj" value={youtubeURL}                        // bind state
                                            onChange={(e) => {
                                                setYoutubeURL(e.target.value);        // update state
                                                if (e.target.value.trim() !== "") {
                                                    setYoutubeURLError(false);       // clear error if something is typed
                                                }
                                            }} />
                                    </div>
                                    <span className="text-clr fs-14 d-block mt-2">Paste your YouTube video link to import its content. We ‘ll extract the transcript and create study materials.</span>
                                    <span className={`error ${youtubeURLError ? "d-block" : "d-none"}`}>
                                        This is required field
                                    </span>
                                </div>
                                <div className="mt-4">
                                    <div className="hstack justify-content-between gap-2">
                                        <div>
                                            <h3 className="fs-6 fw-medium heading-clr mb-1">Generate Study Notes</h3>
                                            <p className="text-clr fs-14 mb-0">Transfer your document into digestible study material</p>
                                        </div>
                                        <div className="common_toggle_box">
                                            <input
                                                type="checkbox"
                                                className="d-none"
                                                id="genYTStudyNotes"
                                                checked={generateYTStudyNotes}
                                                onChange={(e) => setGenerateYTStudyNotes(e.target.checked)}
                                            />
                                            <label htmlFor="genYTStudyNotes" />
                                        </div>
                                    </div>
                                </div>
                                {
                                    generateYTStudyNotes === true
                                    &&
                                    <>
                                        <div className="mt-4">
                                            <div className="hstack justify-content-between gap-2">
                                                <h3 className="fs-14 text-clr fw-medium mb-0">What type of notes would you like to generate?</h3>
                                            </div>
                                            <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
                                                <div className="study_act_card">
                                                    <input type="radio" className="d-none" name="whatGenerate" id="sacheck_1" value="summarized" checked={noteType === "summarized"}
                                                        onChange={(e) => setNoteType(e.target.value)} />
                                                    <label htmlFor="sacheck_1">
                                                        <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                        <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-audio-wave-01 text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">Summarized Notes</h3>
                                                        </div>
                                                    </label>
                                                </div>
                                                <div className="study_act_card">
                                                    <input type="radio" className="d-none" name="whatGenerate" id="sacheck_2" value="in-depth" checked={noteType === "in-depth"}
                                                        onChange={(e) => setNoteType(e.target.value)} />
                                                    <label htmlFor="sacheck_2">
                                                        <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                        <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">In-Depth Notes</h3>
                                                        </div>
                                                    </label>
                                                </div>
                                                <div className="study_act_card">
                                                    <input type="radio" className="d-none" name="whatGenerate" id="sacheck_3" value="comprehensive" checked={noteType === "comprehensive"}
                                                        onChange={(e) => setNoteType(e.target.value)} />
                                                    <label htmlFor="sacheck_3">
                                                        <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                        <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">Comprehensive Notes</h3>
                                                        </div>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                        {/* <div className="mt-4">
                                            <div className="hstack justify-content-between gap-2">
                                                <h3 className="fs-14 text-clr fw-medium mb-0">Advanced</h3>
                                            </div>
                                            <div className="common-outer-card mt-10">
                                                <div className="common_heading_flex">
                                                    <div>
                                                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-1">Chapter Splitting</h2>
                                                        <p className="text-clr fs-14 mb-0">Choose how you want the material to be split into different materials based on chapters</p>
                                                    </div>
                                                </div>
                                                <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
                                                    <div className="study_act_card" style={{ width: 185 }}>
                                                        <input type="radio" className="d-none" name="splitOption" id="splitopt_check_1" value="auto" checked={splitOption === "auto"}
                                                            onChange={(e) => setSplitOption(e.target.value)} />
                                                        <label htmlFor="splitopt_check_1">
                                                            <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                            <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Auto</h3>
                                                                <p className="text-clr fs-14 fw-medium mb-0">Automatic</p>
                                                            </div>
                                                        </label>
                                                    </div>
                                                    <div className="study_act_card" style={{ width: 185 }}>
                                                        <input type="radio" className="d-none" name="splitOption" id="splitopt_check_2" value="on"
                                                            checked={splitOption === "on"}
                                                            onChange={(e) => setSplitOption(e.target.value)} />
                                                        <label htmlFor="splitopt_check_2">
                                                            <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                            <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">On</h3>
                                                                <p className="text-clr fs-14 fw-medium mb-0">Always Split</p>
                                                            </div>
                                                        </label>
                                                    </div>
                                                    <div className="study_act_card" style={{ width: 185 }}>
                                                        <input type="radio" className="d-none" name="splitOption" id="splitopt_check_3" value="off"
                                                            checked={splitOption === "off"}
                                                            onChange={(e) => setSplitOption(e.target.value)} />
                                                        <label htmlFor="splitopt_check_3">
                                                            <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                                                            <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Off</h3>
                                                                <p className="text-clr fs-14 fw-medium mb-0">Never Split</p>
                                                            </div>
                                                        </label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div> */}
                                    </>}
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={resetYTVideoModal}>Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4" onClick={handleImportVideo}>{uploadYoutubeVideoLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Import Video'}</button>
                        </div>
                    </div>
                </div>
            </div>
            {/* Paste Your Notes file Modal */}
            <div className="modal fade" id="pasteNotes" tabIndex={-1} aria-labelledby="pasteNotesLabel" aria-hidden="true" data-bs-backdrop="static">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={resetPasteNotesModal}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="pasteNotesLabel">Paste Your Notes</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Copy and paste your study notes to create materials</p>
                            </div>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="form_field">
                                    <label htmlFor="name">Your Notes</label>
                                    <div className="input_field">
                                        <textarea className="form-control" rows={10} placeholder="Paste your  study notes’ lecture notes, or any educational content here..." value={pastedNotes}                  // bind state
                                            onChange={(e) => {
                                                setPastedNotes(e.target.value);  // update state
                                                if (e.target.value.trim() !== "") {
                                                    setPastedNotesError(false);  // clear error if something is typed
                                                }
                                            }} />
                                    </div>
                                    <span className="text-clr fs-14 d-block mt-2">Paste your notes here. We’ll organize them into clear and structured study materials like flashcards, quizzes, and summaries.</span>
                                    <span className={`error ${pastedNotesError ? "d-block" : "d-none"}`}>
                                        This is required field
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={resetPasteNotesModal}>Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4" onClick={handleCreateNotesMaterial}>{uploadPasteNotesLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create Material'}</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* common Upload file Modal */}
            <div className="modal fade" id="commonUpload" tabIndex={-1} aria-labelledby="commonUploadLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg">
                        <button type="button" className="close_modal" aria-label="Close" onClick={() => {
                            const modalEl = document.getElementById("commonUpload");

                            if (modalEl) {
                                const modalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
                                modalInstance.hide();
                            }

                            // 🔥 FORCE CLEANUP (important)
                            setTimeout(() => {
                                document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
                                document.body.classList.remove("modal-open");
                                document.body.style.removeProperty("padding-right");
                                document.body.style.removeProperty("overflow");
                            }, 300); // wait for animation
                        }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header pt-4 px-4 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="commonUploadLabel">Uploaded File</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Add PDFs, documents, images and more</p>
                            </div>
                        </div>
                        <div className="modal-body px-sm-4 mb-4">
                            <div className="modal_content_wrapper">
                                <div className="vstack align-items-center gap-1">
                                    <span className="tiger-img mb-2">
                                        <img src="/assets/images/cute-tiger-1.png" alt="Docs" />
                                    </span>
                                    <h2 className="fs-5 fw-semibold heading-clr mb-0">Preparing your materials</h2>
                                    <p className="text-clr fw-medium text-center mb-0">We’re analyzing your content and creating smart study materials.</p>
                                </div>
                                <div className="hstack flex-wrap gap-4 mt-4">
                                    <div className="common-inner-card vstack align-items-center gap-1 spacer">
                                        <span className="common_icon_box primary-lgt-bg mb-1">
                                            <img src="/assets/images/upload-icon-with-bg.png" alt="Upload" />
                                        </span>
                                        <h2 className="fs-6 fw-medium heading-clr mb-0">Upload</h2>
                                        <p className="fs-14 fw-medium text-clr text-center mb-0">
                                            {processingCount > 0
                                                ? "In-Progress"
                                                : doneCount === totalCount && totalCount > 0
                                                    ? "Completed"
                                                    : "Pending..."}
                                        </p>

                                    </div>
                                    <div className="common-inner-card vstack align-items-center gap-1 spacer">
                                        <span className="common_icon_box primary-lgt-bg mb-1">
                                            <i className="hgi hgi-stroke hgi-book-02 fs-5 text-primary" />
                                        </span>
                                        <h2 className="fs-6 fw-medium heading-clr mb-0">Processing</h2>
                                        <p className="fs-14 fw-medium text-clr text-center mb-0">
                                            {doneCount > 0
                                                ? "In-Progress"
                                                : "Pending..."}
                                        </p>

                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="hstack justify-content-between flex-wrap gap-2 mb-1">
                                        <h3 className="fs-14 fw-medium heading-clr mb-0">Uploading</h3>
                                        <span className="percentage_counter position-static heading-clr"> {uploadingProgress}%</span>
                                    </div>
                                    <div className="ai_progress_blk w-100 hstack gap-2">
                                        <div className="ai_progress w-100 position-relative">
                                            <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 10 }}>
                                                <div className="progress-bar" style={{ width: `${uploadingProgress}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="hstack justify-content-between flex-wrap gap-2 mb-1">
                                        <h3 className="fs-14 fw-medium heading-clr mb-0">Processing Process</h3>
                                        <span className="percentage_counter position-static heading-clr">{processingProgress}%</span>
                                    </div>
                                    <div className="ai_progress_blk w-100 hstack gap-2">
                                        <div className="ai_progress w-100 position-relative">
                                            <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100} style={{ height: 10 }}>
                                                <div className="progress-bar" style={{ width: `${processingProgress}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-1 border-top-1 border-white m-0 primary-lgt-bg rounded-4 rounded-top-0 p-4">
                            <p className="fs-14 text-clr my-0">We’re processing your materials with AI to create the best study experience.</p>
                            <p className="fs-14 text-clr my-0">This includes generating notes, flashcards, practice tests, and more.</p>
                            <p className="fs-14 text-clr my-0">You’ll be notified automatically when ready.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Import from Google Docs file Modal */}
            <div className="modal fade" id="importGoogleDocs" tabIndex={-1} aria-labelledby="importGoogleDocsLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="importGoogleDocsLabel">Import from Google Docs</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Select document from your Google Drive to import</p>
                            </div>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="import_g_docs_blk vstack align-items-center gap-2">
                                    <span className="common_icon_box primary-lgt-bg">
                                        <img src="/assets/images/google-docs-icon.svg" alt="Docs" />
                                    </span>
                                    <h2 className="fs-5 fw-medium heading-clr mb-0">Import Your Google Docs</h2>
                                    <p className="text-clr fw-medium text-center mb-0">Connect your Google account to import documents directly from Google Drive. Your documents will be converted to PDF format automatically.</p>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4" onClick={() => handleGoogleAuth()}>{SocialLoginLoading ? <PulseLoader color="#fffffff" size={15} /> : 'Connect Google Drive'}</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Generate Study Material from Topic file Modal */}
            <div className="modal fade" id="genStudyMaterial" tabIndex={-1} aria-labelledby="genStudyMaterialLabel" aria-hidden="true" data-bs-backdrop="static">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={() => {
                            setNoMaterialFormData({
                                topic: "",
                                subject: "",
                                skill: "",
                            });

                            setNoMaterialtValidationErrors({})
                        }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="genStudyMaterialLabel">Generate Study Material from Topic</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Spark will create comprehensive study materials for any topic</p>
                            </div>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="form_field">
                                    <label htmlFor="name">1.What topic would you like to learn about?</label>
                                    <div className="input_field">
                                        <input type="text" className="form-control" name="Topics" placeholder="Enter any topic you want to study.." value={noMaterialFormData.topic}
                                            onChange={(e) => {
                                                const value = e.target.value;

                                                // Prevent first character from being space
                                                if (value.length === 1 && value === " ") return;

                                                // Update state correctly
                                                setNoMaterialFormData((prev) => ({
                                                    ...prev,
                                                    topic: value,
                                                }));

                                                // Clear validation error for topic
                                                if (noMaterialValidationErrors.topic) {
                                                    setNoMaterialtValidationErrors((prev) => ({
                                                        ...prev,
                                                        topic: undefined,
                                                    }));
                                                }
                                            }} />
                                    </div>
                                    <div className="mt-10">
                                        <div className="wtline_check_list hstack">

                                            {getNoMaterialDataResponse?.topics && getNoMaterialDataResponse?.topics?.length > 0 && getNoMaterialDataResponse?.topics.map((item, index) => (
                                                <div key={index} className="wtline_check">
                                                    <input
                                                        type="radio"
                                                        className="d-none"
                                                        name="topic"
                                                        id={item.id}
                                                        checked={noMaterialFormData.topic === item.name}
                                                        onChange={() =>
                                                            setNoMaterialFormData({ ...noMaterialFormData, topic: item.name })
                                                        }
                                                    />
                                                    <label
                                                        htmlFor={item.id}
                                                        className="primary-lgt-bg text-clr fw-normal"
                                                    >
                                                        {item.name}
                                                    </label>
                                                </div>
                                            ))}

                                        </div>
                                    </div>
                                    <span className={`error ${noMaterialValidationErrors.topic ? 'd-block' : 'd-none'}`}>{noMaterialValidationErrors.topic}</span>
                                </div>
                                <div className="form_field">
                                    <label htmlFor="name">2. Subject Area (optional)</label>
                                    <div className="input_field">
                                        <input type="text" className="form-control" name="Subject Area" placeholder="e.g. Mathematics" value={noMaterialFormData.subject}
                                            onChange={(e) =>
                                                setNoMaterialFormData({ ...noMaterialFormData, subject: e.target.value })
                                            } />
                                    </div>
                                    <div className="mt-10">
                                        <div className="wtline_check_list hstack">
                                            {getNoMaterialDataResponse?.subjects && getNoMaterialDataResponse?.subjects?.length > 0 && getNoMaterialDataResponse?.subjects.map((item, index) => (
                                                <div key={index} className="wtline_check">
                                                    <input
                                                        type="radio"
                                                        className="d-none"
                                                        name="topic"
                                                        id={item.id}
                                                        checked={noMaterialFormData.topic === item.name}
                                                        onChange={() =>
                                                            setNoMaterialFormData({ ...noMaterialFormData, subject: item.name })
                                                        }
                                                    />
                                                    <label
                                                        htmlFor={item.id}
                                                        className="primary-lgt-bg text-clr fw-normal"
                                                    >
                                                        {item.name}
                                                    </label>
                                                </div>
                                            ))}


                                        </div>
                                    </div>
                                    <span className="error d-none">This is required field</span>
                                </div>
                                <div className="form_field">
                                    <label htmlFor="name">3. Your Current Skill Level (optional)</label>
                                    <div className="input_field">
                                        <input type="text" className="form-control" name="Skill Level" placeholder="e.g. School" value={noMaterialFormData.skill}
                                            onChange={(e) =>
                                                setNoMaterialFormData({ ...noMaterialFormData, skill: e.target.value })
                                            } />
                                    </div>
                                    <div className="mt-10">
                                        <div className="wtline_check_list hstack">
                                            {getNoMaterialDataResponse?.skills && getNoMaterialDataResponse?.skills?.length > 0 && getNoMaterialDataResponse?.skills.map((item, index) => (
                                                <div key={index} className="wtline_check">
                                                    <input
                                                        type="radio"
                                                        className="d-none"
                                                        name="topic"
                                                        id={item.id}
                                                        checked={noMaterialFormData.topic === item.name}
                                                        onChange={() =>
                                                            setNoMaterialFormData({ ...noMaterialFormData, skill: item.name })
                                                        }
                                                    />
                                                    <label
                                                        htmlFor={item.id}
                                                        className="primary-lgt-bg text-clr fw-normal"
                                                    >
                                                        {item.name}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <span className="error d-none">This is required field</span>
                                </div>
                                <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3">
                                    <div className="calc_div w-100">
                                        <h3 className="fs-6 fw-medium heading-clr mb-0">What will be generated: Spark will create 3–8 comprehensive study materials covering different aspects of your topic, progressing from foundational concepts to advanced applications.</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={() => {
                                setNoMaterialFormData({
                                    topic: "",
                                    subject: "",
                                    skill: "",
                                });

                                setNoMaterialtValidationErrors({})
                            }}>Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4" onClick={handleNoMaterial}>{uploadNoMaterialLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Generate Materials'}</button>
                        </div>
                    </div>
                </div>
            </div>
            {/* Upload Handwritten Notes file Modal */}
            <div className="modal fade" id="UploadHandwritten" tabIndex={-1} aria-labelledby="UploadHandwrittenLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="UploadHandwrittenLabel">Upload Handwritten Notes</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Take photos of your handwritten notes to convert them</p>
                            </div>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="handwritten_blk hstack justify-content-start align-items-start">
                                    <div className="qr_img_blk">
                                        <div className="qr_img common-inner-card p-2">
                                            <img src="/assets/images/qr.png" alt="QR" />
                                        </div>
                                        <div className="waiting_spinner hstack justify-content-center gap-2 mt-12">
                                            <div className="spinner-border" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                            <span className="fs-14 fw-medium text-clr">Waiting for photos..</span>
                                        </div>
                                    </div>
                                    <div className="qr_steps_to_follow">
                                        <h3 className="fs-5 fw-semibold heading-clr mb-10">How to upload:</h3>
                                        <div className="hstack gap-2 mb-12">
                                            <span className="common_icon_box primary-lgt-bg text-primary border border-1 border-white">1</span>
                                            <div className="calc_div">
                                                <span className="fs-6 fw-medium text-clr">Scan with your phone camera</span>
                                            </div>
                                        </div>
                                        <div className="hstack gap-2 mb-12">
                                            <span className="common_icon_box primary-lgt-bg text-primary border border-1 border-white">2</span>
                                            <div className="calc_div">
                                                <span className="fs-6 fw-medium text-clr">Take or select photos</span>
                                            </div>
                                        </div>
                                        <div className="hstack gap-2 mb-12">
                                            <span className="common_icon_box primary-lgt-bg text-primary border border-1 border-white">3</span>
                                            <div className="calc_div">
                                                <span className="fs-6 fw-medium text-clr">They’ll appear here automatically</span>
                                            </div>
                                        </div>
                                        <div className="common_lgt_primary_card p-3">
                                            <p className="mb-0 fs-6 fw-medium heading-clr"><span className="fw-semibold">Tips:</span> You can upload multiple photos at once</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* blank Notes Upload Modal */}

            <div className="modal fade" id="blankNotesUpload" tabIndex={-1} aria-labelledby="blankNotesUploadLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content secondary-bg">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header pt-4 px-4 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="blankNotesUploadLabel">Uploaded File</h2>
                                <p className="text-clr fw-medium mb-0 text-center">Add PDFs, documents, images and more</p>
                            </div>
                        </div>
                        <div className="modal-body px-sm-4 mb-4">
                            <div className="modal_content_wrapper">
                                <div className="vstack align-items-center gap-1">
                                    <span className="tiger-img mb-2">
                                        <img src="/assets/images/cute-tiger-1.png" alt="Docs" />
                                    </span>
                                    <h2 className="fs-5 fw-semibold heading-clr mb-0">Preparing your materials</h2>
                                    <p className="text-clr fw-medium text-center mb-0">We’re analyzing your content and creating smart study materials.</p>
                                </div>
                                <div className="hstack flex-wrap gap-4 mt-4">
                                    <div className="common-inner-card vstack align-items-center gap-1 spacer">
                                        <span className="common_icon_box primary-lgt-bg mb-1">
                                            <img src="/assets/images/upload-icon-with-bg.png" alt="Upload" />
                                        </span>
                                        <h2 className="fs-6 fw-medium heading-clr mb-0">Upload</h2>
                                        <p className="fs-14 fw-medium text-clr text-center mb-0">In-Progress</p>
                                    </div>
                                    <div className="common-inner-card vstack align-items-center gap-1 spacer">
                                        <span className="common_icon_box primary-lgt-bg mb-1">
                                            <i className="hgi hgi-stroke hgi-book-02 fs-5 text-primary" />
                                        </span>
                                        <h2 className="fs-6 fw-medium heading-clr mb-0">Processing</h2>
                                        <p className="fs-14 fw-medium text-clr text-center mb-0">Pending...</p>
                                    </div>
                                    <div className="common-inner-card vstack align-items-center gap-1 spacer">
                                        <span className="common_icon_box primary-lgt-bg mb-1">
                                            <i className="hgi hgi-stroke hgi-audio-wave-01 fs-5 text-primary" />
                                        </span>
                                        <h2 className="fs-6 fw-medium heading-clr mb-0">Study Plan</h2>
                                        <p className="fs-14 fw-medium text-clr text-center mb-0">Pending...</p>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="hstack justify-content-between flex-wrap gap-2 mb-1">
                                        <h3 className="fs-14 fw-medium heading-clr mb-0">Uploading</h3>
                                        <span className="percentage_counter position-static heading-clr">52%</span>
                                    </div>
                                    <div className="ai_progress_blk w-100 hstack gap-2">
                                        <div className="ai_progress w-100 position-relative">
                                            <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 10 }}>
                                                <div className="progress-bar" style={{ width: '52%' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="hstack justify-content-between flex-wrap gap-2 mb-1">
                                        <h3 className="fs-14 fw-medium heading-clr mb-0">Processing Process</h3>
                                        <span className="percentage_counter position-static heading-clr">0%</span>
                                    </div>
                                    <div className="ai_progress_blk w-100 hstack gap-2">
                                        <div className="ai_progress w-100 position-relative">
                                            <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100} style={{ height: 10 }}>
                                                <div className="progress-bar" style={{ width: '0%' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-1 border-top-1 border-white m-0 primary-lgt-bg rounded-4 rounded-top-0 p-4">
                            <p className="fs-14 text-clr my-0">We’re processing your materials with AI to create the best study experience.</p>
                            <p className="fs-14 text-clr my-0">This includes generating notes, flashcards, practice tests, and more.</p>
                            <p className="fs-14 text-clr my-0">You’ll be notified automatically when ready.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Google Drive Selection file Modal */}
            <div className="modal fade" id="googleDriveSelection" tabIndex={-1} aria-labelledby="googleDriveSelectionLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-xl">
                    <div className="modal-content secondary-bg p-0">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-4 border-0">
                            <div className="w-100">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="googleDriveSelectionLabel">Select File</h2>
                            </div>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="selection_file_table">
                                    <div className="ask_action_blk hstack mb-4 px-4 w-100" style={{ maxWidth: 561 }}>
                                        <div className="input_field ask_input_field hstack">
                                            <input type="search" className="form-control py-10" name="search" id="searchInput" placeholder="Search Document..." value={searchDocs}
                                                onChange={(e) => setSearchDocs(e.target.value)} />
                                        </div>
                                        <button className="for_btn_icon primary-btn">Search</button>
                                    </div>
                                    <div className="table-responsive">
                                        <table className="w-100 table">
                                            <thead>
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Owner</th>
                                                    <th>Last modified</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredDocs.length > 0 ? (
                                                    filteredDocs.map((doc) => (
                                                        <tr
                                                            key={doc.id}
                                                            style={{ cursor: "pointer" }}
                                                            className={selectedDoc === String(doc.id) ? "table-active" : ""}
                                                            onClick={() => setSelectedDoc(doc.id)}
                                                        >
                                                            <td>
                                                                <span className="doc_title_box">
                                                                    <span className="doc_icon">
                                                                        <img
                                                                            src="/assets/images/google-docs-icon.svg"
                                                                            alt="Docs"
                                                                        />
                                                                    </span>
                                                                    <span className="doc_title">{doc.name}</span>
                                                                </span>
                                                            </td>

                                                            <td>
                                                                {doc.owners?.[0]?.displayName || "—"}
                                                            </td>

                                                            <td>
                                                                {doc.modifiedTime
                                                                    ? new Date(doc.modifiedTime).toLocaleDateString()
                                                                    : "—"}
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={3} className="text-center py-4">
                                                            No documents found
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center bg-white gap-2 border-0 m-0 p-3">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4" disabled={!selectedDoc}
                                onClick={() => handleImport(selectedDoc)}>Select</button>
                        </div>
                    </div>
                </div>
            </div>


        </section >
    )
}


// "use client"

// import { NoMaterialValidationErrors } from "@/src/app/interfaces/Interfaces";
// import MaterialCard from "@/src/components/cards/MaterialCard";
// import { IMAGE_URL } from "@/src/lib/api";
// import { getFileFromDB, saveFileToDB } from "@/src/lib/indexedDB/uploadDB";
// import { startPendingUploads, uploadFileInChunks, uploadSmallFile } from "@/src/lib/uploadManager";
// import { SocialLoginAPI } from "@/src/redux/actions/auth/SocialLoginAction";
// import { AddMaterialsAPI } from "@/src/redux/actions/notes/AddMaterialsAction";
// import { GenerateCopyUrlTokenAPI } from "@/src/redux/actions/notes/copy-link/GenerateTokenAction";
// import { CreateSessionAPI } from "@/src/redux/actions/notes/CreateSessionAction";
// import { GetNoMaterialDataApi } from "@/src/redux/actions/notes/GetNoMaterialDataAction";
// import { GetUploadHistoryDataApi } from "@/src/redux/actions/notes/GetUploadHistoryAction";
// import { UploadNoMaterialAPI } from "@/src/redux/actions/notes/UploadNoMaterialAction";
// import { UploadPastNotesAPI } from "@/src/redux/actions/notes/UploadPasteNotesAction";
// import { UploadYoutubeVideoAPI } from "@/src/redux/actions/notes/UploadYoutubeVideoAction";
// import { socialLoginStateReset } from "@/src/redux/slices/auth/SocialLoginSlice";
// import { addMaterialsStateReset } from "@/src/redux/slices/notes/AddMaterialsSlice";
// import { GenerateCopyUrlTokensStateReset } from "@/src/redux/slices/notes/copy-link/GenerateTokenSlice";
// import { uploadNoMaterialStateReset } from "@/src/redux/slices/notes/UploadNoMaterialSlice";
// import { uploadPasteNotesStateReset } from "@/src/redux/slices/notes/UploadPasteNotesSlice";
// import { uploadYoutubeVideoStateReset } from "@/src/redux/slices/notes/UploadYoutubeVideoSlice";
// import { AppDispatch, RootState } from "@/src/redux/store";
// import { useLibraryStore } from "@/src/zustand/libraryStore";
// import { useUploadStore } from "@/src/zustand/uploadStore";
// import { useGoogleLogin } from "@react-oauth/google";
// import axios from "axios";
// import Link from "next/link"
// import { useRouter } from "next/navigation";
// import { use, useEffect, useRef, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { PulseLoader } from "react-spinners";
// import { toast } from "react-toastify";

// declare global {
//     interface Window {
//         bootstrap: any;
//     }
// }
// interface GoogleDoc {
//     id: string;
//     name: string;
//     owners?: { displayName: string }[];
//     modifiedTime?: string;
// }

// export default function Page() {
//     const router = useRouter()
//     const dispatch = useDispatch<AppDispatch>()
//     const [noMaterialFormData, setNoMaterialFormData] = useState({
//         topic: "",
//         subject: "",
//         skill: "",
//     });
//     const fileInputRef = useRef<HTMLInputElement>(null);
//     const [isCopied, setIsCopied] = useState(false);
//     const [docs, setDocs] = useState<GoogleDoc[]>([]);
//     const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
//     const [searchDocs, setSearchDocs] = useState("");
//     const { selectedLibraryId, selectedFolderId } = useLibraryStore()
//     const [noMaterialValidationErrors, setNoMaterialtValidationErrors] = useState<NoMaterialValidationErrors>({});
//     const [path, setPath] = useState('')
//     const { addUpload } = useUploadStore()
//     const [activeTab, setActiveTab] = useState('all')
//     const uploads = useUploadStore((state) => state.uploads);
//     console.log(uploads, "<<<<<<<uploadssssss")
//     const [modalAccept, setModalAccept] = useState<string>("");
//     const { response: uploadHistoryResponse, error: uploadHistoryError, loading: uploadHistoryLoading } = useSelector((state: RootState) => state.getUploadHistory);
//     const { response: SocialLoginResponse, loading: SocialLoginLoading, error: SocialLoginError } = useSelector((state: RootState) => state.socialLogin);
//     const { response: uploadYoutubeVideoResponse, error: uploadYoutubeVideoError, loading: uploadYoutubeVideoLoading } = useSelector((state: RootState) => state.uploadYoutubeVideo);
//     const { response: createSessionResponse, error: createSessionError, loading: createSessionLoading } = useSelector((state: RootState) => state.createSession);
//     const { response: uploadPasteNotesResponse, error: uploadPasteNotesError, loading: uploadPasteNotesLoading } = useSelector((state: RootState) => state.uploadPasteNotes);
//     const { response: getNoMaterialDataResponse, error: getNoMaterialDataError, loading: getNoMaterialDataLoading } = useSelector((state: RootState) => state.getNoMaterialData);
//     const { response: uploadNoMaterialResponse, error: uploadNoMaterialError, loading: uploadNoMaterialLoading } = useSelector((state: RootState) => state.uploadNoMaterial);
//     const { response: generateCopyUrlResponse, error: generateCopyUrlError, loading: generateCopyUrlLoading } = useSelector((state: RootState) => state.generateCopyUrlToken);
//     const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
//     // const [modalAccept, setModalAccept] = useState(""); // dynamically set by button
//     // At the top of your component
//     const [youtubeURL, setYoutubeURL] = useState<string>(""); // Stores the YouTube URL
//     const [youtubeURLError, setYoutubeURLError] = useState<boolean>(false); // Validation error
//     const [generateYTStudyNotes, setGenerateYTStudyNotes] = useState<boolean>(false); // Toggle for generating notes

//     const [pastedNotes, setPastedNotes] = useState<string>(""); // Stores the textarea content
//     const [pastedNotesError, setPastedNotesError] = useState<boolean>(false); // Validation error

//     const [generateStudyNotes, setGenerateStudyNotes] = useState(true);
//     const [extractImages, setExtractImages] = useState(false);
//     const CHUNK_SIZE = 10 * 1024 * 1024; // 10 MB

//     // Only show if generateStudyNotes is true
//     const [noteType, setNoteType] = useState(""); // "summarized", "in-depth", "comprehensive"
//     const [splitOption, setSplitOption] = useState(""); // "auto", "on", "off"

//     const uploadingCount = uploads.filter((item) => {
//         return item.status === "uploading";
//     }).length;

//     const processingCount = uploads.filter((item) => {
//         return item.status === "uploading" || item.status === "processing";
//     }).length;

//     const doneCount = uploads.filter(
//         (item) => item.status === "completed"
//     ).length;

//     const failedCount = uploads.filter(
//         (item) => item.status === "failed"
//     ).length;

//     // Separate uploading and processing uploads
//     const uploadingUploads = uploads.filter(u => u.status === "uploading");
//     const processingUploads = uploads.filter(u => u.status === "processing");
//     const completedUploads = uploads.filter(u => u.status === "completed");
//     const activeUploads = [...uploadingUploads, ...processingUploads];
//     const totalCount = activeUploads.length;

//     // Calculate uploading progress (only for currently uploading files)
//     const uploadingProgressTotal = uploadingUploads.reduce(
//         (acc, item) => acc + (Number(item.progress) || 0),
//         0
//     );
//     const uploadingProgress =
//         uploadingUploads.length > 0
//             ? Math.round(uploadingProgressTotal / uploadingUploads.length)
//             : completedUploads.length > 0 ? 100 : 0;

//     // Calculate processing progress (only for processing phase)
//     const processingProgressTotal = processingUploads.reduce(
//         (acc, item) => acc + (Number(item.progress) || 0),
//         0
//     );
//     const processingProgress =
//         processingUploads.length > 0
//             ? Math.round(processingProgressTotal / processingUploads.length)
//             : 0;

//     const getTabData = (tab: "all" | "processing" | "completed" | "failed") => {
//         if (tab === "all") return uploads;
//         if (tab === "processing") {
//             // Show both uploading and processing uploads in the processing tab
//             return uploads.filter(item => item.status === "uploading" || item.status === "processing");
//         }
//         return uploads.filter(item => item.status === tab);
//     };

//     const EmptyState = ({ text }: { text: string }) => (
//         <div className="text-center py-4 text-muted">
//             <p className="mb-0">{text}</p>
//         </div>
//     );

//     const handleTabChange = (tab: string) => {

//         setActiveTab(tab);
//     };

//     const handleGoogleAuth = useGoogleLogin({
//         scope: "https://www.googleapis.com/auth/drive.readonly",
//         onSuccess: response => {
//             console.log(response, "googleloginresponse");

//             dispatch(SocialLoginAPI({
//                 token: response.access_token,
//                 platform: "google"
//             }));

//             // Save drive token
//             localStorage.setItem("google_drive_token", response.access_token);
//         },
//         onError: () => {
//             toast.error("Google Login Failed");
//         }
//     });

//     const fetchGoogleDocs = async (accessToken: string) => {
//         try {
//             const res = await axios.get(
//                 "https://www.googleapis.com/drive/v3/files",
//                 {
//                     headers: {
//                         Authorization: `Bearer ${accessToken}`
//                     },
//                     params: {
//                         q: "mimeType='application/vnd.google-apps.document'",
//                         fields: "files(id, name)"
//                     }
//                 }
//             );

//             console.log(res.data.files);
//             setDocs(res.data.files);

//         } catch (error) {
//             console.error(error);
//             toast.error("Failed to fetch documents");
//         }
//     };

//     const resetYTVideoModal = () => {
//         setYoutubeURL("");
//         setYoutubeURLError(false);
//         setGenerateYTStudyNotes(false);
//         setNoteType("");
//         setSplitOption("");
//     };

//     const resetPasteNotesModal = () => {
//         setPastedNotes("");
//         setPastedNotesError(false);
//     };

//     const handleCopyUrl = async () => {
//         try {
//             await dispatch(GenerateCopyUrlTokenAPI({ library_id: selectedLibraryId }))
//         } catch (error) {
//             console.log(error)
//         }
//     }

//     const handleImport = async (fileId: string | null) => {
//         if (!fileId) return;

//         try {
//             // 1️⃣ Close Google Drive modal
//             const selectionModal = document.getElementById("googleDriveSelection");
//             if (selectionModal) {
//                 const instance = window.bootstrap.Modal.getInstance(selectionModal);
//                 instance?.hide();
//             }

//             const accessToken = localStorage.getItem("google_drive_token");

//             if (!accessToken) {
//                 throw new Error("Google access token missing");
//             }

//             // 2️⃣ First get file metadata (to get name + mimeType)
//             const metaResponse = await fetch(
//                 `https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType`,
//                 {
//                     headers: {
//                         Authorization: `Bearer ${accessToken}`,
//                     },
//                 }
//             );

//             if (!metaResponse.ok) {
//                 throw new Error("Failed to fetch file metadata");
//             }

//             const metadata = await metaResponse.json();

//             // 3️⃣ Now download actual file
//             const fileResponse = await fetch(
//                 `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
//                 {
//                     headers: {
//                         Authorization: `Bearer ${accessToken}`,
//                     },
//                 }
//             );

//             if (!fileResponse.ok) {
//                 throw new Error("Failed to download file");
//             }

//             const blob = await fileResponse.blob();

//             // 4️⃣ Convert Blob → File (use actual name + mimeType)
//             const file = new File([blob], metadata.name, {
//                 type: metadata.mimeType,
//             });

//             // 5️⃣ Add to selectedFiles
//             setSelectedFiles((prev: any) => [...prev, file]);

//             // 6️⃣ Trigger upload
//             await handleUpload();

//         } catch (error) {
//             console.error("Import failed:", error);
//         }
//     };

//     const CHUNK_THRESHOLD = 5 * 1024 * 1024; // 5MB

//     const handleUpload = async () => {
//         try {

//             const payload: any = {}

//             payload.total_files = selectedFiles.length

//             if (selectedLibraryId) {
//                 payload.library = selectedLibraryId;
//             }

//             if (selectedFolderId) {
//                 payload.folder = selectedFolderId;
//             }

//             if (generateStudyNotes) {
//                 payload.generate_note = generateStudyNotes
//             }

//             if (noteType) {
//                 payload.note_type = noteType
//             }

//             if (extractImages) {
//                 payload.extract_image = extractImages
//             }
//             if (splitOption) {
//                 payload.chapter_splitting = splitOption
//             }
//             const resultAction = await dispatch(
//                 CreateSessionAPI(payload)
//             );

//             if (
//                 resultAction.type ===
//                 "createSession/createSessionRequestSuccess"
//             ) {

//                 // setGenerateStudyNotes(false);
//                 setSplitOption('');
//                 setNoteType('');
//                 setExtractImages(false)

//                 if (fileInputRef.current) {
//                     fileInputRef.current.value = "";
//                 }
//                 // ✅ 1. Hide uploadedFile modal
//                 const uploadedModalEl = document.getElementById("uploadedFile");
//                 if (uploadedModalEl) {
//                     const uploadedInstance =
//                         window.bootstrap.Modal.getInstance(uploadedModalEl) ||
//                         new window.bootstrap.Modal(uploadedModalEl);

//                     uploadedInstance.hide();
//                 }

//                 // ✅ 2. Open commonUpload modal
//                 const commonModalEl = document.getElementById("commonUpload");
//                 if (commonModalEl) {
//                     const commonInstance =
//                         window.bootstrap.Modal.getInstance(commonModalEl) ||
//                         new window.bootstrap.Modal(commonModalEl, {
//                             backdrop: "static",
//                             keyboard: false,
//                         });

//                     commonInstance.show();
//                 }
//                 const sessionId = resultAction.payload.session_id;

//                 for (const file of selectedFiles) {
//                     console.log(file, "fiile")
//                     const fileId = `${file.name}_${Date.now()}_${Math.random()}`;

//                     await saveFileToDB(fileId, file);
//                     useUploadStore.getState().addUpload({
//                         fileId,
//                         fileName: file.name,
//                         fileUrl: `${IMAGE_URL}/media/uploads/${file.name}`,
//                         sessionId,
//                         progress: 1,
//                         status: "uploading",
//                         _file: file,
//                         _running: true,
//                     });
//                     // Decide upload strategy
//                     if (file.size < CHUNK_THRESHOLD) {
//                         uploadSmallFile(dispatch, sessionId, fileId, router, path, selectedLibraryId ?? undefined, selectedFolderId ?? undefined);
//                     } else {
//                         uploadFileInChunks(dispatch, sessionId, fileId, 0, router, path, selectedLibraryId ?? undefined, selectedFolderId ?? undefined);
//                     }
//                 }
//             }
//         } catch (error) {
//             console.log(error);
//         }
//     };

//     const handleModalClose = () => {
//         setSelectedFiles([]);
//         // setGenerateStudyNotes(false);
//         setExtractImages(false);
//         setNoteType("");
//         setSplitOption("");
//         setDocs([])
//         if (fileInputRef.current) {
//             fileInputRef.current.value = "";
//         }
//         const modalEl = document.getElementById("uploadedFile");

//         if (modalEl) {
//             const modalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
//             modalInstance.hide();
//         }

//         // 🔥 FORCE CLEANUP (important)
//         setTimeout(() => {
//             document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
//             document.body.classList.remove("modal-open");
//             document.body.style.removeProperty("padding-right");
//             document.body.style.removeProperty("overflow");
//         }, 300); // wait for animation
//     };

//     const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const files = e.target.files;
//         if (files) {
//             const fileArray = Array.from(files) as File[];
//             addUniqueFiles(fileArray);
//         }
//     };

//     const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
//         e.preventDefault();
//         const files = e.dataTransfer.files;
//         if (files) {
//             const fileArray = Array.from(files) as File[];
//             addUniqueFiles(fileArray);
//         }
//     };

//     // Utility to add only new files
//     const addUniqueFiles = (files: File[]) => {
//         const newFiles = files.filter(
//             (file) => !selectedFiles.some(f => f.name === file.name && f.size === file.size)
//         );
//         if (newFiles.length > 0) {
//             setSelectedFiles([...selectedFiles, ...newFiles]);

//             // Open modal
//             const modal = new (window as any).bootstrap.Modal(document.getElementById("uploadedFile")!);
//             modal.show();
//         }
//     };

//     // Drag events
//     const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
//         e.preventDefault();
//     };

//     const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
//         e.preventDefault();
//     };

//     const handleCreateNotesMaterial = async () => {
//         if (!pastedNotes.trim()) {
//             setPastedNotesError(true);
//             return;
//         }
//         try {
//             console.log("Creating material with notes:", pastedNotes);
//             await dispatch(UploadPastNotesAPI({ text: pastedNotes, library: selectedLibraryId }))
//         } catch (error) {
//             console.log(error, "error in paste notes")
//         }
//     };

//     const handleImportVideo = async () => {
//         if (!youtubeURL.trim()) {
//             setYoutubeURLError(true);
//             return;
//         }

//         const payload: any = {}

//         if (generateYTStudyNotes) {
//             payload.generate_note = generateYTStudyNotes
//         }
//         if (noteType) {
//             payload.note_type = noteType
//         }

//         payload.folder = selectedFolderId

//         try {
//             await dispatch(UploadYoutubeVideoAPI({ link: youtubeURL, library: selectedLibraryId, title: 'youtube-video', ...payload }))
//             console.log("Importing YouTube video:", youtubeURL, "Generate notes:", generateYTStudyNotes);
//         } catch (error) {
//             console.log(error, "error in youtube video upload")
//         }

//     };

//     const filteredDocs = docs.filter((doc) =>
//         doc.name.toLowerCase().includes(searchDocs.toLowerCase())
//     );

//     const noMaterialValidateForm = () => {
//         const newErrors: NoMaterialValidationErrors = {};

//         if (!noMaterialFormData.topic) {
//             newErrors.topic = 'Topic is required';
//         }

//         setNoMaterialtValidationErrors(newErrors);

//         return Object.keys(newErrors).length === 0; // returns true if no errors
//     }
//     const handleNoMaterial = async () => {
//         try {
//             if (!noMaterialValidateForm()) return;

//             await dispatch(UploadNoMaterialAPI({ topic: noMaterialFormData?.topic, subject: noMaterialFormData?.subject, library: selectedLibraryId, skill: noMaterialFormData?.skill, folder: selectedFolderId }))
//         } catch (error) {
//             console.log(error, "error in no material")
//         }
//     }

//     const resetModalState = () => {
//         setSelectedFiles([]);
//         // setGenerateStudyNotes(false);
//         setSplitOption('');
//         setNoteType('');
//         setExtractImages(false);

//         if (fileInputRef.current) {
//             fileInputRef.current.value = "";
//         }
//     };

//     useEffect(() => {
//         const storedPath = localStorage.getItem("addFrom") || "";
//         setPath(storedPath);
//     }, []);

//     useEffect(() => {
//         const fetchUploadHistory = async () => {
//             try {
//                 dispatch(GetUploadHistoryDataApi())

//             } catch (err) {
//                 console.error("Failed to fetch upload history:", err);
//             }
//         };

//         fetchUploadHistory();
//     }, []);

//     useEffect(() => {
//         const fetchNoMaterials = async () => {
//             try {
//                 await dispatch(GetNoMaterialDataApi())
//             } catch (error) {
//                 console.log(error)
//             }
//         }
//         fetchNoMaterials()
//     }, [])

//     useEffect(() => {
//         if (!uploadHistoryResponse?.data?.all) return;

//         const restoreUploads = () => {
//             const pendingUploads = useUploadStore
//                 .getState()
//                 .uploads.filter(u => u.status === "processing");

//             uploadHistoryResponse.data.all.forEach((item: any) => {

//                 const exists = pendingUploads.find(
//                     (u) => u.fileId === item.file_id
//                 );

//                 const totalChunks = Math.ceil(item.file_size / CHUNK_SIZE);

//                 const progress = item.completed
//                     ? 100
//                     : Math.round((item.uploaded_chunks / totalChunks) * 100);

//                 const status =
//                     item.upload_status === "success"
//                         ? "completed"
//                         : item.upload_status === "failed"
//                             ? "failed"
//                             : "processing";

//                 if (!exists) {
//                     addUpload({
//                         fileId: item.file_id,
//                         fileName: item.filename,
//                         sessionId: item.session_id,
//                         progress,
//                         status,
//                         fileUrl: item.file,
//                         _running: false,
//                     });
//                 } else {
//                     // Sync backend state
//                     useUploadStore.getState().updateUpload(item.file_id, {
//                         progress,
//                         status,
//                     });
//                 }
//             });
//         };

//         restoreUploads();

//         // 🔥 Let upload manager handle resume
//         startPendingUploads(dispatch);

//     }, [uploadHistoryResponse, dispatch]);

//     // useEffect(() => {
//     //     console.log("reached")
//     //     if (!uploadHistoryResponse) return;

//     //     // Populate Zustand from backend
//     //     uploadHistoryResponse.data.all.forEach((item: any) => {
//     //         const exists = uploads.find((u) => u.fileId === item.file_id);
//     //         if (!exists) {
//     //             addUpload({
//     //                 fileId: item.file_id,
//     //                 fileName: item.filename,
//     //                 sessionId: item.session_id,
//     //                 progress: item.completed
//     //                     ? 100
//     //                     : Math.round(
//     //                         (item.uploaded_chunks /
//     //                             Math.ceil(item.file_size / CHUNK_SIZE)) *
//     //                         100
//     //                     ),
//     //                 status:
//     //                     item.upload_status === "success"
//     //                         ? "completed"
//     //                         : item.upload_status === "failed"
//     //                             ? "failed"
//     //                             : "processing",
//     //                 fileUrl: item.file, // important
//     //                 _running: false,
//     //                 _file: undefined,
//     //             });
//     //         }
//     //     });

//     //     // Then resume pending uploads from backend
//     //     startPendingUploadsFromBackend(dispatch);
//     // }, [uploadHistoryResponse]);

//     useEffect(() => {
//         if (uploadYoutubeVideoResponse) {
//             toast.success(uploadYoutubeVideoResponse?.detail)
//             dispatch(uploadYoutubeVideoStateReset())
//             // Reset modal state after import
//             resetYTVideoModal()

//             // Close modal using Bootstrap
//             const modalEl = document.getElementById("addYTvideo");

//             if (modalEl) {
//                 const modalInstance = (window as any).bootstrap.Modal.getInstance(modalEl);
//                 modalInstance?.hide();
//             }

//             // 🔥 Clean leftover backdrop
//             document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//             document.body.classList.remove("modal-open");
//             document.body.style.removeProperty("padding-right");
//             router.push('/dashboard/notes')
//         }
//     }, [uploadYoutubeVideoResponse])

//     useEffect(() => {
//         if (uploadYoutubeVideoError) {
//             toast.error(uploadYoutubeVideoError?.data)
//             dispatch(uploadYoutubeVideoStateReset())
//         }
//     }, [uploadYoutubeVideoError])

//     useEffect(() => {
//         if (uploadPasteNotesResponse) {
//             toast.success(uploadPasteNotesResponse?.detail)
//             dispatch(uploadPasteNotesStateReset())
//             // Reset modal state after import
//             resetPasteNotesModal()

//             // Close modal using Bootstrap
//             const modalEl = document.getElementById("pasteNotes");

//             if (modalEl) {
//                 const modalInstance = (window as any).bootstrap.Modal.getInstance(modalEl);
//                 modalInstance?.hide();
//             }

//             // 🔥 Clean leftover backdrop
//             document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//             document.body.classList.remove("modal-open");
//             document.body.style.removeProperty("padding-right");

//             router.push('/dashboard/notes')
//         }
//     }, [uploadPasteNotesResponse])

//     useEffect(() => {
//         if (uploadPasteNotesError) {
//             toast.error(uploadPasteNotesError?.data)
//             dispatch(uploadPasteNotesStateReset())
//         }
//     }, [uploadPasteNotesError])

//     useEffect(() => {
//         if (uploadNoMaterialResponse) {
//             toast.success(uploadNoMaterialResponse?.detail)
//             dispatch(uploadNoMaterialStateReset())
//             // Reset modal state after import
//             setNoMaterialFormData({
//                 topic: "",
//                 subject: "",
//                 skill: "",
//             });

//             setNoMaterialtValidationErrors({})

//             // Close modal using Bootstrap

//             const modalEl = document.getElementById("genStudyMaterial");

//             if (modalEl) {
//                 const modalInstance = (window as any).bootstrap.Modal.getInstance(modalEl);
//                 modalInstance?.hide();
//             }

//             // 🔥 Clean leftover backdrop
//             document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
//             document.body.classList.remove("modal-open");
//             document.body.style.removeProperty("padding-right");
//             router.push('/dashboard/notes')
//         }
//     }, [uploadNoMaterialResponse])

//     useEffect(() => {
//         if (uploadNoMaterialError) {
//             toast.error(uploadNoMaterialError?.data)
//             dispatch(uploadNoMaterialStateReset())
//         }
//     }, [uploadNoMaterialError])

//     useEffect(() => {
//         if (SocialLoginResponse?.data) {
//             dispatch(socialLoginStateReset())
//             // Hide importGoogleDocs modal
//             const modalElement = document.getElementById("importGoogleDocs");

//             if (modalElement) {
//                 const modalInstance = (window as any).bootstrap.Modal.getInstance(modalElement);
//                 modalInstance?.hide();
//             }
//             const token = localStorage.getItem('google_drive_token') || ''
//             fetchGoogleDocs(token)
//         }
//     }, [SocialLoginResponse])


//     useEffect(() => {
//         if (docs.length > 0) {
//             const nextModal = document.getElementById("googleDriveSelection");

//             if (nextModal) {
//                 new (window as any).bootstrap.Modal(nextModal).show();
//             }
//         }
//     }, [docs]);

//     useEffect(() => {
//         if (SocialLoginError) {
//             dispatch(socialLoginStateReset())
//             toast.error('Something went wrong')
//         }
//     }, [SocialLoginError])

//     console.log(docs, "docs")

//     useEffect(() => {
//         const copyUrl = async () => {
//             console.log(generateCopyUrlResponse, "generateCopyUrlResponse")
//             if (!generateCopyUrlResponse?.data?.token) return;

//             try {
//                 await navigator.clipboard.writeText(
//                     `https://staging.nursifyai.com/website/upload-materials/${generateCopyUrlResponse?.data?.token}`
//                 );

//                 setIsCopied(true);

//                 setTimeout(() => {
//                     setIsCopied(false);
//                     dispatch(GenerateCopyUrlTokensStateReset());
//                 }, 2000);

//             } catch (error) {
//                 console.error("Copy failed:", error);
//             }
//         };

//         copyUrl();
//     }, [generateCopyUrlResponse]);

//     useEffect(() => {
//         if (generateCopyUrlError) {
//             dispatch(GenerateCopyUrlTokensStateReset())
//             toast.error(generateCopyUrlError?.data || 'Something went wrong')
//         }
//     }, [generateCopyUrlError])

//     // useEffect(() => {
//     //     const id = localStorage.getItem('selectedStudyLibraryId') || ''
//     //     setLibraryId(id)
//     // }, [])

//     useEffect(() => {
//         const modalEl = document.getElementById("uploadedFile");

//         if (!modalEl) return;

//         const handler = () => {
//             resetModalState();
//         };

//         modalEl.addEventListener("hidden.bs.modal", handler);

//         return () => {
//             modalEl.removeEventListener("hidden.bs.modal", handler);
//         };
//     }, []);
//     return (
//         <section className="main-section spacer-t-10 spacer-b">
//             <div className="container">
//                 <div className="row gy-4">
//                     <div className="col-xl-12">
//                         <div className="common_main_heading_wrapper">
//                             <div className="vstack">
//                                 <nav className="breadcrumb_nav">
//                                     <ul className="breadcrumb mb-0">
//                                         <li className="breadcrumb-item"><Link href="/dashboard/notes">Notes</Link></li>
//                                         <li className="breadcrumb-item text-capitalize">Add Materials</li>
//                                     </ul>
//                                 </nav>
//                                 <div className="hstack justify-content-between gap-2">
//                                     <h1>Add Materials</h1>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="common_card_wrapper">
//                             <div className="row g-2 g-sm-4">
//                                 <div className="col-lg-7">
//                                     <div className="common-outer-card position-relative">
//                                         <div className="form_field">
//                                             <div className="main_upload_file" onDragOver={handleDragOver}
//                                                 onDragLeave={handleDragLeave}
//                                                 onDrop={handleDrop}>
//                                                 <input type="file" className="d-none" id="dragDropFile" accept=".pdf,.mp4,.mp3,.m4a,.mov,.docx,.pptx,.txt,.ppt,.doc" onChange={handleFileChange} />
//                                                 <label htmlFor="dragDropFile">
//                                                     <div className="vstack align-items-center gap-1">
//                                                         <div className="vstack align-items-center gap-1">
//                                                             <span><img src="/assets/images/upload-icon-with-bg.png" /></span>
//                                                             <span className="heading-clr fs-5 fw-medium">Upload any files from class</span>
//                                                             <span className="text-clr"><span className="text-primary">Click to upload</span> or drag and drop files</span>
//                                                         </div>
//                                                         <div className="upload_type_btns_blk hstack justify-content-center flex-wrap">
//                                                             <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#uploadedFile" onClick={() => setModalAccept(".ppt,.pptx")}>Powerpoints</button>
//                                                             <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#uploadedFile" onClick={() => setModalAccept(".pdf,.doc,.docx,.txt")}>PDF Document</button>
//                                                             <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#uploadedFile" onClick={() => setModalAccept(".mp3,.m4a,.wav,.aac")}>Audio Files</button>
//                                                             <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#uploadedFile" onClick={() => setModalAccept(".mp4,.mov,.avi,.mkv")}>Video Files</button>
//                                                             {/* <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#importSet">Import Quizlet</button> */}
//                                                             <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#addYTvideo">Youtube Video</button>
//                                                         </div>
//                                                         <div>
//                                                             <button className="view_more_btn primary-text-tsp-btn hstack gap-1 text-primary" type="button" data-bs-toggle="collapse" data-bs-target="#viewMoreUploadOpt" aria-expanded="false" aria-controls="viewMoreUploadOpt">View more uploads <i className="hgi hgi-stroke hgi-arrow-down-02 fs-5" /></button>
//                                                         </div>
//                                                         <div className="collapse" id="viewMoreUploadOpt">
//                                                             <div className="upload_type_btns_blk hstack justify-content-center flex-wrap">
//                                                                 {/* <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#blankNotesUpload">Create Blank Notes</button> */}
//                                                                 <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#genStudyMaterial" disabled={getNoMaterialDataLoading || !!getNoMaterialDataError} onClick={
//                                                                     () => {
//                                                                         if (getNoMaterialDataError?.data) {

//                                                                             toast.error(getNoMaterialDataError?.data)
//                                                                         }
//                                                                     }
//                                                                 }>No Material</button>
//                                                                 <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#importGoogleDocs">Google Docs</button>
//                                                                 {/* <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#UploadHandwritten">Handwritten Notes</button> */}
//                                                                 <button className="upld-inner-btn" data-bs-toggle="modal" data-bs-target="#pasteNotes">Paste Notes</button>
//                                                             </div>

//                                                         </div>
//                                                     </div>
//                                                 </label>
//                                             </div>
//                                         </div>

//                                         <div className="material_card_wrapper">
//                                             <div className="common_lgt_primary_card material_card flex-row mw-100 p-3">
//                                                 <span className="common_icon_box bg-white">
//                                                     <i className="hgi hgi-stroke hgi-user-group-03 text-primary fs-4" />
//                                                 </span>
//                                                 <div>
//                                                     <h3 className="fs-6 fw-medium heading-clr mb-0">Ask your friends to help upload Materials</h3>
//                                                     <p className="fs-14 text-clr mb-0">Share this link with your classmates to collaborate on building study materials</p>
//                                                 </div>
//                                                 <div className="hstack justify-content-end gap-3 ms-auto">
//                                                     <button className="primary-btn px-md-4" onClick={handleCopyUrl}
//                                                     ><i className="hgi hgi-stroke hgi-link-04 fs-5" />{isCopied ? "Copied!" : "Copy Link"}</button>
//                                                     {/* {isCopied && (
//                                                         <div className="copy-tooltip">
//                                                             Copied!
//                                                         </div>
//                                                     )} */}
//                                                 </div>
//                                             </div>
//                                             <div className="common_lgt_primary_card material_card flex-row mw-100 p-3">
//                                                 <span className="common_icon_box bg-white">
//                                                     <i className="hgi hgi-stroke hgi-mic-01 text-primary fs-4" />
//                                                 </span>
//                                                 <div>
//                                                     <h3 className="fs-6 fw-medium heading-clr mb-0">Are you in class? Start a live lecture</h3>
//                                                     <p className="fs-14 text-clr mb-0">Record your lecture in real-time and get AI-powered notes, summaries, and study materials </p>
//                                                 </div>
//                                                 <div className="hstack justify-content-end gap-3 ms-auto">
//                                                     <button className="primary-btn px-md-4" onClick={() => router.push('/dashboard/live-lecture')}><i className="hgi hgi-stroke hgi-mic-01 fs-5" /> Start Recording</button>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="col-lg-4">
//                                     <div className="common-outer-card position-relative">
//                                         <div className="common_heading_flex">
//                                             <div className="w-100">
//                                                 <h2 className="fs-5 heading-clr fw-semibold mb-2">We will turn it into Digestible Study Materials</h2>
//                                             </div>
//                                         </div>
//                                         <div className="material_card_wrapper">
//                                             <div className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3">
//                                                 <span className="common_icon_box bg-white">
//                                                     <i className="hgi hgi-stroke hgi-user-group-03 text-primary fs-4" />
//                                                 </span>
//                                                 <div onClick={() => router.push('/dashboard/notes')} style={{ cursor: 'pointer' }}>
//                                                     <h3 className="fs-6 fw-medium heading-clr mb-0">Study Material</h3>
//                                                     <p className="fs-14 text-clr mb-0">Flashcards, Quizzes, games and more.</p>
//                                                 </div>
//                                             </div>
//                                             <div className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3">
//                                                 <span className="common_icon_box bg-white">
//                                                     <i className="hgi hgi-stroke hgi-user-group-03 text-primary fs-4" />
//                                                 </span>
//                                                 <div>
//                                                     <h3 className="fs-6 fw-medium heading-clr mb-0">Plans &amp; Progress Tracking</h3>
//                                                     <p className="fs-14 text-clr mb-0">A Study Plan based off your exact class</p>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </div>
//                                     <div className="common-outer-card position-relative">
//                                         <div className="common_lgt_primary_card bg-transparent bg-backdrop-none border-0 material_card flex-row mw-100 p-0">
//                                             <span className="common_icon_box primary-lgt-bg">
//                                                 <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
//                                             </span>
//                                             <div>
//                                                 <h3 className="fs-6 fw-medium heading-clr mb-0">Recent Uploads</h3>
//                                                 <p className="fs-14 text-clr mb-0">
//                                                     {processingCount} processing, {doneCount} completed
//                                                 </p>

//                                             </div>
//                                             <div className="hstack justify-content-end gap-3 ms-auto">
//                                                 <div
//                                                     className="white-outline-btn primary-lgt-bg text-primary px-md-2"
//                                                     style={{ width: 52, height: 52 }}
//                                                 >
//                                                     {processingCount}
//                                                 </div>

//                                             </div>
//                                         </div>
//                                         <div className="outline_tab_card mt-3">
//                                             <nav>
//                                                 <div className="nav nav-tabs border-0" id="nav-tab" role="tablist">
//                                                     <button className={`nav-link text-clr fw-medium px-0 ${activeTab === 'all' ? 'active' : ''}`} onClick={() => handleTabChange('all')} id="nav-1-tab" data-bs-toggle="tab" data-bs-target="#nav-1" type="button" role="tab" aria-controls="nav-1" aria-selected="true">All</button>
//                                                     <button className={`nav-link text-clr fw-medium px-0 ${activeTab === 'processing' ? 'active' : ''}`} onClick={() => handleTabChange('processing')} id="nav-2-tab" data-bs-toggle="tab" data-bs-target="#nav-2" type="button" role="tab" aria-controls="nav-2" aria-selected="false">Processing</button>
//                                                     <button className={`nav-link text-clr fw-medium px-0 ${activeTab === 'done' ? 'active' : ''}`} onClick={() => handleTabChange('done')} id="nav-3-tab" data-bs-toggle="tab" data-bs-target="#nav-3" type="button" role="tab" aria-controls="nav-3" aria-selected="false">Done</button>
//                                                     <button className={`nav-link text-clr fw-medium px-0 ${activeTab === 'failed' ? 'active' : ''}`} onClick={() => handleTabChange('failed')} id="nav-4-tab" data-bs-toggle="tab" data-bs-target="#nav-4" type="button" role="tab" aria-controls="nav-4" aria-selected="false">Failed</button>
//                                                 </div>
//                                             </nav>
//                                         </div>
//                                         {
//                                             uploadHistoryLoading ?
//                                                 <div className="d-flex justify-content-center">
//                                                     <PulseLoader color="#ff7427" size={15} />
//                                                 </div>
//                                                 : uploadHistoryError ?
//                                                     <div className="d-flex justify-content-center"><p className="text-danger">Something went wrong</p></div> :
//                                                     <div className="tab_blk">
//                                                         <div className="tab-content" id="nav-tabContent">

//                                                             <div className={`tab-pane fade ${activeTab === 'all' ? 'show active' : ''}`} id="nav-1">
//                                                                 <div className="material_card_wrapper">
//                                                                     {getTabData("all").length === 0 ? (
//                                                                         <EmptyState text="No materials uploaded yet" />
//                                                                     ) : (
//                                                                         getTabData("all").map((item, index) => (
//                                                                             <MaterialCard key={index} item={item} />
//                                                                         ))
//                                                                     )}
//                                                                 </div>
//                                                             </div>

//                                                             <div className={`tab-pane fade ${activeTab === 'processing' ? 'show active' : ''}`} id="nav-2">
//                                                                 <div className="material_card_wrapper">
//                                                                     {getTabData("processing").length === 0 ? (
//                                                                         <EmptyState text="No materials are processing" />
//                                                                     ) : (
//                                                                         getTabData("processing").map((item, index) => (
//                                                                             <MaterialCard key={index} item={item} />
//                                                                         ))
//                                                                     )}
//                                                                 </div>
//                                                             </div>

//                                                             <div className={`tab-pane fade ${activeTab === 'done' ? 'show active' : ''}`} id="nav-3">
//                                                                 <div className="material_card_wrapper">
//                                                                     {getTabData("completed").length === 0 ? (
//                                                                         <EmptyState text="No completed materials yet" />
//                                                                     ) : (
//                                                                         getTabData("completed").map((item, index) => (
//                                                                             <MaterialCard key={index} item={item} />
//                                                                         ))
//                                                                     )}
//                                                                 </div>
//                                                             </div>

//                                                             <div className={`tab-pane fade ${activeTab === 'failed' ? 'show active' : ''}`} id="nav-4">
//                                                                 <div className="material_card_wrapper">
//                                                                     {getTabData("failed").length === 0 ? (
//                                                                         <EmptyState text="No failed uploads" />
//                                                                     ) : (
//                                                                         getTabData("failed").map((item, index) => (
//                                                                             <MaterialCard key={index} item={item} />
//                                                                         ))
//                                                                     )}
//                                                                 </div>
//                                                             </div>
//                                                         </div>
//                                                     </div>
//                                         }

//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/*upload file modal */}
//             <div className="modal fade" id="uploadedFile" tabIndex={-1} aria-labelledby="uploadedFileLabel" aria-hidden="true" data-bs-backdrop="static">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg p-4">
//                         <button type="button" className="close_modal" aria-label="Close" onClick={handleModalClose}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header p-0 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="uploadedFileLabel">Uploaded File</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Add PDFs, documents, images and more</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-0">
//                             <div className="modal_content_wrapper">
//                                 <div className="my-4">
//                                     <div className="hstack justify-content-between gap-2">
//                                         <h3 className="fs-6 heading-clr fw-semibold mb-0">Selected Files ({selectedFiles.length})</h3>
//                                         <div>
//                                             <input
//                                                 type="file"
//                                                 className="d-none"
//                                                 id="addFile"
//                                                 multiple
//                                                 accept={modalAccept}
//                                                 onChange={handleFileChange}
//                                                 ref={fileInputRef}
//                                             />
//                                             <label htmlFor="addFile" className="primary-btn for_btn_icon"><i className="hgi hgi-stroke hgi-plus-sign fs-5" /> {selectedFiles.length === 0 ? "Add Files" : "Add more Files"}</label>
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="selected_file_item my-4">
//                                     {selectedFiles.map((file, index) => (
//                                         <div key={index} className="common-inner-card w-100 hstack gap-2 p-3">
//                                             <span className="common_icon_box primary-lgt-bg rounded-50">
//                                                 <i className="hgi hgi-stroke hgi-book-02 text-primary fs-4" />
//                                             </span>
//                                             <div>
//                                                 <h3 className="fs-6 heading-clr fw-semibold mb-0">{file.name}</h3>
//                                                 <p className="fs-14 text-clr fw-medium mb-0">
//                                                     {(file.size / 1024).toFixed(2)} KB
//                                                 </p>
//                                             </div>
//                                             <div className="ms-auto">
//                                                 <button
//                                                     className="delete_danger_btn bg-transparent text-primary"
//                                                     onClick={() => {
//                                                         const updatedFiles = [...selectedFiles];
//                                                         updatedFiles.splice(index, 1);
//                                                         setSelectedFiles(updatedFiles);
//                                                     }}
//                                                 >
//                                                     <i className="hgi hgi-stroke hgi-delete-03" />
//                                                 </button>
//                                             </div>
//                                         </div>
//                                     ))}
//                                 </div>
//                                 <div className="mt-4">
//                                     <div className="hstack justify-content-between gap-2">
//                                         <div>
//                                             <h3 className="fs-6 fw-medium heading-clr mb-1">Generate Study Notes</h3>
//                                             <p className="text-clr fs-14 mb-0">Transfer your document into digestible study material</p>
//                                         </div>
//                                         <div className="common_toggle_box">
//                                             <input
//                                                 type="checkbox"
//                                                 className="d-none"
//                                                 id="generateStudyNotes"
//                                                 checked={generateStudyNotes}
//                                                 onChange={(e) => {
//                                                     if (!e.target.checked) {
//                                                         toast.error("Generating study notes is mandatory");
//                                                         return; // prevent disabling
//                                                     }
//                                                     setGenerateStudyNotes(true);
//                                                 }}
//                                             />
//                                             <label htmlFor="generateStudyNotes" />
//                                         </div>
//                                     </div>
//                                     <div className="hstack justify-content-between gap-2 mt-3">
//                                         <div>
//                                             <h3 className="fs-6 fw-medium heading-clr mb-1">Extract images from document</h3>
//                                             <p className="text-clr fs-14 mb-0">Pull images from your documents to use in notes and </p>
//                                         </div>
//                                         <div className="common_toggle_box">
//                                             <input type="checkbox" className="d-none" id="extractImages" checked={extractImages}
//                                                 onChange={(e) => setExtractImages(e.target.checked)} />
//                                             <label htmlFor="extractImages" />
//                                         </div>
//                                     </div>
//                                 </div>
//                                 {
//                                     generateStudyNotes === true
//                                     &&
//                                     <>
//                                         <div className="mt-4">
//                                             <div className="hstack justify-content-between gap-2">
//                                                 <h3 className="fs-14 text-clr fw-medium mb-0">What type of notes would you like to generate?</h3>
//                                             </div>
//                                             <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
//                                                 <div className="study_act_card">
//                                                     <input type="radio" className="d-none" name="whatGenerate" id="sacheck_1" value="summarized" checked={noteType === "summarized"}
//                                                         onChange={(e) => setNoteType(e.target.value)} />
//                                                     <label htmlFor="sacheck_1">
//                                                         <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                         <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
//                                                             <span className="common_icon_box primary-lgt-bg">
//                                                                 <i className="hgi hgi-stroke hgi-audio-wave-01 text-primary fs-4" />
//                                                             </span>
//                                                             <h3 className="fs-6 fw-medium heading-clr mb-0">Summarized Notes</h3>
//                                                         </div>
//                                                     </label>
//                                                 </div>
//                                                 <div className="study_act_card">
//                                                     <input type="radio" className="d-none" name="whatGenerate" id="sacheck_2" value="in-depth" checked={noteType === "in-depth"}
//                                                         onChange={(e) => setNoteType(e.target.value)} />
//                                                     <label htmlFor="sacheck_2">
//                                                         <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                         <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
//                                                             <span className="common_icon_box primary-lgt-bg">
//                                                                 <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
//                                                             </span>
//                                                             <h3 className="fs-6 fw-medium heading-clr mb-0">In-Depth Notes</h3>
//                                                         </div>
//                                                     </label>
//                                                 </div>
//                                                 <div className="study_act_card">
//                                                     <input type="radio" className="d-none" name="whatGenerate" id="sacheck_3" value="comprehensive" checked={noteType === "comprehensive"}
//                                                         onChange={(e) => setNoteType(e.target.value)} />
//                                                     <label htmlFor="sacheck_3">
//                                                         <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                         <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
//                                                             <span className="common_icon_box primary-lgt-bg">
//                                                                 <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
//                                                             </span>
//                                                             <h3 className="fs-6 fw-medium heading-clr mb-0">Comprehensive Notes</h3>
//                                                         </div>
//                                                     </label>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                         <div className="mt-4">
//                                             <div className="hstack justify-content-between gap-2">
//                                                 <h3 className="fs-14 text-clr fw-medium mb-0">Advanced</h3>
//                                             </div>
//                                             <div className="common-outer-card mt-10">
//                                                 <div className="common_heading_flex">
//                                                     <div>
//                                                         <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-1">Chapter Splitting</h2>
//                                                         <p className="text-clr fs-14 mb-0">Choose how you want the material to be split into different materials based on chapters</p>
//                                                     </div>
//                                                 </div>
//                                                 <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
//                                                     <div className="study_act_card" style={{ width: 185 }}>
//                                                         <input type="radio" className="d-none" name="splitOption" id="splitopt_check_1" value="auto" checked={splitOption === "auto"}
//                                                             onChange={(e) => setSplitOption(e.target.value)} />
//                                                         <label htmlFor="splitopt_check_1">
//                                                             <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                             <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
//                                                                 <h3 className="fs-6 fw-medium heading-clr mb-0">Auto</h3>
//                                                                 <p className="text-clr fs-14 fw-medium mb-0">Automatic</p>
//                                                             </div>
//                                                         </label>
//                                                     </div>
//                                                     <div className="study_act_card" style={{ width: 185 }}>
//                                                         <input type="radio" className="d-none" name="splitOption" id="splitopt_check_2" value="on"
//                                                             checked={splitOption === "on"}
//                                                             onChange={(e) => setSplitOption(e.target.value)} />
//                                                         <label htmlFor="splitopt_check_2">
//                                                             <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                             <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
//                                                                 <h3 className="fs-6 fw-medium heading-clr mb-0">On</h3>
//                                                                 <p className="text-clr fs-14 fw-medium mb-0">Always Split</p>
//                                                             </div>
//                                                         </label>
//                                                     </div>
//                                                     <div className="study_act_card" style={{ width: 185 }}>
//                                                         <input type="radio" className="d-none" name="splitOption" id="splitopt_check_3" value="off"
//                                                             checked={splitOption === "off"}
//                                                             onChange={(e) => setSplitOption(e.target.value)} />
//                                                         <label htmlFor="splitopt_check_3">
//                                                             <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                             <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
//                                                                 <h3 className="fs-6 fw-medium heading-clr mb-0">Off</h3>
//                                                                 <p className="text-clr fs-14 fw-medium mb-0">Never Split</p>
//                                                             </div>
//                                                         </label>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </>}

//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
//                             <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={handleModalClose}>Cancel</button>
//                             <button type="button" className="primary-btn m-0 px-md-4" onClick={handleUpload}>{createSessionLoading ? <PulseLoader color="#ffffff" size={15} /> : `Upload ${selectedFiles.length} ${selectedFiles.length === 1 ? "File" : "Files"}`}</button>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Import Set file Modal */}
//             <div className="modal fade" id="importSet" tabIndex={-1} aria-labelledby="importSetLabel" aria-hidden="true">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg p-4">
//                         <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header p-0 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="importSetLabel">Import From Quizlet</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Import Flashcards and study sets from quizlet</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-0">
//                             <div className="modal_content_wrapper">
//                                 <div className="form_field">
//                                     <label htmlFor="name">Quizlet Set URL</label>
//                                     <div className="input_field">
//                                         <input type="url" className="form-control" name="Quizlet Set URL" placeholder="https/:dffsgfsdjfgsdfhsgdffffffffffdhffffffjjj" />
//                                     </div>
//                                     <span className="text-clr fs-14 d-block mt-2">Paste a Quizlet study set URL to import its flashcards. We’ll convert them into Nursify study materials.</span>
//                                     <span className="error d-none">This is required field</span>
//                                 </div>
//                                 <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3">
//                                     <span className="common_icon_box bg-white text-primary">
//                                         <img src="/assets/images/info-primary.svg" alt="info" />
//                                     </span>
//                                     <div className="calc_div">
//                                         <h3 className="fs-6 fw-medium heading-clr mb-0"><strong>Note</strong>: Only publicly shared content is supported. Copy the Quizlet URL using the Share button or from the set’s browser address bar. Links from private sets or game/study modes (like Flashcards, Learn, or Test) are not supported.</h3>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
//                             <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
//                             <button type="button" className="primary-btn m-0 px-md-4">Import Set</button>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//             {/* Add YouTube Video file Modal */}
//             <div className="modal fade" id="addYTvideo" tabIndex={-1} aria-labelledby="addYTvideoLabel" aria-hidden="true" data-bs-backdrop="static">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg p-4">
//                         <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={resetYTVideoModal}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header p-0 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="addYTvideoLabel">Add YouTube Video</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Import educational content from Youtube</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-0">
//                             <div className="modal_content_wrapper">
//                                 <div className="form_field">
//                                     <label htmlFor="name">YouTube Video URL</label>
//                                     <div className="input_field">
//                                         <input type="url" className="form-control" name="YouTube Video URL" placeholder="https/:dffsgfsdjfgsdfhsgdffffffffffdhffffffjjj" value={youtubeURL}                        // bind state
//                                             onChange={(e) => {
//                                                 setYoutubeURL(e.target.value);        // update state
//                                                 if (e.target.value.trim() !== "") {
//                                                     setYoutubeURLError(false);       // clear error if something is typed
//                                                 }
//                                             }} />
//                                     </div>
//                                     <span className="text-clr fs-14 d-block mt-2">Paste your YouTube video link to import its content. We ‘ll extract the transcript and create study materials.</span>
//                                     <span className={`error ${youtubeURLError ? "d-block" : "d-none"}`}>
//                                         This is required field
//                                     </span>
//                                 </div>
//                                 <div className="mt-4">
//                                     <div className="hstack justify-content-between gap-2">
//                                         <div>
//                                             <h3 className="fs-6 fw-medium heading-clr mb-1">Generate Study Notes</h3>
//                                             <p className="text-clr fs-14 mb-0">Transfer your document into digestible study material</p>
//                                         </div>
//                                         <div className="common_toggle_box">
//                                             <input
//                                                 type="checkbox"
//                                                 className="d-none"
//                                                 id="genYTStudyNotes"
//                                                 checked={generateYTStudyNotes}
//                                                 onChange={(e) => setGenerateYTStudyNotes(e.target.checked)}
//                                             />
//                                             <label htmlFor="genYTStudyNotes" />
//                                         </div>
//                                     </div>
//                                 </div>
//                                 {
//                                     generateYTStudyNotes === true
//                                     &&
//                                     <>
//                                         <div className="mt-4">
//                                             <div className="hstack justify-content-between gap-2">
//                                                 <h3 className="fs-14 text-clr fw-medium mb-0">What type of notes would you like to generate?</h3>
//                                             </div>
//                                             <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
//                                                 <div className="study_act_card">
//                                                     <input type="radio" className="d-none" name="whatGenerate" id="sacheck_1" value="summarized" checked={noteType === "summarized"}
//                                                         onChange={(e) => setNoteType(e.target.value)} />
//                                                     <label htmlFor="sacheck_1">
//                                                         <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                         <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
//                                                             <span className="common_icon_box primary-lgt-bg">
//                                                                 <i className="hgi hgi-stroke hgi-audio-wave-01 text-primary fs-4" />
//                                                             </span>
//                                                             <h3 className="fs-6 fw-medium heading-clr mb-0">Summarized Notes</h3>
//                                                         </div>
//                                                     </label>
//                                                 </div>
//                                                 <div className="study_act_card">
//                                                     <input type="radio" className="d-none" name="whatGenerate" id="sacheck_2" value="in-depth" checked={noteType === "in-depth"}
//                                                         onChange={(e) => setNoteType(e.target.value)} />
//                                                     <label htmlFor="sacheck_2">
//                                                         <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                         <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
//                                                             <span className="common_icon_box primary-lgt-bg">
//                                                                 <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
//                                                             </span>
//                                                             <h3 className="fs-6 fw-medium heading-clr mb-0">In-Depth Notes</h3>
//                                                         </div>
//                                                     </label>
//                                                 </div>
//                                                 <div className="study_act_card">
//                                                     <input type="radio" className="d-none" name="whatGenerate" id="sacheck_3" value="comprehensive" checked={noteType === "comprehensive"}
//                                                         onChange={(e) => setNoteType(e.target.value)} />
//                                                     <label htmlFor="sacheck_3">
//                                                         <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                         <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
//                                                             <span className="common_icon_box primary-lgt-bg">
//                                                                 <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
//                                                             </span>
//                                                             <h3 className="fs-6 fw-medium heading-clr mb-0">Comprehensive Notes</h3>
//                                                         </div>
//                                                     </label>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                         {/* <div className="mt-4">
//                                             <div className="hstack justify-content-between gap-2">
//                                                 <h3 className="fs-14 text-clr fw-medium mb-0">Advanced</h3>
//                                             </div>
//                                             <div className="common-outer-card mt-10">
//                                                 <div className="common_heading_flex">
//                                                     <div>
//                                                         <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-1">Chapter Splitting</h2>
//                                                         <p className="text-clr fs-14 mb-0">Choose how you want the material to be split into different materials based on chapters</p>
//                                                     </div>
//                                                 </div>
//                                                 <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
//                                                     <div className="study_act_card" style={{ width: 185 }}>
//                                                         <input type="radio" className="d-none" name="splitOption" id="splitopt_check_1" value="auto" checked={splitOption === "auto"}
//                                                             onChange={(e) => setSplitOption(e.target.value)} />
//                                                         <label htmlFor="splitopt_check_1">
//                                                             <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                             <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
//                                                                 <h3 className="fs-6 fw-medium heading-clr mb-0">Auto</h3>
//                                                                 <p className="text-clr fs-14 fw-medium mb-0">Automatic</p>
//                                                             </div>
//                                                         </label>
//                                                     </div>
//                                                     <div className="study_act_card" style={{ width: 185 }}>
//                                                         <input type="radio" className="d-none" name="splitOption" id="splitopt_check_2" value="on"
//                                                             checked={splitOption === "on"}
//                                                             onChange={(e) => setSplitOption(e.target.value)} />
//                                                         <label htmlFor="splitopt_check_2">
//                                                             <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                             <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
//                                                                 <h3 className="fs-6 fw-medium heading-clr mb-0">On</h3>
//                                                                 <p className="text-clr fs-14 fw-medium mb-0">Always Split</p>
//                                                             </div>
//                                                         </label>
//                                                     </div>
//                                                     <div className="study_act_card" style={{ width: 185 }}>
//                                                         <input type="radio" className="d-none" name="splitOption" id="splitopt_check_3" value="off"
//                                                             checked={splitOption === "off"}
//                                                             onChange={(e) => setSplitOption(e.target.value)} />
//                                                         <label htmlFor="splitopt_check_3">
//                                                             <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
//                                                             <div className="common_lgt_primary_card h-100 vstack justify-content-center align-items-center gap-1 px-2 py-3">
//                                                                 <h3 className="fs-6 fw-medium heading-clr mb-0">Off</h3>
//                                                                 <p className="text-clr fs-14 fw-medium mb-0">Never Split</p>
//                                                             </div>
//                                                         </label>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </div> */}
//                                     </>}
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
//                             <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={resetYTVideoModal}>Cancel</button>
//                             <button type="button" className="primary-btn m-0 px-md-4" onClick={handleImportVideo}>{uploadYoutubeVideoLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Import Video'}</button>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//             {/* Paste Your Notes file Modal */}
//             <div className="modal fade" id="pasteNotes" tabIndex={-1} aria-labelledby="pasteNotesLabel" aria-hidden="true" data-bs-backdrop="static">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg p-4">
//                         <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={resetPasteNotesModal}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header p-0 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="pasteNotesLabel">Paste Your Notes</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Copy and paste your study notes to create materials</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-0">
//                             <div className="modal_content_wrapper">
//                                 <div className="form_field">
//                                     <label htmlFor="name">Your Notes</label>
//                                     <div className="input_field">
//                                         <textarea className="form-control" rows={10} placeholder="Paste your  study notes’ lecture notes, or any educational content here..." value={pastedNotes}                  // bind state
//                                             onChange={(e) => {
//                                                 setPastedNotes(e.target.value);  // update state
//                                                 if (e.target.value.trim() !== "") {
//                                                     setPastedNotesError(false);  // clear error if something is typed
//                                                 }
//                                             }} />
//                                     </div>
//                                     <span className="text-clr fs-14 d-block mt-2">Paste your notes here. We’ll organize them into clear and structured study materials like flashcards, quizzes, and summaries.</span>
//                                     <span className={`error ${pastedNotesError ? "d-block" : "d-none"}`}>
//                                         This is required field
//                                     </span>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
//                             <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={resetPasteNotesModal}>Cancel</button>
//                             <button type="button" className="primary-btn m-0 px-md-4" onClick={handleCreateNotesMaterial}>{uploadPasteNotesLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create Material'}</button>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* common Upload file Modal */}
//             <div className="modal fade" id="commonUpload" tabIndex={-1} aria-labelledby="commonUploadLabel" aria-hidden="true">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg">
//                         <button type="button" className="close_modal" aria-label="Close" onClick={() => {
//                             const modalEl = document.getElementById("commonUpload");

//                             if (modalEl) {
//                                 const modalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
//                                 modalInstance.hide();
//                             }

//                             // 🔥 FORCE CLEANUP (important)
//                             setTimeout(() => {
//                                 document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
//                                 document.body.classList.remove("modal-open");
//                                 document.body.style.removeProperty("padding-right");
//                                 document.body.style.removeProperty("overflow");
//                             }, 300); // wait for animation
//                         }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header pt-4 px-4 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="commonUploadLabel">Uploaded File</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Add PDFs, documents, images and more</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-sm-4 mb-4">
//                             <div className="modal_content_wrapper">
//                                 <div className="vstack align-items-center gap-1">
//                                     <span className="tiger-img mb-2">
//                                         <img src="/assets/images/cute-tiger-1.png" alt="Docs" />
//                                     </span>
//                                     <h2 className="fs-5 fw-semibold heading-clr mb-0">Preparing your materials</h2>
//                                     <p className="text-clr fw-medium text-center mb-0">We’re analyzing your content and creating smart study materials.</p>
//                                 </div>
//                                 <div className="hstack flex-wrap gap-4 mt-4">
//                                     <div className="common-inner-card vstack align-items-center gap-1 spacer">
//                                         <span className="common_icon_box primary-lgt-bg mb-1">
//                                             <img src="/assets/images/upload-icon-with-bg.png" alt="Upload" />
//                                         </span>
//                                         <h2 className="fs-6 fw-medium heading-clr mb-0">Upload</h2>
//                                         <p className="fs-14 fw-medium text-clr text-center mb-0">
//                                             {processingCount > 0
//                                                 ? "In-Progress"
//                                                 : doneCount === totalCount && totalCount > 0
//                                                     ? "Completed"
//                                                     : "Pending..."}
//                                         </p>

//                                     </div>
//                                     <div className="common-inner-card vstack align-items-center gap-1 spacer">
//                                         <span className="common_icon_box primary-lgt-bg mb-1">
//                                             <i className="hgi hgi-stroke hgi-book-02 fs-5 text-primary" />
//                                         </span>
//                                         <h2 className="fs-6 fw-medium heading-clr mb-0">Processing</h2>
//                                         <p className="fs-14 fw-medium text-clr text-center mb-0">
//                                             {doneCount > 0
//                                                 ? "In-Progress"
//                                                 : "Pending..."}
//                                         </p>

//                                     </div>
//                                 </div>
//                                 <div className="mt-4">
//                                     <div className="hstack justify-content-between flex-wrap gap-2 mb-1">
//                                         <h3 className="fs-14 fw-medium heading-clr mb-0">Uploading</h3>
//                                         <span className="percentage_counter position-static heading-clr"> {uploadingProgress}%</span>
//                                     </div>
//                                     <div className="ai_progress_blk w-100 hstack gap-2">
//                                         <div className="ai_progress w-100 position-relative">
//                                             <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 10 }}>
//                                                 <div className="progress-bar" style={{ width: `${uploadingProgress}%` }} />
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="mt-4">
//                                     <div className="hstack justify-content-between flex-wrap gap-2 mb-1">
//                                         <h3 className="fs-14 fw-medium heading-clr mb-0">Processing Process</h3>
//                                         <span className="percentage_counter position-static heading-clr">{processingProgress}%</span>
//                                     </div>
//                                     <div className="ai_progress_blk w-100 hstack gap-2">
//                                         <div className="ai_progress w-100 position-relative">
//                                             <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100} style={{ height: 10 }}>
//                                                 <div className="progress-bar" style={{ width: `${processingProgress}%` }} />
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-1 border-top-1 border-white m-0 primary-lgt-bg rounded-4 rounded-top-0 p-4">
//                             <p className="fs-14 text-clr my-0">We’re processing your materials with AI to create the best study experience.</p>
//                             <p className="fs-14 text-clr my-0">This includes generating notes, flashcards, practice tests, and more.</p>
//                             <p className="fs-14 text-clr my-0">You’ll be notified automatically when ready.</p>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Import from Google Docs file Modal */}
//             <div className="modal fade" id="importGoogleDocs" tabIndex={-1} aria-labelledby="importGoogleDocsLabel" aria-hidden="true">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg p-4">
//                         <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header p-0 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="importGoogleDocsLabel">Import from Google Docs</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Select document from your Google Drive to import</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-0">
//                             <div className="modal_content_wrapper">
//                                 <div className="import_g_docs_blk vstack align-items-center gap-2">
//                                     <span className="common_icon_box primary-lgt-bg">
//                                         <img src="/assets/images/google-docs-icon.svg" alt="Docs" />
//                                     </span>
//                                     <h2 className="fs-5 fw-medium heading-clr mb-0">Import Your Google Docs</h2>
//                                     <p className="text-clr fw-medium text-center mb-0">Connect your Google account to import documents directly from Google Drive. Your documents will be converted to PDF format automatically.</p>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
//                             <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
//                             <button type="button" className="primary-btn m-0 px-md-4" onClick={() => handleGoogleAuth()}>{SocialLoginLoading ? <PulseLoader color="#fffffff" size={15} /> : 'Connect Google Drive'}</button>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Generate Study Material from Topic file Modal */}
//             <div className="modal fade" id="genStudyMaterial" tabIndex={-1} aria-labelledby="genStudyMaterialLabel" aria-hidden="true" data-bs-backdrop="static">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg p-4">
//                         <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={() => {
//                             setNoMaterialFormData({
//                                 topic: "",
//                                 subject: "",
//                                 skill: "",
//                             });

//                             setNoMaterialtValidationErrors({})
//                         }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header p-0 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="genStudyMaterialLabel">Generate Study Material from Topic</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Spark will create comprehensive study materials for any topic</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-0">
//                             <div className="modal_content_wrapper">
//                                 <div className="form_field">
//                                     <label htmlFor="name">1.What topic would you like to learn about?</label>
//                                     <div className="input_field">
//                                         <input type="text" className="form-control" name="Topics" placeholder="Enter any topic you want to study.." value={noMaterialFormData.topic}
//                                             onChange={(e) => {
//                                                 const value = e.target.value;

//                                                 // Prevent first character from being space
//                                                 if (value.length === 1 && value === " ") return;

//                                                 // Update state correctly
//                                                 setNoMaterialFormData((prev) => ({
//                                                     ...prev,
//                                                     topic: value,
//                                                 }));

//                                                 // Clear validation error for topic
//                                                 if (noMaterialValidationErrors.topic) {
//                                                     setNoMaterialtValidationErrors((prev) => ({
//                                                         ...prev,
//                                                         topic: undefined,
//                                                     }));
//                                                 }
//                                             }} />
//                                     </div>
//                                     <div className="mt-10">
//                                         <div className="wtline_check_list hstack">

//                                             {getNoMaterialDataResponse?.topics && getNoMaterialDataResponse?.topics?.length > 0 && getNoMaterialDataResponse?.topics.map((item, index) => (
//                                                 <div key={index} className="wtline_check">
//                                                     <input
//                                                         type="radio"
//                                                         className="d-none"
//                                                         name="topic"
//                                                         id={item.id}
//                                                         checked={noMaterialFormData.topic === item.name}
//                                                         onChange={() =>
//                                                             setNoMaterialFormData({ ...noMaterialFormData, topic: item.name })
//                                                         }
//                                                     />
//                                                     <label
//                                                         htmlFor={item.id}
//                                                         className="primary-lgt-bg text-clr fw-normal"
//                                                     >
//                                                         {item.name}
//                                                     </label>
//                                                 </div>
//                                             ))}

//                                         </div>
//                                     </div>
//                                     <span className={`error ${noMaterialValidationErrors.topic ? 'd-block' : 'd-none'}`}>{noMaterialValidationErrors.topic}</span>
//                                 </div>
//                                 <div className="form_field">
//                                     <label htmlFor="name">2. Subject Area (optional)</label>
//                                     <div className="input_field">
//                                         <input type="text" className="form-control" name="Subject Area" placeholder="e.g. Mathematics" value={noMaterialFormData.subject}
//                                             onChange={(e) =>
//                                                 setNoMaterialFormData({ ...noMaterialFormData, subject: e.target.value })
//                                             } />
//                                     </div>
//                                     <div className="mt-10">
//                                         <div className="wtline_check_list hstack">
//                                             {getNoMaterialDataResponse?.subjects && getNoMaterialDataResponse?.subjects?.length > 0 && getNoMaterialDataResponse?.subjects.map((item, index) => (
//                                                 <div key={index} className="wtline_check">
//                                                     <input
//                                                         type="radio"
//                                                         className="d-none"
//                                                         name="topic"
//                                                         id={item.id}
//                                                         checked={noMaterialFormData.topic === item.name}
//                                                         onChange={() =>
//                                                             setNoMaterialFormData({ ...noMaterialFormData, subject: item.name })
//                                                         }
//                                                     />
//                                                     <label
//                                                         htmlFor={item.id}
//                                                         className="primary-lgt-bg text-clr fw-normal"
//                                                     >
//                                                         {item.name}
//                                                     </label>
//                                                 </div>
//                                             ))}


//                                         </div>
//                                     </div>
//                                     <span className="error d-none">This is required field</span>
//                                 </div>
//                                 <div className="form_field">
//                                     <label htmlFor="name">3. Your Current Skill Level (optional)</label>
//                                     <div className="input_field">
//                                         <input type="text" className="form-control" name="Skill Level" placeholder="e.g. School" value={noMaterialFormData.skill}
//                                             onChange={(e) =>
//                                                 setNoMaterialFormData({ ...noMaterialFormData, skill: e.target.value })
//                                             } />
//                                     </div>
//                                     <div className="mt-10">
//                                         <div className="wtline_check_list hstack">
//                                             {getNoMaterialDataResponse?.skills && getNoMaterialDataResponse?.skills?.length > 0 && getNoMaterialDataResponse?.skills.map((item, index) => (
//                                                 <div key={index} className="wtline_check">
//                                                     <input
//                                                         type="radio"
//                                                         className="d-none"
//                                                         name="topic"
//                                                         id={item.id}
//                                                         checked={noMaterialFormData.topic === item.name}
//                                                         onChange={() =>
//                                                             setNoMaterialFormData({ ...noMaterialFormData, skill: item.name })
//                                                         }
//                                                     />
//                                                     <label
//                                                         htmlFor={item.id}
//                                                         className="primary-lgt-bg text-clr fw-normal"
//                                                     >
//                                                         {item.name}
//                                                     </label>
//                                                 </div>
//                                             ))}
//                                         </div>
//                                     </div>
//                                     <span className="error d-none">This is required field</span>
//                                 </div>
//                                 <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3">
//                                     <div className="calc_div w-100">
//                                         <h3 className="fs-6 fw-medium heading-clr mb-0">What will be generated: Spark will create 3–8 comprehensive study materials covering different aspects of your topic, progressing from foundational concepts to advanced applications.</h3>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
//                             <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={() => {
//                                 setNoMaterialFormData({
//                                     topic: "",
//                                     subject: "",
//                                     skill: "",
//                                 });

//                                 setNoMaterialtValidationErrors({})
//                             }}>Cancel</button>
//                             <button type="button" className="primary-btn m-0 px-md-4" onClick={handleNoMaterial}>{uploadNoMaterialLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Generate Materials'}</button>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//             {/* Upload Handwritten Notes file Modal */}
//             <div className="modal fade" id="UploadHandwritten" tabIndex={-1} aria-labelledby="UploadHandwrittenLabel" aria-hidden="true">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg p-4">
//                         <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header p-0 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="UploadHandwrittenLabel">Upload Handwritten Notes</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Take photos of your handwritten notes to convert them</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-0">
//                             <div className="modal_content_wrapper">
//                                 <div className="handwritten_blk hstack justify-content-start align-items-start">
//                                     <div className="qr_img_blk">
//                                         <div className="qr_img common-inner-card p-2">
//                                             <img src="/assets/images/qr.png" alt="QR" />
//                                         </div>
//                                         <div className="waiting_spinner hstack justify-content-center gap-2 mt-12">
//                                             <div className="spinner-border" role="status">
//                                                 <span className="visually-hidden">Loading...</span>
//                                             </div>
//                                             <span className="fs-14 fw-medium text-clr">Waiting for photos..</span>
//                                         </div>
//                                     </div>
//                                     <div className="qr_steps_to_follow">
//                                         <h3 className="fs-5 fw-semibold heading-clr mb-10">How to upload:</h3>
//                                         <div className="hstack gap-2 mb-12">
//                                             <span className="common_icon_box primary-lgt-bg text-primary border border-1 border-white">1</span>
//                                             <div className="calc_div">
//                                                 <span className="fs-6 fw-medium text-clr">Scan with your phone camera</span>
//                                             </div>
//                                         </div>
//                                         <div className="hstack gap-2 mb-12">
//                                             <span className="common_icon_box primary-lgt-bg text-primary border border-1 border-white">2</span>
//                                             <div className="calc_div">
//                                                 <span className="fs-6 fw-medium text-clr">Take or select photos</span>
//                                             </div>
//                                         </div>
//                                         <div className="hstack gap-2 mb-12">
//                                             <span className="common_icon_box primary-lgt-bg text-primary border border-1 border-white">3</span>
//                                             <div className="calc_div">
//                                                 <span className="fs-6 fw-medium text-clr">They’ll appear here automatically</span>
//                                             </div>
//                                         </div>
//                                         <div className="common_lgt_primary_card p-3">
//                                             <p className="mb-0 fs-6 fw-medium heading-clr"><span className="fw-semibold">Tips:</span> You can upload multiple photos at once</p>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
//                             <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* blank Notes Upload Modal */}

//             <div className="modal fade" id="blankNotesUpload" tabIndex={-1} aria-labelledby="blankNotesUploadLabel" aria-hidden="true">
//                 <div className="modal-dialog modal-dialog-centered modal-696">
//                     <div className="modal-content secondary-bg">
//                         <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header pt-4 px-4 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="blankNotesUploadLabel">Uploaded File</h2>
//                                 <p className="text-clr fw-medium mb-0 text-center">Add PDFs, documents, images and more</p>
//                             </div>
//                         </div>
//                         <div className="modal-body px-sm-4 mb-4">
//                             <div className="modal_content_wrapper">
//                                 <div className="vstack align-items-center gap-1">
//                                     <span className="tiger-img mb-2">
//                                         <img src="/assets/images/cute-tiger-1.png" alt="Docs" />
//                                     </span>
//                                     <h2 className="fs-5 fw-semibold heading-clr mb-0">Preparing your materials</h2>
//                                     <p className="text-clr fw-medium text-center mb-0">We’re analyzing your content and creating smart study materials.</p>
//                                 </div>
//                                 <div className="hstack flex-wrap gap-4 mt-4">
//                                     <div className="common-inner-card vstack align-items-center gap-1 spacer">
//                                         <span className="common_icon_box primary-lgt-bg mb-1">
//                                             <img src="/assets/images/upload-icon-with-bg.png" alt="Upload" />
//                                         </span>
//                                         <h2 className="fs-6 fw-medium heading-clr mb-0">Upload</h2>
//                                         <p className="fs-14 fw-medium text-clr text-center mb-0">In-Progress</p>
//                                     </div>
//                                     <div className="common-inner-card vstack align-items-center gap-1 spacer">
//                                         <span className="common_icon_box primary-lgt-bg mb-1">
//                                             <i className="hgi hgi-stroke hgi-book-02 fs-5 text-primary" />
//                                         </span>
//                                         <h2 className="fs-6 fw-medium heading-clr mb-0">Processing</h2>
//                                         <p className="fs-14 fw-medium text-clr text-center mb-0">Pending...</p>
//                                     </div>
//                                     <div className="common-inner-card vstack align-items-center gap-1 spacer">
//                                         <span className="common_icon_box primary-lgt-bg mb-1">
//                                             <i className="hgi hgi-stroke hgi-audio-wave-01 fs-5 text-primary" />
//                                         </span>
//                                         <h2 className="fs-6 fw-medium heading-clr mb-0">Study Plan</h2>
//                                         <p className="fs-14 fw-medium text-clr text-center mb-0">Pending...</p>
//                                     </div>
//                                 </div>
//                                 <div className="mt-4">
//                                     <div className="hstack justify-content-between flex-wrap gap-2 mb-1">
//                                         <h3 className="fs-14 fw-medium heading-clr mb-0">Uploading</h3>
//                                         <span className="percentage_counter position-static heading-clr">52%</span>
//                                     </div>
//                                     <div className="ai_progress_blk w-100 hstack gap-2">
//                                         <div className="ai_progress w-100 position-relative">
//                                             <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 10 }}>
//                                                 <div className="progress-bar" style={{ width: '52%' }} />
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="mt-4">
//                                     <div className="hstack justify-content-between flex-wrap gap-2 mb-1">
//                                         <h3 className="fs-14 fw-medium heading-clr mb-0">Processing Process</h3>
//                                         <span className="percentage_counter position-static heading-clr">0%</span>
//                                     </div>
//                                     <div className="ai_progress_blk w-100 hstack gap-2">
//                                         <div className="ai_progress w-100 position-relative">
//                                             <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100} style={{ height: 10 }}>
//                                                 <div className="progress-bar" style={{ width: '0%' }} />
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center gap-1 border-top-1 border-white m-0 primary-lgt-bg rounded-4 rounded-top-0 p-4">
//                             <p className="fs-14 text-clr my-0">We’re processing your materials with AI to create the best study experience.</p>
//                             <p className="fs-14 text-clr my-0">This includes generating notes, flashcards, practice tests, and more.</p>
//                             <p className="fs-14 text-clr my-0">You’ll be notified automatically when ready.</p>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Google Drive Selection file Modal */}
//             <div className="modal fade" id="googleDriveSelection" tabIndex={-1} aria-labelledby="googleDriveSelectionLabel" aria-hidden="true">
//                 <div className="modal-dialog modal-dialog-centered modal-xl">
//                     <div className="modal-content secondary-bg p-0">
//                         <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
//                         <div className="modal-header p-4 border-0">
//                             <div className="w-100">
//                                 <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="googleDriveSelectionLabel">Select File</h2>
//                             </div>
//                         </div>
//                         <div className="modal-body px-0">
//                             <div className="modal_content_wrapper">
//                                 <div className="selection_file_table">
//                                     <div className="ask_action_blk hstack mb-4 px-4 w-100" style={{ maxWidth: 561 }}>
//                                         <div className="input_field ask_input_field hstack">
//                                             <input type="search" className="form-control py-10" name="search" id="searchInput" placeholder="Search Document..." value={searchDocs}
//                                                 onChange={(e) => setSearchDocs(e.target.value)} />
//                                         </div>
//                                         <button className="for_btn_icon primary-btn">Search</button>
//                                     </div>
//                                     <div className="table-responsive">
//                                         <table className="w-100 table">
//                                             <thead>
//                                                 <tr>
//                                                     <th>Name</th>
//                                                     <th>Owner</th>
//                                                     <th>Last modified</th>
//                                                 </tr>
//                                             </thead>
//                                             <tbody>
//                                                 {filteredDocs.length > 0 ? (
//                                                     filteredDocs.map((doc) => (
//                                                         <tr
//                                                             key={doc.id}
//                                                             style={{ cursor: "pointer" }}
//                                                             className={selectedDoc === String(doc.id) ? "table-active" : ""}
//                                                             onClick={() => setSelectedDoc(doc.id)}
//                                                         >
//                                                             <td>
//                                                                 <span className="doc_title_box">
//                                                                     <span className="doc_icon">
//                                                                         <img
//                                                                             src="/assets/images/google-docs-icon.svg"
//                                                                             alt="Docs"
//                                                                         />
//                                                                     </span>
//                                                                     <span className="doc_title">{doc.name}</span>
//                                                                 </span>
//                                                             </td>

//                                                             <td>
//                                                                 {doc.owners?.[0]?.displayName || "—"}
//                                                             </td>

//                                                             <td>
//                                                                 {doc.modifiedTime
//                                                                     ? new Date(doc.modifiedTime).toLocaleDateString()
//                                                                     : "—"}
//                                                             </td>
//                                                         </tr>
//                                                     ))
//                                                 ) : (
//                                                     <tr>
//                                                         <td colSpan={3} className="text-center py-4">
//                                                             No documents found
//                                                         </td>
//                                                     </tr>
//                                                 )}
//                                             </tbody>
//                                         </table>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="modal-footer justify-content-center bg-white gap-2 border-0 m-0 p-3">
//                             <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
//                             <button type="button" className="primary-btn m-0 px-md-4" disabled={!selectedDoc}
//                                 onClick={() => handleImport(selectedDoc)}>Select</button>
//                         </div>
//                     </div>
//                 </div>
//             </div>


//         </section >
//     )
// }