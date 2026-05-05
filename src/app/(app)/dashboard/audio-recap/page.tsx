"use client"

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AudioRecapFolder, ColorFolderModalValidationErrors, EditColorFolderModalValidationErrors } from "../../../interfaces/Interfaces";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { CreateFolderAPI } from "@/src/redux/actions/my-library/CreateFolderAction";
import { toast } from "react-toastify";
import { createFolderStateReset } from "@/src/redux/slices/my-library/CreateFolderSlice";
import { PuffLoader, PulseLoader } from "react-spinners";
import { GetAudioRecapDataApi } from "@/src/redux/actions/audio-recap/GetAudioRecapAction";
import { useMaterialStore } from "@/src/zustand/store";
import Swal from "sweetalert2";
import { DeleteAudioRecapFolderAPI } from "@/src/redux/actions/audio-recap/DeleteAudioRecapFolderAction";
import { deleteAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/DeleteAudioRecapFolderSlice";
import { useSearch } from "../../../context/SearchContext";
import { DeleteAudioRecapAPI } from "@/src/redux/actions/audio-recap/DeleteAudioRecapAction";
import { deleteAudioRecapStateReset } from "@/src/redux/slices/audio-recap/DeleteAudioRecapSlice";
import { UpdateAudioRecapFolderAPI } from "@/src/redux/actions/audio-recap/EditAudioRecapFolderAction";
import { updateAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/EditAudioRecapFolderSlice";
import { getRecapImage } from "@/src/lib/constants";
import StudyLibraryDropdown from "@/src/components/StudyLibraryDropdown";
import AudioRecapSkeleton from "@/src/components/skeletons/AudioRecapSkeleton";
import { MoveToFolderAPI } from "@/src/redux/actions/flash-card/MoveToFolderAction";
import { moveToFolderStateReset } from "@/src/redux/slices/flash-card/MoveToFolderSlice";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useRouter } from "next/navigation";

export default function Page() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    // const [setId, setSetId] = useState('')
    const [folderColor, setFolderColor] = useState("#ff7427"); // any default you want
    const [editFolderColor, setEditFolderColor] = useState(""); // any default you want
    const [validationErrors, setValidationErrors] = useState<ColorFolderModalValidationErrors>({});
    const [validationEditErrors, setValidationEditErrors] = useState<EditColorFolderModalValidationErrors>({});
    const {
        clearMaterialId,
        clearFromPath,
        clearAudioTopic,
        clearTheme,
        clearWebSearch,
    } = useMaterialStore()
    const { selectedLibraryId: setId } = useLibraryStore()
    const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
    const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
    const [editData, setEditData] = useState<AudioRecapFolder | null>(null);
    const { search } = useSearch();
    const [folderName, setFolderName] = useState('');
    const [editFolderName, setEditFolderName] = useState('');
    const { response: createFolderResponse, loading: createFolderLoading, error: createFolderError } = useSelector((state: RootState) => state.createFolder);

    const { response: moveToFolderResponse, loading: moveToFolderLoading, error: moveToFolderError } = useSelector((state: RootState) => state.moveToFolder);
    const { response: audioRecapDataResponse, loading: audioRecapDataLoading, error: audioRecapDataError } = useSelector((state: RootState) => state.getAudioRecap);
    const { response: deleteFolderResponse, loading: deleteFolderLoading, error: deleteFolderError } = useSelector((state: RootState) => state.deleteAudioRecapFolder);
    const { response: deleteAudioRecapResponse, loading: deleteAudioRecapLoading, error: deleteAudioRecapError } = useSelector((state: RootState) => state.deleteAudioRecap);
    const { response: updateAudioRecapFolderResponse, loading: updateAudioRecapFolderLoading, error: updateAudioRecapFolderError } = useSelector((state: RootState) => state.updateAudioRecapFolder);
    // For backend: "" = all, "id" = one selected
    const [selectedLibrary, setSelectedLibrary] = useState<string | "">("");

    // For frontend: track which checkboxes appear checked
    const [checkedLibraries, setCheckedLibraries] = useState<string[]>([]);
    const dropdownRef = useRef<HTMLButtonElement>(null)

    const handleToggleLibrary = (id: string) => {
        setSelectedLibrary(id); // send this to backend
        setCheckedLibraries([id]); // only this library appears checked
    };

    const handleSelectAll = () => {
        setSelectedLibrary(""); // send "" to backend
        if (audioRecapDataResponse?.data?.libraries) {
            setCheckedLibraries(audioRecapDataResponse.data.libraries.map(lib => lib.id)); // visually check all
        }
    };

    const handleDrop = (cardId: string, folderId: string) => {
        if (!cardId || !folderId) {
            toast.error('folder does not exits')
            return
        }

        console.log("Move card:", cardId, "to folder:", folderId);

        // 🔥 Call your API here
        moveAudioRecapToFolder(cardId, folderId);
    }

    const moveAudioRecapToFolder = async (cardId: string, folderId: string) => {
        try {
            await dispatch(MoveToFolderAPI({ folder_id: folderId, recap_id: cardId }, "audio"))

            // refresh data
        } catch (error) {
            console.error(error);
        }
    };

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
            await dispatch(CreateFolderAPI({ name: folderName, color_code: folderColor, library: setId }, 'audio-recap'));
        } catch (error: any) {
            toast.error(error?.detail);
        }
    }

    const handleFilter = async (e: React.FormEvent) => {
        e.preventDefault(); // prevent default form submission

        try {
            await dispatch(GetAudioRecapDataApi(selectedLibrary || ""));

            // Close the dropdown after Apply
            const dropdownEl = dropdownRef.current;
            if (dropdownEl) {
                const bootstrap = (window as any).bootstrap;
                const dropdownInstance = bootstrap.Dropdown.getInstance(dropdownEl) ||
                    new bootstrap.Dropdown(dropdownEl);
                dropdownInstance.hide();
            }
        } catch (error) {
            console.log(error);
        }
    };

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
                    await dispatch(DeleteAudioRecapFolderAPI(id));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });

    }
    const handleDeleteAudioRecap = async (id: string) => {
        Swal.fire({
            title: 'Are you sure?',
            text: `You want to delete this audio recap?`,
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
                    await dispatch(DeleteAudioRecapAPI(id));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });
    }

    const handleEdit = async (id: string) => {
        const result = audioRecapDataResponse?.data?.folders?.find(f => f.id === id) || null;
        setEditData(result);
    };

    const handleEditFolder = async () => {
        try {
            if (!validateEditFolderForm()) return;

            await dispatch(UpdateAudioRecapFolderAPI({ name: editFolderName, color_code: editFolderColor }, editData?.id || ''))

        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        if (deleteFolderResponse) {
            toast.success(deleteFolderResponse?.detail);
            dispatch(deleteAudioRecapFolderStateReset())
            dispatch(GetAudioRecapDataApi(setId || ''))
            clearMaterialId()
            clearFromPath()
            clearAudioTopic();
            clearTheme();
            clearWebSearch()
            setSelectedLibrary('');
            setCheckedLibraries([])
        }
    }, [deleteFolderResponse])

    useEffect(() => {
        if (deleteFolderError) {
            toast.error(deleteFolderError?.data);
            dispatch(deleteAudioRecapFolderStateReset())
        }
    }, [deleteFolderError])

    useEffect(() => {
        if (deleteAudioRecapResponse) {
            toast.success(deleteAudioRecapResponse?.detail);
            dispatch(deleteAudioRecapStateReset())
            dispatch(GetAudioRecapDataApi(setId || ''))
            clearMaterialId()
            clearFromPath()
            clearAudioTopic();
            clearTheme();
            clearWebSearch()
            setSelectedLibrary('');
            setCheckedLibraries([])
        }
    }, [deleteAudioRecapResponse])

    useEffect(() => {
        if (deleteAudioRecapError) {
            toast.error(deleteAudioRecapError?.data);
            dispatch(deleteAudioRecapStateReset())
        }
    }, [deleteAudioRecapError])

    useEffect(() => {
        if (updateAudioRecapFolderResponse) {
            toast.success(updateAudioRecapFolderResponse?.detail);
            dispatch(updateAudioRecapFolderStateReset())
            setEditData(null)
            dispatch(GetAudioRecapDataApi(setId || ''))
            clearMaterialId()
            clearFromPath()
            clearAudioTopic();
            clearTheme();
            clearWebSearch()
            setSelectedLibrary('');
            setCheckedLibraries([])
            const modalEl = document.getElementById("editFolder");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [updateAudioRecapFolderResponse])

    useEffect(() => {
        if (updateAudioRecapFolderError) {
            toast.error(updateAudioRecapFolderError?.data);
            dispatch(updateAudioRecapFolderStateReset())
        }
    }, [updateAudioRecapFolderError])

    useEffect(() => {
        if (createFolderResponse?.data) {
            toast.success("Folder created successfully");

            dispatch(createFolderStateReset());
            setValidationErrors({});
            setFolderName('');
            setFolderColor('#ff7427');
            dispatch(GetAudioRecapDataApi(setId || ''))
            clearMaterialId()
            clearFromPath()
            clearAudioTopic();
            clearTheme();
            clearWebSearch()
            setSelectedLibrary('');
            setCheckedLibraries([])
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
        const dropdownEl = document.getElementById("libraryDropdown");
        if (!dropdownEl) return;

        const handleShow = () => {
            setSelectedLibrary('');
            setCheckedLibraries([])
            dispatch(GetAudioRecapDataApi(setId || ''));
        };

        dropdownEl.addEventListener("show.bs.dropdown", handleShow);

        return () => {
            dropdownEl.removeEventListener("show.bs.dropdown", handleShow);
        };
    }, []);

    useEffect(() => {
        if (!setId) return;

        const timer = setTimeout(() => {
            dispatch(GetAudioRecapDataApi(setId, search));
        }, 400);

        return () => clearTimeout(timer);
    }, [setId, search]);

    useEffect(() => {
        setEditFolderName(editData?.name || '')
        setEditFolderColor(editData?.color_code || '')
    }, [editData])

    useEffect(() => {
        if (!setId) return;

        const hasPendingRecap =
            audioRecapDataResponse?.data?.recaps?.some(
                (recap: any) => recap.status === "pending"
            );

        if (!hasPendingRecap) return;

        const interval = setInterval(() => {
            dispatch(GetAudioRecapDataApi(setId, search));
        }, 15000);

        return () => clearInterval(interval);

    }, [audioRecapDataResponse, setId, search]);

    useEffect(() => {
        if (moveToFolderResponse) {
            toast.success(moveToFolderResponse?.detail || 'Folder moved successfully');
            dispatch(moveToFolderStateReset())
            dispatch(GetAudioRecapDataApi(setId || ''))
            clearMaterialId()
            clearFromPath()
            clearAudioTopic();
            clearTheme();
            clearWebSearch()
            setSelectedLibrary('');
            setCheckedLibraries([])
        }
    }, [moveToFolderResponse])

    useEffect(() => {
        if (moveToFolderError) {
            toast.error(moveToFolderError?.data || 'Something went wrong');
            dispatch(moveToFolderStateReset())
        }
    }, [moveToFolderError])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <div className="hstack justify-content-between gap-3">
                                    <div className="hstack gap-2">
                                        <h1>Audio Recap</h1>
                                    </div>
                                    <div className="header_action_blk hstack gap-2">
                                        <Link href="/dashboard/audio-recap/generate-audio-recap" className="for_btn_icon primary-btn"><i className="hgi hgi-stroke hgi-plus-sign" /> Generate Audio Recap</Link>
                                    </div>
                                </div>
                                <div className="hstack justify-content-between gap-3 mt-12">
                                    <div className="hstack gap-3">
                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">Viewing Audio Recap for:</h2>
                                        <StudyLibraryDropdown path='audio' />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <p className="text-clr mb-2" style={{ fontSize: "14px" }}>
                                💡 Drag and drop audio recaps into folders to organize them
                            </p>
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xxl-4 g-2 g-sm-4">
                                {
                                    audioRecapDataLoading
                                        ? (
                                            // Show loading spinner while data is being fetched
                                            // <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                            //     <PulseLoader size={25} color="#ff7427" />
                                            // </div >
                                            <>
                                                <AudioRecapSkeleton />
                                                <AudioRecapSkeleton />
                                                <AudioRecapSkeleton />
                                            </>
                                        ) : audioRecapDataError ? (
                                            // Display error message if there is an issue fetching data
                                            <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center'>
                                                <p className='text-danger'>Something went wrong</p>
                                            </div>
                                        ) :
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
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xxl-4 g-2 g-sm-4 mt-3">
                                {
                                    audioRecapDataResponse?.data?.folders && audioRecapDataResponse?.data?.folders?.length > 0 && audioRecapDataResponse?.data?.folders?.map((folder, index) => {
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
                                                }}
                                            >
                                                <div className="common-outer-card d-block h-100 p-10">
                                                    <div className="library_content_card vstack justify-content-between gap-2">
                                                        <div>
                                                            <div className="library_img_blg common-inner-card hstack justify-content-center position-relative" onClick={() => router.push(`/dashboard/audio-recap/folder-detail/${folder.id}`)}>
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
                                                                        <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleEdit(folder?.id)} data-bs-toggle="modal" data-bs-target="#editFolder"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</button></li>
                                                                        <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleDeleteFolder(folder?.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" />{deleteFolderLoading ? <PulseLoader color="#000000" size={5} /> : ' Delete'}</button></li>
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

                            </div>
                        </div>
                    </div>
                </div>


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
                </div >

                {/* Edit folder Modal */}
                < div className="modal fade" id="editFolder" tabIndex={- 1} aria-labelledby="editFolderLabel" aria-hidden="true" >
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
                                <button type="button" className="primary-btn w-100 m-0" onClick={handleEditFolder}>{updateAudioRecapFolderLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create'}</button>
                            </div>
                        </div>
                    </div>
                </div >
            </div >

        </section >

    )
}