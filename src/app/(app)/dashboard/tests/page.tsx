"use client"

import { useSearch } from "@/src/app/context/SearchContext";
import { AudioRecapFolder, ColorFolderModalValidationErrors, EditColorFolderModalValidationErrors } from "@/src/app/interfaces/Interfaces";
import StudyLibraryDropdown from "@/src/components/StudyLibraryDropdown";
import { getDisplayTestAndQuizImage } from "@/src/lib/constants";
import { DeleteAudioRecapFolderAPI } from "@/src/redux/actions/audio-recap/DeleteAudioRecapFolderAction";
import { UpdateAudioRecapFolderAPI } from "@/src/redux/actions/audio-recap/EditAudioRecapFolderAction";
import { MoveToFolderAPI } from "@/src/redux/actions/flash-card/MoveToFolderAction";
import { CreateFolderAPI } from "@/src/redux/actions/my-library/CreateFolderAction";
import { GetTestAndQuizesApi } from "@/src/redux/actions/test-and-quizes/GetTestAndQuizesAction";
import { deleteAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/DeleteAudioRecapFolderSlice";
import { updateAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/EditAudioRecapFolderSlice";
import { moveToFolderStateReset } from "@/src/redux/slices/flash-card/MoveToFolderSlice";
import { createFolderStateReset } from "@/src/redux/slices/my-library/CreateFolderSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function Page() {
    const { search } = useSearch();
    const router = useRouter()
    const [activeTab, setActiveTab] = useState("all");
    const { screenType, setScreenType } = useLibraryStore()
    const { selectedLibraryId: setId } = useLibraryStore()
    const [validationErrors, setValidationErrors] = useState<ColorFolderModalValidationErrors>({});
    const [validationEditErrors, setValidationEditErrors] = useState<EditColorFolderModalValidationErrors>({});
    const [folderName, setFolderName] = useState('');
    const [editFolderColor, setEditFolderColor] = useState("");
    const [editFolderName, setEditFolderName] = useState('');
    const [folderColor, setFolderColor] = useState("#ff7427");
    const [editData, setEditData] = useState<AudioRecapFolder | null>(null);
    const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
    const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
    const { response: createFolderResponse, loading: createFolderLoading, error: createFolderError } = useSelector((state: RootState) => state.createFolder);
    const { response: response, loading: loading, error: error } = useSelector((state: RootState) => state.getTestAndQuizes);
    const { response: deleteFolderResponse, loading: deleteFolderLoading, error: deleteFolderError } = useSelector((state: RootState) => state.deleteAudioRecapFolder);
    const { response: updateFolderResponse, loading: updateFolderLoading, error: updateFolderError } = useSelector((state: RootState) => state.updateAudioRecapFolder);
    const { response: moveToFolderResponse, loading: moveToFolderLoading, error: moveToFolderError } = useSelector((state: RootState) => state.moveToFolder);

    const { setTestOrQuizType } = useFlashcardStore()

    const dispatch = useDispatch<AppDispatch>()

    const validateFolderForm = () => {
        const newErrors: ColorFolderModalValidationErrors = {};

        if (!folderName) {
            newErrors.folderName = 'Name is required';
        }
        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };

    const handleFolderSubmit = async () => {

        if (!validateFolderForm()) return;

        try {
            await dispatch(CreateFolderAPI({ name: folderName, color_code: folderColor, library: setId }, 'tests'));
        } catch (error: any) {
            toast.error(error?.detail);
        }
    }

    const handleDrop = (cardId: string, folderId: string) => {
        if (!cardId || !folderId) {
            toast.error('folder does not exits')
            return
        }
        console.log("Move card:", cardId, "to folder:", folderId);

        // 🔥 Call your API here
        moveTestsOrQuizesToFolder(cardId, folderId);
    }

    const moveTestsOrQuizesToFolder = async (cardId: string, folderId: string) => {
        try {
            await dispatch(MoveToFolderAPI({ folder_id: folderId, quiz_id: cardId }, 'tests'))

            // refresh data
        } catch (error) {
            console.error(error);
        }
    };

    const handleEdit = async (id: string) => {
        const result = response?.data?.folders?.find((f: any) => f.id === id) || null;
        setEditFolderColor(result?.color_code)
        setEditFolderName(result?.name)
        setEditData(result);
    };

    const validateEditFolderForm = () => {
        const newErrors: EditColorFolderModalValidationErrors = {};

        if (!editFolderName) {
            newErrors.editFolderName = 'Name is required';
        }
        setValidationEditErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };

    const handleEditFolder = async () => {
        try {
            if (!validateEditFolderForm()) return;

            await dispatch(UpdateAudioRecapFolderAPI({ name: editFolderName, color_code: editFolderColor }, editData?.id || '', 'tests'))

        } catch (error) {
            console.log(error)
        }
    }

    const handleDeleteFolder = async (id: string) => {
        Swal.fire({
            title: 'Are you sure?',
            text: `You want to delete this folder?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff7427',
            cancelButtonColor: '#ffffff',
            confirmButtonText: 'Yes',
            cancelButtonText: 'No, cancel',
            customClass: {
                cancelButton: 'custom-cancel-btn'
            }
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await dispatch(DeleteAudioRecapFolderAPI(id, 'tests'));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });
    }

    const fetchTestAndQuizes = async (s: string) => {
        await dispatch(GetTestAndQuizesApi({ search: s }))
    }

    useEffect(() => {
        if (createFolderResponse) {
            toast.success("Folder created successfully");

            dispatch(createFolderStateReset());
            setValidationErrors({});
            setFolderName('');
            setFolderColor('#ff7427');

            fetchTestAndQuizes(search)
            const modalEl = document.getElementById("createFolder");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [createFolderResponse])

    useEffect(() => {
        if (error) {
            toast.error(error?.data || 'Error in fetching test and quizes')
        }
    }, [error])

    useEffect(() => {
        if (createFolderError) {
            toast.error(createFolderError?.data || 'Something went wrong. Please try again.');

            dispatch(createFolderStateReset());
            setValidationErrors({});
            setFolderName('');
            setFolderColor('#ff7427');
            const modalEl = document.getElementById("createFolder");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [createFolderError])

    useEffect(() => {
        if (updateFolderResponse) {
            toast.success("Folder updated successfully");

            dispatch(updateAudioRecapFolderStateReset());
            setValidationEditErrors({});
            setEditData(null)

            fetchTestAndQuizes(search)
            const modalEl = document.getElementById("editFolder");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [updateFolderResponse])

    useEffect(() => {
        if (updateFolderError) {
            toast.error(updateFolderError?.data || 'Something went wrong. Please try again.');

            dispatch(updateAudioRecapFolderStateReset());
            setValidationEditErrors({});
            setEditData(null)
            const modalEl = document.getElementById("editFolder");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [updateFolderError])


    useEffect(() => {
        if (deleteFolderResponse) {
            toast.success(deleteFolderResponse?.detail || 'Folder deleted successfully');
            dispatch(deleteAudioRecapFolderStateReset())

            fetchTestAndQuizes(search)
        }
    }, [deleteFolderResponse])

    useEffect(() => {
        if (deleteFolderError) {
            toast.error(deleteFolderError?.data || 'Something went wrong');
            dispatch(deleteAudioRecapFolderStateReset())
        }
    }, [deleteFolderError])

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTestAndQuizes(search);
        }, 400);

        return () => clearTimeout(timer);
    }, [search])


    useEffect(() => {
        if (moveToFolderResponse) {
            toast.success(moveToFolderResponse?.detail || 'Moved to folder successfully');
            dispatch(moveToFolderStateReset())

            fetchTestAndQuizes(search)
        }
    }, [moveToFolderResponse])

    useEffect(() => {
        if (moveToFolderError) {
            toast.error(moveToFolderError?.data || 'Something went wrong');
            dispatch(moveToFolderStateReset())
        }
    }, [moveToFolderError])

    console.log(response, "response")

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <div className="hstack justify-content-between gap-3">
                                    <div className="hstack gap-2">
                                        <h1>Quiz &amp; Tests</h1>
                                    </div>
                                    {/* <div class="header_action_blk hstack gap-2">
                                  <a href="create-flashcard-set.html" class="for_btn_icon primary-btn"><i class="hgi hgi-stroke hgi-plus-sign"></i> Create Flashcard Set</a>
                              </div> */}
                                </div>
                                <div className="hstack justify-content-between gap-3 mt-12">
                                    <div className="hstack gap-3">
                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">Viewing Material For:</h2>
                                        <StudyLibraryDropdown path="tests" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="outline_tab_card mt-3">
                            💡 Drag and drop tests and quizes into folders to organize them
                            <nav className="mt-2">
                                <div className="nav nav-tabs border-0" id="nav-tab" role="tablist">
                                    <button className={`nav-link px-0 text-clr fw-medium ${activeTab === "all" ? "active" : ""}`}
                                        onClick={() => setActiveTab("all")} id="nav-1-tab" data-bs-toggle="tab" data-bs-target="#nav-1" type="button" role="tab" aria-controls="nav-1" aria-selected="true">All</button>
                                    <button className={`nav-link px-0 text-clr fw-medium ${activeTab === "tests" ? "active" : ""}`}
                                        onClick={() => setActiveTab("tests")} id="nav-2-tab" data-bs-toggle="tab" data-bs-target="#nav-2" type="button" role="tab" aria-controls="nav-2" aria-selected="false">Tests</button>
                                    <button className={`nav-link px-0 text-clr fw-medium ${activeTab === "quiz" ? "active" : ""}`}
                                        onClick={() => setActiveTab("quiz")} id="nav-3-tab" data-bs-toggle="tab" data-bs-target="#nav-3" type="button" role="tab" aria-controls="nav-3" aria-selected="false">Quiz</button>
                                </div>
                            </nav>
                        </div>
                        <div className="tab_blk mt-4">
                            <div className="tab-content" id="nav-tabContent">
                                <div className={`tab-pane fade ${activeTab === "all" ? "show active" : ""}`} id="nav-1" role="tabpanel" aria-labelledby="nav-1-tab" tabIndex={0}>
                                    <div className="common_card_wrapper">
                                        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4">

                                            <div className="col">
                                                <button className="grid_card common-outer-card position-relative w-100 h-100" data-bs-toggle="modal" data-bs-target="#createFolder">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-folder-add text-primary" />
                                                    </span>
                                                    <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>Create Folder</h3>
                                                </button>
                                            </div>


                                            {/* TESTS */}
                                            {/* {response?.data?.test?.map((quiz: any) => (
                                                <div className="col" key={quiz.id} draggable
                                                    style={{
                                                        opacity: draggingCardId === quiz.id ? 0 : 1
                                                    }}
                                                    onDragStart={(e) => {
                                                        e.dataTransfer.setData("cardId", quiz.id);

                                                        
                                                        setTimeout(() => {
                                                            setDraggingCardId(quiz.id);
                                                        }, 0);
                                                    }}
                                                    onDragEnd={() => {
                                                        setDraggingCardId(null);
                                                    }} onClick={() => {
                                                        if (quiz?.is_submitted) {
                                                            router.push(`/dashboard/tests/result/${quiz?.id}`);
                                                        } else {
                                                            router.push(`/dashboard/tests/overview/${quiz?.id}`);
                                                        }
                                                    }}>
                                                    <div className="common-outer-card d-block h-100 p-10">
                                                        <div className="library_content_card vstack justify-content-between gap-2">
                                                            <div>
                                                                <div className="library_img_blg position-relative">
                                                                    <img src="/assets/images/library-img.png" alt="Quiz" />
                                                                    <span className="library_badge fs-14 rounded-pill d-inline-block">
                                                                        {quiz.language === "en" ? "English" : "Hindi"}
                                                                    </span>
                                                                </div>

                                                                <div className="hstack justify-content-between mb-1">
                                                                    <h2 className="mb-0 fs-5 heading-clr fw-medium text-truncate">
                                                                        {quiz.title}
                                                                    </h2>
                                                                </div>

                                                                <p className="text-clr fs-14 mb-0">
                                                                    {quiz.questions.length} questions
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))} */}

                                            {/* QUIZ */}
                                            {/* {response?.data?.quiz?.map((quiz: any) => (
                                                <div className="col" key={quiz.id} onClick={() => {
                                                    if (quiz?.is_submitted) {
                                                        router.push(`/dashboard/tests/result/${quiz?.id}`);
                                                    } else {
                                                        router.push(`/dashboard/tests/overview/${quiz?.id}`);
                                                    }
                                                }} draggable
                                                    style={{
                                                        opacity: draggingCardId === quiz.id ? 0 : 1
                                                    }}
                                                    onDragStart={(e) => {
                                                        e.dataTransfer.setData("cardId", quiz.id);

                                                     
                                                        setTimeout(() => {
                                                            setDraggingCardId(quiz.id);
                                                        }, 0);
                                                    }}
                                                    onDragEnd={() => {
                                                        setDraggingCardId(null);
                                                    }}>
                                                    <div className="common-outer-card d-block h-100 p-10">
                                                        <div className="library_content_card vstack justify-content-between gap-2">
                                                            <div>
                                                                <div className="library_img_blg position-relative">
                                                                    <img src="/assets/images/library-img.png" alt="Quiz" />
                                                                    <span className="library_badge fs-14 rounded-pill d-inline-block">
                                                                        {quiz.language === "en" ? "English" : "Hindi"}
                                                                    </span>
                                                                </div>

                                                                <div className="hstack justify-content-between mb-1">
                                                                    <h2 className="mb-0 fs-5 heading-clr fw-medium text-truncate">
                                                                        {quiz.title}
                                                                    </h2>
                                                                </div>

                                                                <p className="text-clr fs-14 mb-0">
                                                                    {quiz.questions.length} questions
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))} */}
                                        </div>
                                        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4 mt-3">
                                            {/* FOLDERS */}
                                            {response?.data?.folders?.map((folder: any) => (
                                                <div className={`col ${dragOverFolderId === folder.id ? "drag-over" : ""}`} key={folder.id} onDragOver={(e) => {
                                                    e.preventDefault();
                                                    setDragOverFolderId(folder.id);
                                                }}
                                                    onDragLeave={() => {
                                                        setDragOverFolderId(null);
                                                    }}
                                                    onDrop={(e) => {
                                                        const cardId = e.dataTransfer.getData("cardId");
                                                        handleDrop(cardId, folder.id);
                                                        setDragOverFolderId(null);
                                                    }}
                                                >
                                                    <div className="common-outer-card d-block h-100 p-10">
                                                        <div className="library_content_card vstack justify-content-between gap-2">
                                                            <div>
                                                                <div className="library_img_blg common-inner-card hstack justify-content-center position-relative" onClick={() => {
                                                                    router.push(`/dashboard/tests/folder-detail/${folder?.id}`);
                                                                    setScreenType("all")
                                                                }}
                                                                    style={{ cursor: 'pointer' }}>
                                                                    <i
                                                                        className="hgi hgi-stroke hgi-folder-01"
                                                                        style={{ fontSize: 56, color: folder.color_code }}
                                                                    />
                                                                </div>

                                                                <div className="hstack justify-content-between py-2">
                                                                    <h2 className="mb-0 fs-5 heading-clr fw-medium text-truncate">
                                                                        {folder.name}
                                                                    </h2>
                                                                    <div className="hstack gap-2 justify-content-end dropup">
                                                                        <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                            <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                            </svg>
                                                                        </button>
                                                                        <ul className="dropdown-menu dropdown-menu-end">
                                                                            <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleEdit(folder?.id)} data-bs-toggle="modal" data-bs-target="#editFolder"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</button></li>
                                                                            <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleDeleteFolder(folder?.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" />{deleteFolderLoading ? <PulseLoader color="#000000" size={5} /> : ' Delete'}</button></li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className={`tab-pane fade ${activeTab === "tests" ? "show active" : ""}`} id="nav-2" role="tabpanel" aria-labelledby="nav-2-tab" tabIndex={0}>
                                    <div className="common_card_wrapper">
                                        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4">
                                            {/* <div className="col">
                                                <Link href="/dashboard/tests/create-quiz/step-one"
                                                    onClickCapture={() => setTestOrQuizType(true)} className="grid_card common-outer-card position-relative h-100">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                    </span>
                                                    <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Test</h3>
                                                </Link>
                                            </div> */}
                                            <div className="col">
                                                <button className="grid_card common-outer-card position-relative w-100 h-100" data-bs-toggle="modal" data-bs-target="#createFolder">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-folder-add text-primary" />
                                                    </span>
                                                    <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>Create Folder</h3>
                                                </button>
                                            </div>


                                            {/* TESTS */}
                                            {/* {response?.data?.test?.map((quiz: any) => (
                                                <div className="col" key={quiz.id} onClick={() => {
                                                    if (quiz?.is_submitted) {
                                                        router.push(`/dashboard/tests/result/${quiz?.id}`);
                                                    } else {
                                                        router.push(`/dashboard/tests/overview/${quiz?.id}`);
                                                    }
                                                }} draggable
                                                    style={{
                                                        opacity: draggingCardId === quiz.id ? 0 : 1
                                                    }}
                                                    onDragStart={(e) => {
                                                        e.dataTransfer.setData("cardId", quiz.id);
                                                        setTimeout(() => {
                                                            setDraggingCardId(quiz.id);
                                                        }, 0);
                                                    }}
                                                    onDragEnd={() => {
                                                        setDraggingCardId(null);
                                                    }}>
                                                    <div className="common-outer-card d-block h-100 p-10">
                                                        <div className="library_content_card vstack justify-content-between gap-2">
                                                            <div>
                                                                <div className="library_img_blg position-relative">
                                                                    <img src="/assets/images/library-img.png" alt="Quiz" />
                                                                    <span className="library_badge fs-14 rounded-pill d-inline-block">
                                                                        {quiz.language === "en" ? "English" : "Hindi"}
                                                                    </span>
                                                                </div>

                                                                <div className="hstack justify-content-between mb-1">
                                                                    <h2 className="mb-0 fs-5 heading-clr fw-medium text-truncate">
                                                                        {quiz.title}
                                                                    </h2>
                                                                </div>

                                                                <p className="text-clr fs-14 mb-0">
                                                                    {quiz.questions.length} questions
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))} */}
                                        </div>
                                        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4 mt-3">
                                            {/* FOLDERS */}
                                            {response?.data?.folders?.map((folder: any) => (
                                                <div className={`col ${dragOverFolderId === folder.id ? "drag-over" : ""}`} key={folder.id} onDragOver={(e) => {
                                                    e.preventDefault();
                                                    setDragOverFolderId(folder.id);
                                                }}
                                                    onDragLeave={() => {
                                                        setDragOverFolderId(null);
                                                    }}
                                                    onDrop={(e) => {
                                                        const cardId = e.dataTransfer.getData("cardId");
                                                        handleDrop(cardId, folder.id);
                                                        setDragOverFolderId(null);
                                                    }}
                                                    onClick={() => {
                                                        router.push(`/dashboard/tests/folder-detail/${folder?.id}`);
                                                        setScreenType("tests")
                                                    }}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    <div className="common-outer-card d-block h-100 p-10">
                                                        <div className="library_content_card vstack justify-content-between gap-2">
                                                            <div>
                                                                <div className="library_img_blg common-inner-card hstack justify-content-center position-relative">
                                                                    <i
                                                                        className="hgi hgi-stroke hgi-folder-01"
                                                                        style={{ fontSize: 56, color: folder.color_code }}
                                                                    />
                                                                </div>

                                                                <div className="hstack justify-content-between py-2">
                                                                    <h2 className="mb-0 fs-5 heading-clr fw-medium text-truncate">
                                                                        {folder.name}
                                                                    </h2>
                                                                    <div className="hstack gap-2 justify-content-end dropup">
                                                                        <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                            <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                            </svg>
                                                                        </button>
                                                                        <ul className="dropdown-menu dropdown-menu-end">
                                                                            <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleEdit(folder?.id)} data-bs-toggle="modal" data-bs-target="#editFolder"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</button></li>
                                                                            <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleDeleteFolder(folder?.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" />{deleteFolderLoading ? <PulseLoader color="#000000" size={5} /> : ' Delete'}</button></li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className={`tab-pane fade ${activeTab === "quiz" ? "show active" : ""}`} id="nav-3" role="tabpanel" aria-labelledby="nav-3-tab" tabIndex={0}>
                                    <div className="common_card_wrapper">
                                        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4">
                                            {/* <div className="col">
                                                <Link href="/dashboard/tests/create-quiz/step-one"
                                                    onClickCapture={() => setTestOrQuizType(true)} className="grid_card common-outer-card position-relative h-100">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                    </span>
                                                    <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Quiz</h3>
                                                </Link>
                                            </div> */}
                                            <div className="col">
                                                <button className="grid_card common-outer-card position-relative w-100 h-100" data-bs-toggle="modal" data-bs-target="#createFolder">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-folder-add text-primary" />
                                                    </span>
                                                    <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>Create Folder</h3>
                                                </button>
                                            </div>


                                            {/* QUIZ */}
                                            {/* {response?.data?.quiz?.map((quiz: any) => (
                                                <div className="col" key={quiz.id} onClick={() => {
                                                    if (quiz?.is_submitted) {
                                                        router.push(`/dashboard/tests/result/${quiz?.id}`);
                                                    } else {
                                                        router.push(`/dashboard/tests/overview/${quiz?.id}`);
                                                    }
                                                }} draggable
                                                    style={{
                                                        opacity: draggingCardId === quiz.id ? 0 : 1
                                                    }}
                                                    onDragStart={(e) => {
                                                        e.dataTransfer.setData("cardId", quiz.id);

                                                        // delay hiding
                                                        setTimeout(() => {
                                                            setDraggingCardId(quiz.id);
                                                        }, 0);
                                                    }}
                                                    onDragEnd={() => {
                                                        setDraggingCardId(null);
                                                    }}>
                                                    <div className="common-outer-card d-block h-100 p-10">
                                                        <div className="library_content_card vstack justify-content-between gap-2">
                                                            <div>
                                                                <div className="library_img_blg position-relative">
                                                                    <img src="/assets/images/library-img.png" alt="Quiz" />
                                                                    <span className="library_badge fs-14 rounded-pill d-inline-block">
                                                                        {quiz.language === "en" ? "English" : "Hindi"}
                                                                    </span>
                                                                </div>

                                                                <div className="hstack justify-content-between mb-1">
                                                                    <h2 className="mb-0 fs-5 heading-clr fw-medium text-truncate">
                                                                        {quiz.title}
                                                                    </h2>
                                                                </div>

                                                                <p className="text-clr fs-14 mb-0">
                                                                    {quiz.questions.length} questions
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))} */}
                                        </div>
                                        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4 mt-3">
                                            {/* FOLDERS */}
                                            {response?.data?.folders?.map((folder: any) => (
                                                <div className={`col ${dragOverFolderId === folder.id ? "drag-over" : ""}`} key={folder.id} onDragOver={(e) => {
                                                    e.preventDefault();
                                                    setDragOverFolderId(folder.id);
                                                }}
                                                    onDragLeave={() => {
                                                        setDragOverFolderId(null);
                                                    }}
                                                    onDrop={(e) => {
                                                        const cardId = e.dataTransfer.getData("cardId");
                                                        handleDrop(cardId, folder.id);
                                                        setDragOverFolderId(null);
                                                    }}
                                                    onClick={() => {
                                                        router.push(`/dashboard/tests/folder-detail/${folder?.id}`);
                                                        setScreenType("quiz")
                                                    }}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    <div className="common-outer-card d-block h-100 p-10">
                                                        <div className="library_content_card vstack justify-content-between gap-2">
                                                            <div>
                                                                <div className="library_img_blg common-inner-card hstack justify-content-center position-relative">
                                                                    <i
                                                                        className="hgi hgi-stroke hgi-folder-01"
                                                                        style={{ fontSize: 56, color: folder.color_code }}
                                                                    />
                                                                </div>

                                                                <div className="hstack justify-content-between py-2">
                                                                    <h2 className="mb-0 fs-5 heading-clr fw-medium text-truncate">
                                                                        {folder.name}
                                                                    </h2>
                                                                    <div className="hstack gap-2 justify-content-end dropup">
                                                                        <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                            <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                            </svg>
                                                                        </button>
                                                                        <ul className="dropdown-menu dropdown-menu-end">
                                                                            <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleEdit(folder?.id)} data-bs-toggle="modal" data-bs-target="#editFolder"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</button></li>
                                                                            <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleDeleteFolder(folder?.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" />{deleteFolderLoading ? <PulseLoader color="#000000" size={5} /> : ' Delete'}</button></li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div>
                {/* Create New folder Modal */}
                <div className="modal fade" id="createFolder" tabIndex={-1} aria-labelledby="createFolderLabel" aria-hidden="true" data-bs-backdrop="static">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content secondary-bg p-4">
                            <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" onClick={() => {
                                setValidationErrors({});
                                if (folderName) setFolderName('');
                                if (folderColor) setFolderColor('#ff7427');
                            }} /></button>
                            <div className="modal-header p-0 border-0">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="createFolderLabel">Create New Folder</h2>
                            </div>
                            <div className="modal-body px-0">
                                <div className="modal_content_wrapper">
                                    <div className="form_field">
                                        <label htmlFor="name">Folder Name</label>
                                        <div className="input_field">
                                            <input type="text" className="form-control" name="name" id="name" placeholder="Enter your name" value={folderName} onKeyDown={(e) => {
                                                if (e.key === " " && e.currentTarget.value.trim() === "") {
                                                    e.preventDefault();
                                                }
                                            }} onChange={(e) => {
                                                setFolderName(e.target.value);
                                                if (validationErrors.folderName) {
                                                    setValidationErrors(prev => ({ ...prev, folderName: '' }));
                                                }
                                            }} />
                                        </div>
                                        <span className={`error ${validationErrors.folderName ? 'd-block' : 'd-none'}`}>{validationErrors.folderName}</span>
                                    </div>

                                    <div className="form_field">
                                        <label htmlFor="description">Folder Color</label>
                                        <div className="input_field">
                                            <input type="color" className="form-control" name="name" id="color" value={folderColor} onChange={(e) => setFolderColor(e.target.value)} />
                                        </div>
                                        {/* <span className="error d-none">This is required field</span> */}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer gap-2 border-0 m-0 p-0">
                                <button type="button" className="primary-btn w-100 m-0" onClick={handleFolderSubmit}>{createFolderLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create'}</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit folder Modal */}
                <div className="modal fade" id="editFolder" tabIndex={-1} aria-labelledby="editFolderLabel" aria-hidden="true" data-bs-backdrop="static">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content secondary-bg p-4">
                            <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={() => {
                                setValidationEditErrors({});
                                setEditData(null)
                            }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                            <div className="modal-header p-0 border-0">
                                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="editFolderLabel">Edit Folder</h2>
                            </div>
                            <div className="modal-body px-0">
                                <div className="modal_content_wrapper">
                                    <div className="form_field">
                                        <label htmlFor="name">Folder Name</label>
                                        <div className="input_field">
                                            <input type="text" className="form-control" name="name" id="name" placeholder="Enter folder name" value={editFolderName} onKeyDown={(e) => {
                                                if (e.key === " " && e.currentTarget.value.trim() === "") {
                                                    e.preventDefault();
                                                }
                                            }} onChange={(e) => {
                                                setEditFolderName(e.target.value);
                                                if (validationEditErrors.editFolderName) {
                                                    setValidationEditErrors(prev => ({ ...prev, editFolderName: '' }));
                                                }
                                            }} />
                                        </div>
                                        <span className={`error ${validationEditErrors.editFolderName ? 'd-block' : 'd-none'}`}>{validationEditErrors.editFolderName}</span>
                                    </div>
                                    <div className="form_field">
                                        <label htmlFor="description">Folder Color</label>
                                        <div className="input_field">
                                            <input type="color" className="form-control" name="name" id="color" value={editFolderColor} onChange={(e) => setEditFolderColor(e.target.value)} />
                                        </div>
                                        <span className="error d-none">This is required field</span>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer gap-2 border-0 m-0 p-0">
                                <button type="button" className="primary-btn w-100 m-0" onClick={handleEditFolder}>{updateFolderLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create'}</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </section >

    )
}