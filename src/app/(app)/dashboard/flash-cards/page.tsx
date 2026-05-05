"use client"

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AudioRecapFolder, ColorFolderModalValidationErrors, EditColorFolderModalValidationErrors } from "../../../interfaces/Interfaces";
import { toast } from "react-toastify";
import { createFolderStateReset } from "@/src/redux/slices/my-library/CreateFolderSlice";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { CreateFolderAPI } from "@/src/redux/actions/my-library/CreateFolderAction";
import Swal from "sweetalert2";
import { DeleteAudioRecapFolderAPI } from "@/src/redux/actions/audio-recap/DeleteAudioRecapFolderAction";
import { deleteAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/DeleteAudioRecapFolderSlice";
import { PulseLoader } from "react-spinners";
import { UpdateAudioRecapFolderAPI } from "@/src/redux/actions/audio-recap/EditAudioRecapFolderAction";
import { GetFlashCardsDataApi } from "@/src/redux/actions/flash-card/GetFlashCardsAction";
import { GetFlashCardFoldersApi } from "@/src/redux/actions/flash-card/GetFoldersDataAction";
import { MoveToFolderAPI } from "@/src/redux/actions/flash-card/MoveToFolderAction";
import { moveToFolderStateReset } from "@/src/redux/slices/flash-card/MoveToFolderSlice";
import { updateAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/EditAudioRecapFolderSlice";
import { useSearch } from "../../../context/SearchContext";
import { DeleteFlashCardSetAPI } from "@/src/redux/actions/flash-card/DeleteFlashCardSetAction";
import { deleteFlashCardSetStateReset } from "@/src/redux/slices/flash-card/DeleteFlashCardSetSlice";
import StudyLibraryDropdown from "@/src/components/StudyLibraryDropdown";
import AudioRecapSkeleton from "@/src/components/skeletons/AudioRecapSkeleton";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useRouter } from "next/navigation";

export default function Page() {
    const dispatch = useDispatch<AppDispatch>()
    const { search } = useSearch()
    const router = useRouter()
    // const [setId, setSetId] = useState('')
    const { selectedLibraryId: setId } = useLibraryStore()
    const [folderSearch, setFolderSearch] = useState("");
    const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
    const [folders, setFolders] = useState<any[]>([]);
    const [filteredFolders, setFilteredFolders] = useState<any[]>([]);
    const dropdownRef = useRef<HTMLButtonElement | null>(null);
    const [folderColor, setFolderColor] = useState("#ff7427"); // any default you want
    const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
    const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
    const [editFolderColor, setEditFolderColor] = useState(""); // any default you want
    const [validationErrors, setValidationErrors] = useState<ColorFolderModalValidationErrors>({});
    const [validationEditErrors, setValidationEditErrors] = useState<EditColorFolderModalValidationErrors>({});
    const { response: createFolderResponse, loading: createFolderLoading, error: createFolderError } = useSelector((state: RootState) => state.createFolder);
    const { response: moveToFolderResponse, loading: moveToFolderLoading, error: moveToFolderError } = useSelector((state: RootState) => state.moveToFolder);
    const { response: flashCardsDataResponse, loading: flashCardsDataLoading, error: flashCardsDataError } = useSelector((state: RootState) => state.getFlashCards);
    const { response: flashCardFoldersResponse, loading: flashCardFoldersLoading, error: flashCardFoldersError } = useSelector((state: RootState) => state.getFlashCardFolders);
    const { response: deleteFolderResponse, loading: deleteFolderLoading, error: deleteFolderError } = useSelector((state: RootState) => state.deleteAudioRecapFolder);
    const { response: deleteFlashCardSetResponse, loading: deleteFlashCardSetLoading, error: deleteFlashCardSetError } = useSelector((state: RootState) => state.deleteFlashCardSet);
    const { response: updateFolderResponse, loading: updateFolderLoading, error: updateFolderError } = useSelector((state: RootState) => state.updateAudioRecapFolder);


    console.log(deleteFlashCardSetResponse, "deleteFlashCardSetResponse")
    const [editData, setEditData] = useState<AudioRecapFolder | null>(null);

    const [folderName, setFolderName] = useState('');
    const [editFolderName, setEditFolderName] = useState('');

    const validateFolderForm = () => {
        const newErrors: ColorFolderModalValidationErrors = {};

        if (!folderName) {
            newErrors.folderName = 'Name is required';
        }
        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };

    const validateEditFolderForm = () => {
        const newErrors: EditColorFolderModalValidationErrors = {};

        if (!editFolderName) {
            newErrors.editFolderName = 'Name is required';
        }
        setValidationEditErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };

    const handleFolderSubmit = async () => {

        if (!validateFolderForm()) return;

        try {
            await dispatch(CreateFolderAPI({ name: folderName, color_code: folderColor, library: setId }, 'flash-cards'));
        } catch (error: any) {
            toast.error(error?.detail);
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
                    await dispatch(DeleteAudioRecapFolderAPI(id, 'flash-cards'));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });

    }

    const handleDeleteFlashCardSet = async (id: string) => {
        Swal.fire({
            title: 'Are you sure?',
            text: `You want to delete this set?`,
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
                    await dispatch(DeleteFlashCardSetAPI(id));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });

    }

    console.log(flashCardFoldersResponse, "flashCardFoldersResponse")
    const handleEdit = async (id: string) => {
        const result = flashCardsDataResponse?.data?.folders?.find((f: any) => f.id === id) || null;
        setEditFolderColor(result?.color_code)
        setEditFolderName(result?.name)
        setEditData(result);
    };

    const handleEditFolder = async () => {
        try {
            if (!validateEditFolderForm()) return;

            await dispatch(UpdateAudioRecapFolderAPI({ name: editFolderName, color_code: editFolderColor }, editData?.id || '', 'flash-cards'))

        } catch (error) {
            console.log(error)
        }
    }

    const handleDrop = (cardId: string, folderId: string) => {
        if (!cardId || !folderId) {
            toast.error('folder does not exits')
            return
        }

        console.log("Move card:", cardId, "to folder:", folderId);

        // 🔥 Call your API here
        moveFlashcardToFolder(cardId, folderId);
    }

    const moveFlashcardToFolder = async (cardId: string, folderId: string) => {
        try {
            await dispatch(MoveToFolderAPI({ folder_id: folderId, set_id: cardId }))

            // refresh data
        } catch (error) {
            console.error(error);
        }
    };

    const handleFolderSelect = (folderId: string) => {
        setSelectedFolders((prev) =>
            prev.includes(folderId)
                ? prev.filter((id) => id !== folderId)
                : [...prev, folderId]
        );
    };

    const handleSelectAll = () => {
        if (selectedFolders.length === folders.length) {
            setSelectedFolders([]); // unselect all
        } else {
            setSelectedFolders(folders.map((f: any) => f.id));
        }
    };

    const handleApply = async (e: React.FormEvent) => {
        e.preventDefault();

        // Close dropdown manually (Bootstrap)
        const dropdownElement = dropdownRef.current?.closest(".dropdown");
        if (dropdownElement) {
            const instance = (window as any).bootstrap.Dropdown.getInstance(
                dropdownElement.querySelector(".dropdown-toggle")
            );
            instance?.hide();
            setFolderSearch("");
        }

        // Call API with selected folders + current search
        await dispatch(
            GetFlashCardsDataApi({
                search,
                folder: selectedFolders,
                library: setId || undefined
            })
        );
    };


    // useEffect(() => {
    //     if (selectedLibraryId) {

    //         setSetId(selectedLibraryId)
    //     }
    // }, [selectedLibraryId])

    // useEffect(() => {
    //     const timer = setTimeout(async () => {
    //         await dispatch(
    //             GetFlashCardsDataApi({
    //                 search,
    //                 library: setId
    //             })
    //         );

    //     }, 400);

    //     return () => clearTimeout(timer);
    // }, [
    //     search,
    //     setId,
    //     createFolderResponse,
    //     moveToFolderResponse,
    //     updateFolderResponse,
    //     deleteFolderResponse,
    //     deleteFlashCardSetResponse
    // ]);

    useEffect(() => {
        if (!setId) return;

        const timer = setTimeout(() => {
            dispatch(
                GetFlashCardsDataApi({
                    search,
                    library: setId
                })
            );
        }, 400);

        return () => clearTimeout(timer);
    }, [search, setId]);

    useEffect(() => {
        if (createFolderResponse) {
            toast.success("Folder created successfully");

            dispatch(createFolderStateReset());
            setValidationErrors({});
            setFolderName('');
            setFolderColor('#ff7427');

            dispatch(
                GetFlashCardsDataApi({
                    search,
                    library: setId || undefined
                })
            );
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

            dispatch(
                GetFlashCardsDataApi({
                    search,
                    library: setId || undefined
                })
            );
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

            dispatch(
                GetFlashCardsDataApi({
                    search,
                    library: setId || undefined
                })
            );
        }
    }, [deleteFolderResponse])

    useEffect(() => {
        if (deleteFolderError) {
            toast.error(deleteFolderError?.data || 'Something went wrong');
            dispatch(deleteAudioRecapFolderStateReset())
        }
    }, [deleteFolderError])

    useEffect(() => {
        if (deleteFlashCardSetResponse) {
            toast.success(deleteFlashCardSetResponse?.detail || 'Set deleted successfully');
            dispatch(deleteFlashCardSetStateReset())

            dispatch(
                GetFlashCardsDataApi({
                    search,
                    library: setId || undefined
                })
            );
        }
    }, [deleteFlashCardSetResponse])

    useEffect(() => {
        if (deleteFlashCardSetError) {
            toast.error(deleteFlashCardSetError?.data || 'Something went wrong');
            dispatch(deleteFlashCardSetStateReset())
        }
    }, [deleteFlashCardSetError])

    useEffect(() => {
        if (moveToFolderResponse) {
            toast.success(moveToFolderResponse?.detail || 'Folder moved successfully');
            dispatch(moveToFolderStateReset())

            dispatch(
                GetFlashCardsDataApi({
                    search,
                    library: setId || undefined
                })
            );
        }
    }, [moveToFolderResponse])

    useEffect(() => {
        if (moveToFolderError) {
            toast.error(moveToFolderError?.data || 'Something went wrong');
            dispatch(moveToFolderStateReset())
        }
    }, [moveToFolderError])


    useEffect(() => {
        if (flashCardFoldersResponse) {
            setFolders(flashCardFoldersResponse?.results)
        }
    }, [flashCardFoldersResponse])

    useEffect(() => {
        const result = folders.filter((folder: any) =>
            folder.name.toLowerCase().includes(folderSearch.toLowerCase())
        );
        setFilteredFolders(result)
    }, [folderSearch, folders])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <div className="hstack justify-content-between gap-3">
                                    <div className="hstack gap-2">
                                        <h1>Flashcard</h1>
                                    </div>
                                    <div className="header_action_blk hstack gap-2">
                                        <Link href="/dashboard/flash-cards/create-flash-cards/step-one" className="for_btn_icon primary-btn"><i className="hgi hgi-stroke hgi-plus-sign" /> Create Flashcard Set</Link>
                                    </div>
                                </div>
                                <div className="hstack justify-content-between gap-3 mt-12">
                                    <div className="hstack gap-3">
                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">Viewing Material For:</h2>
                                        {/* <div className="custom_dropdown">
                                            <div className="dropdown">
                                                <button type="button" className="white-outline-btn dropdown-toggle" ref={dropdownRef} data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10">
                                                    {selectedFolders.length === 0
                                                        ? "All Study Library"
                                                        : `Selected (${selectedFolders.length})`}
                                                </button>
                                                <form className="custom_drop_menu dropdown-menu dropdown-menu-end p-4">
                                                    <h3 className="fs-6 fw-semibold mb-10">Your Study Sets</h3>
                                                    <div className="header_search input_field">
                                                        <input type="search" className="form-control primary-lgt-bg" name="search" id="headerSearch" placeholder="Start typing" value={folderSearch}
                                                            onChange={(e) => setFolderSearch(e.target.value)} />
                                                        <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01" /></span>
                                                    </div>
                                                    <div className="mt-3">

                                                        {filteredFolders.length > 0 ? (
                                                            filteredFolders.map((folder: any) => (
                                                                <div className="select_check_list_item" key={folder.id}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="d-none"
                                                                        id={`selectCheck_${folder.id}`}
                                                                        checked={selectedFolders.includes(folder.id)}
                                                                        onChange={() => handleFolderSelect(folder.id)}
                                                                    />
                                                                    <label
                                                                        htmlFor={`selectCheck_${folder.id}`}
                                                                        className="select_check_label"
                                                                    >
                                                                        <span className="select_check_title fw-medium heading-clr">
                                                                            {folder.name}
                                                                        </span>
                                                                        <span className="select_check_box" />
                                                                    </label>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <p className="text-muted mb-0">No folders found</p>
                                                        )}
                                                    </div>

                                                    <div className="my-3">
                                                        <div className="select_check_list_item">
                                                            <input
                                                                type="checkbox"
                                                                className="d-none"
                                                                id="selectCheck_All"
                                                                checked={
                                                                    filteredFolders.length > 0 &&
                                                                    selectedFolders.length === filteredFolders.length
                                                                }
                                                                onChange={handleSelectAll}
                                                            />
                                                            <label
                                                                htmlFor="selectCheck_All"
                                                                className="select_check_label justify-content-start gap-2"
                                                            >
                                                                <span className="select_check_box" />
                                                                <span className="select_check_title fw-medium text-clr">
                                                                    Select All
                                                                </span>
                                                            </label>
                                                        </div>
                                                    </div>


                                                    <button type="submit" className="primary-btn w-100" onClick={handleApply}>Apply</button>
                                                </form>
                                            </div>
                                        </div> */}

                                        <StudyLibraryDropdown path="flash-cards" />
                                    </div>
                                </div>
                            </div>
                        </div>


                        <div className="common_card_wrapper">
                            <p className="text-clr mb-2" style={{ fontSize: "14px" }}>
                                💡 Drag and drop flash cards into folders to organize them
                            </p>
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xxl-4 g-2 g-sm-4">
                                {
                                    flashCardsDataLoading ?

                                        // Show loading spinner while data is being fetched
                                        // <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                        //     <PulseLoader size={25} color="#ff7427" />
                                        // </div >
                                        <>
                                            <AudioRecapSkeleton />
                                            <AudioRecapSkeleton />
                                            <AudioRecapSkeleton />
                                        </>
                                        : flashCardsDataError ?
                                            // Display error message if there is an issue fetching data
                                            <div className='col-12 col-sm-12 col-md-12 col-xl-12 d-flex align-items-center justify-content-center'>
                                                <p className='text-danger'>Something went wrong</p>
                                            </div>
                                            :
                                            <>

                                                <div className="col">
                                                    <button className="grid_card common-outer-card position-relative w-100 h-100" data-bs-toggle="modal" data-bs-target="#createFolder">
                                                        <span className="common_icon_box primary-lgt-bg rounded-50">
                                                            <i className="hgi hgi-stroke hgi-folder-add text-primary" />
                                                        </span>
                                                        <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>Create Folder</h3>
                                                    </button>
                                                </div>
                                            </>}
                            </div>

                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xxl-4 g-2 g-sm-4 mt-0">
                                <>
                                    {
                                        flashCardsDataResponse?.data?.folders && flashCardsDataResponse?.data?.folders?.length > 0 &&
                                        flashCardsDataResponse?.data?.folders?.map((folder: any, index: number) => {
                                            return (

                                                <div className={`col ${dragOverFolderId === folder.id ? "drag-over" : ""}`} key={index} onDragOver={(e) => {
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
                                                    }} >
                                                    <div className="common-outer-card d-block h-100 p-10">
                                                        <div className="library_content_card vstack justify-content-between gap-2">
                                                            <div>
                                                                <div className="library_img_blg common-inner-card hstack justify-content-center position-relative" onClick={() => { router.push(`/dashboard/flash-cards/folder-detail/${folder.id}`) }}>
                                                                    <i className={`hgi hgi-stroke hgi-folder-01 ${folder?.color_code ? '' : 'text-primary'}`} style={{
                                                                        fontSize: 56, color: folder?.color_code
                                                                    }} />
                                                                </div>
                                                                <div className="hstack justify-content-between py-2">
                                                                    <h2 className="mb-0 fs-5 heading-clr fw-medium mb-0">{folder?.name}</h2>
                                                                    <div className="hstack gap-2 justify-content-end dropup">
                                                                        <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                            <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                            </svg>
                                                                        </button>
                                                                        <ul className="dropdown-menu dropdown-menu-end">
                                                                            <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" data-bs-toggle="modal" data-bs-target="#editFolder" onClick={() => handleEdit(folder.id)}><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</button></li>
                                                                            <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleDeleteFolder(folder.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> {deleteFolderLoading ? <PulseLoader color="#ff7427" size={15} /> : 'Delete'}</button></li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    }
                                    {/* {
                                        flashCardsDataResponse?.data?.flashcard_sets && flashCardsDataResponse?.data?.flashcard_sets?.length > 0 &&
                                        flashCardsDataResponse?.data?.flashcard_sets?.map((card, index) => {
                                            return (<div className='col' key={index}
                                                draggable
                                                style={{
                                                    opacity: draggingCardId === card.id ? 0 : 1
                                                }}
                                                onDragStart={(e) => {
                                                    e.dataTransfer.setData("cardId", card.id);

                                                    setTimeout(() => {
                                                        setDraggingCardId(card.id);
                                                    }, 0);
                                                }}
                                                onDragEnd={() => {
                                                    setDraggingCardId(null);
                                                }}
                                            >
                                                <div className="common-outer-card custom-card d-block h-100 p-10">
                                                    <div className="library_content_card vstack justify-content-between gap-2">
                                                        <div>
                                                            <div className="library_img_blg position-relative" onClick={() => router.push(`/dashboard/flash-cards/detail/${card.id}`)}>
                                                                <img src="/assets/images/library-img.png" alt="Library" />
                                                                <span className="library_badge fs-14 rounded-pill d-inline-block">{card?.is_public === false ? '' : 'Public'}</span>
                                                            </div>
                                                            <div className="hstack justify-content-between mb-1">
                                                                <h2 className="mb-0 fs-5 heading-clr fw-medium mb-0">{card?.title}</h2>
                                                                <div className="hstack gap-2 justify-content-end dropup">
                                                                    <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                        <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                            <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                            <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                            <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                        </svg>
                                                                    </button>
                                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                                        <li><Link href={`/dashboard/flash-cards/detail/${card.id}`} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> View</Link></li>
                                                                        <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => { handleDeleteFlashCardSet(card?.id) }}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> Delete</button></li>
                                                                    </ul>
                                                                </div>
                                                            </div>
                                                            <p className="text-clr fs-14 mb-0">{card?.flashcards?.length} Cards</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            )


                                        })
                                    } */}
                                </>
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