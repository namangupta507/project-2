"use client"

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react"
import { AudioRecapFolder, ColorFolderModalValidationErrors, EditColorFolderModalValidationErrors } from "../../../interfaces/Interfaces";
import { CreateFolderAPI } from "@/src/redux/actions/my-library/CreateFolderAction";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { toast } from "react-toastify";
import { createFolderStateReset } from "@/src/redux/slices/my-library/CreateFolderSlice";
import { PuffLoader, PulseLoader } from "react-spinners";
import { GetMaterialsDataApi } from "@/src/redux/actions/notes/GetMaterialsAction";
import { debounce } from "lodash";
import StudyLibraryDropdown from "@/src/components/StudyLibraryDropdown";
import { useSearch } from "../../../context/SearchContext";
import { MoveToFolderAPI } from "@/src/redux/actions/flash-card/MoveToFolderAction";
import { moveToFolderStateReset } from "@/src/redux/slices/flash-card/MoveToFolderSlice";
import NoteMaterialSkeleton from "@/src/components/skeletons/NotesAndMaterialsSkeleton";
import { useMaterialStore } from "@/src/zustand/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { UpdateAudioRecapFolderAPI } from "@/src/redux/actions/audio-recap/EditAudioRecapFolderAction";
import { updateAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/EditAudioRecapFolderSlice";
import Swal from "sweetalert2";
import { DeleteAudioRecapFolderAPI } from "@/src/redux/actions/audio-recap/DeleteAudioRecapFolderAction";
import { deleteAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/DeleteAudioRecapFolderSlice";
import { DeleteMaterialAPI } from "@/src/redux/actions/notes/DeleteMaterialAction";
import { deleteMaterialStateReset } from "@/src/redux/slices/notes/DeleteMaterialSlice";

export default function Page() {
    const router = useRouter();
    const { libraryChanged } = useMaterialStore()
    const { selectedLibraryId: setId } = useLibraryStore()
    const [validationEditErrors, setValidationEditErrors] = useState<EditColorFolderModalValidationErrors>({});
    const { search } = useSearch()
    const dispatch = useDispatch<AppDispatch>()
    const [viewStyle, setViewStyle] = useState(false);
    const [folderName, setFolderName] = useState('');
    const [isPaginating, setIsPaginating] = useState(false);
    const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
    const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
    const [editFolderName, setEditFolderName] = useState('');
    const [editFolderColor, setEditFolderColor] = useState(""); // any default you want
    const [folderColor, setFolderColor] = useState("#ff7427"); // any default you want
    const [materials, setMaterials] = useState<any[]>([]); // store all fetched materials
    const [hasMore, setHasMore] = useState(true);
    const [query, setQuery] = useState({ page: 1, limit: 10 });
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const { response, error, loading } = useSelector((state: RootState) => state.getMaterials)
    const { response: createFolderResponse, loading: createFolderLoading, error: createFolderError } = useSelector((state: RootState) => state.createFolder);
    const [validationErrors, setValidationErrors] = useState<ColorFolderModalValidationErrors>({});
    const { response: moveToFolderResponse, loading: moveToFolderLoading, error: moveToFolderError } = useSelector((state: RootState) => state.moveToFolder);
    const [editData, setEditData] = useState<AudioRecapFolder | null>(null);
    const { response: updateFolderResponse, loading: updateFolderLoading, error: updateFolderError } = useSelector((state: RootState) => state.updateAudioRecapFolder);
    const { response: deleteFolderResponse, loading: deleteFolderLoading, error: deleteFolderError } = useSelector((state: RootState) => state.deleteAudioRecapFolder);
    const { response: deleteMaterialResponse, loading: deleteMaterialLoading, error: deleteMaterialError } = useSelector((state: RootState) => state.deleteMaterial);

    const validateFolderForm = () => {
        const newErrors: ColorFolderModalValidationErrors = {};

        if (!folderName) {
            newErrors.folderName = 'Name is required';
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };

    const handleEdit = async (id: string) => {
        const result = response?.results?.folders?.find((f: any) => f.id === id) || null;
        setEditFolderColor(result?.color_code)
        setEditFolderName(result?.name)
        setEditData(result);
    };

    const fetchMaterials = (page = 1) => {
        dispatch(
            GetMaterialsDataApi({
                page,
                limit: query.limit,
                search,
                library: setId || undefined
            })
        );
    };

    const handleFolderSubmit = async () => {

        if (!validateFolderForm()) return;

        try {
            await dispatch(CreateFolderAPI({ name: folderName, color_code: folderColor }));
        } catch (error: any) {
            toast.error(error?.detail);
        }
    }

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

            await dispatch(UpdateAudioRecapFolderAPI({ name: editFolderName, color_code: editFolderColor }, editData?.id || '', 'notes'))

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
            await dispatch(MoveToFolderAPI({ folder_id: folderId, material_id: cardId }, 'notes'));

            // refresh data
        } catch (error) {
            console.error(error);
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
                    await dispatch(DeleteAudioRecapFolderAPI(id, 'notes'));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });
    }

    const handleDeleteMaterial = async (id: string) => {
        Swal.fire({
            title: 'Are you sure?',
            text: `You want to delete this material?`,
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
                    await dispatch(DeleteMaterialAPI(id));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });
    }

    const parseCustomDate = (dateStr: string): Date | null => {
        if (!dateStr) return null;

        const [datePart, timePart] = dateStr.split(", ");
        const [day, monthShort, year] = datePart.split("-");

        type MonthKeys =
            | "Jan" | "Feb" | "Mar" | "Apr" | "May" | "Jun"
            | "Jul" | "Aug" | "Sep" | "Oct" | "Nov" | "Dec";

        const months: Record<MonthKeys, number> = {
            Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
            Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
        };

        const [hour, minute, modifier] = timePart.split(/[: ]/);

        let h = Number(hour);
        if (modifier === "PM" && h !== 12) h += 12;
        if (modifier === "AM" && h === 12) h = 0;

        return new Date(
            Number(year),
            months[monthShort as MonthKeys],
            Number(day),
            h,
            Number(minute)
        );
    };
    const today = new Date();
    today.setHours(0, 0, 0, 0); // ignore time

    const filteredMaterials = materials?.filter((m) => {
        const createdDate = parseCustomDate(m?.created_at);
        return createdDate && createdDate < today;
    });


    useEffect(() => {
        const modalEl = document.getElementById("createFolder");

        if (!modalEl) return;

        const handleModalClose = () => {
            // clear errors
            setValidationErrors({});

            // clear form fields
            setFolderName("");
            setFolderColor('#ff7427')
        };

        modalEl.addEventListener("hidden.bs.modal", handleModalClose);

        return () => {
            modalEl.removeEventListener("hidden.bs.modal", handleModalClose);
        };
    }, []);

    useEffect(() => {
        if (updateFolderResponse) {
            toast.success("Folder updated successfully");

            dispatch(updateAudioRecapFolderStateReset());
            setValidationEditErrors({});
            setEditData(null)

            dispatch(
                GetMaterialsDataApi({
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
        if (createFolderResponse) {
            toast.success("Folder created successfully");

            dispatch(createFolderStateReset());
            setValidationErrors({});
            setFolderName('');
            setFolderColor('#ff7427')
            // RESET PAGINATION
            setMaterials([]);
            setHasMore(true);
            setQuery({ page: 1, limit: 10 });
            fetchMaterials(1)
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
            setFolderColor('#ff7427')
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
        if (!response?.results) return;
        setIsPaginating(false);
        const newMaterials = response.results.materials || [];

        setMaterials(prev => {
            const map = new Map(prev.map((m: any) => [m.id, m]));

            newMaterials.forEach((m: any) => {
                map.set(m.id, m);
            });

            return Array.from(map.values());
        });

        const totalPages = Math.ceil(response.count / query.limit);
        setHasMore(query.page < totalPages);

    }, [response]);

    // Fetch materials when query changes
    useEffect(() => {
        if (!hasMore) return;

        const fetchMaterials = async () => {
            setIsFetchingMore(true);
            try {
                await dispatch(
                    GetMaterialsDataApi({
                        page: query.page,
                        limit: query.limit,
                        search,
                        library: setId || undefined
                    })
                );
            } finally {
                setIsFetchingMore(false);
            }
        };

        fetchMaterials();
    }, [query.page, search, setId]);

    // Scroll inside the div
    useEffect(() => {
        // debounce the scroll handler
        const handleScroll = debounce(() => {
            if (loading || isFetchingMore || !hasMore) return;

            const scrollTop = window.scrollY;
            const clientHeight = window.innerHeight;
            const scrollHeight = document.documentElement.scrollHeight;

            if (scrollTop + clientHeight >= scrollHeight - 100) {
                if (!isPaginating && response?.next) {
                    setIsPaginating(true);
                    setQuery(prev => ({ ...prev, page: prev.page + 1 }));
                } else {
                    setHasMore(false);
                }
            }
        }, 200);

        // listen to window scroll
        window.addEventListener("scroll", handleScroll);

        // cleanup
        return () => window.removeEventListener("scroll", handleScroll);
    }, [hasMore, loading, isFetchingMore]);


    useEffect(() => {
        if (!search) return;
        // when search changes
        setMaterials([]);        // clear old data
        setHasMore(true);        // allow fetching again
        setQuery({ page: 1, limit: 10 }); // reset pagination
    }, [search]);

    useEffect(() => {
        if (moveToFolderResponse) {
            toast.success(moveToFolderResponse?.detail || 'Folder moved successfully');
            dispatch(moveToFolderStateReset())
            // setMaterials([]);        // clear old data
            setHasMore(true);        // allow fetching again
            setQuery({ page: 1, limit: 10 }); // reset pagination
            fetchMaterials(1)
        }
    }, [moveToFolderResponse])

    useEffect(() => {
        if (moveToFolderError) {
            toast.error(moveToFolderError?.data || 'Something went wrong');
            dispatch(moveToFolderStateReset())
        }
    }, [moveToFolderError])

    useEffect(() => {
        const hasPending = materials.some(m => m.status === "pending");

        if (!hasPending || !setId) return;

        const interval = setInterval(() => {
            dispatch(
                GetMaterialsDataApi({
                    page: query.page,   // 🔥 use current page
                    limit: query.limit,
                    search,
                    library: setId
                })
            );
        }, 15000);

        return () => clearInterval(interval);
    }, [materials, setId, search, query.limit, query.page]);

    useEffect(() => {
        if (deleteFolderResponse) {
            toast.success(deleteFolderResponse?.detail || 'Folder deleted successfully');
            dispatch(deleteAudioRecapFolderStateReset())

            dispatch(
                GetMaterialsDataApi({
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
        if (deleteMaterialResponse) {
            toast.success(deleteMaterialResponse?.detail || 'Material deleted successfully');
            dispatch(deleteMaterialStateReset())

            // ✅ CLEAR OLD DATA
            setMaterials([]);

            dispatch(
                GetMaterialsDataApi({
                    search,
                    library: setId || undefined
                })
            );
        }
    }, [deleteMaterialResponse])

    useEffect(() => {
        if (deleteMaterialError) {
            toast.error(deleteMaterialError?.data || 'Something went wrong');
            dispatch(deleteMaterialStateReset())
        }
    }, [deleteMaterialError])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <div className="hstack justify-content-between gap-2">
                                    <h1>Notes</h1>
                                    {/* <div className="header_action_blk hstack gap-2">
                                        <button className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-upload-06" /> Share</button>
                                    </div> */}
                                </div>
                                <div className="hstack justify-content-between gap-3 mt-20">
                                    <div className="hstack flex-wrap gap-3">
                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">Viewing Material For:</h2>
                                        {/* <div className="custom_dropdown">
                                            <div className="dropdown">
                                                <button type="button" className="white-outline-btn dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10">
                                                    All Study Library
                                                </button>
                                                <form className="custom_drop_menu dropdown-menu dropdown-menu-end p-4">
                                                    <h3 className="fs-6 fw-semibold mb-10">Your Study Library</h3>
                                                    <div className="header_search input_field">
                                                        <input type="search" className="form-control primary-lgt-bg" name="search" id="headerSearch" placeholder="Start typing" />
                                                        <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01" /></span>
                                                    </div>
                                                    <div className="mt-3">
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_1" />
                                                            <label htmlFor="selectCheck_1" className="select_check_label">
                                                                <span className="select_check_title fw-medium heading-clr">Pharmacology</span>
                                                                <span className="select_check_box" />
                                                            </label>
                                                        </div>
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_2" />
                                                            <label htmlFor="selectCheck_2" className="select_check_label">
                                                                <span className="select_check_title fw-medium heading-clr">Youtube Video</span>
                                                                <span className="select_check_box" />
                                                            </label>
                                                        </div>
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_3" />
                                                            <label htmlFor="selectCheck_3" className="select_check_label">
                                                                <span className="select_check_title fw-medium heading-clr">Nursing notes</span>
                                                                <span className="select_check_box" />
                                                            </label>
                                                        </div>
                                                    </div>
                                                </form>
                                            </div>
                                        </div> */}
                                        <StudyLibraryDropdown path="notes" />
                                    </div>
                                    {/* <button className="dots_element_btn">
                                        <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </button> */}
                                </div>
                                <div className="hstack justify-content-between flex-wrap gap-3 mt-20">
                                    <p className="text-clr mb-2" style={{ fontSize: "14px" }}>
                                        💡 Drag and drop materials into folders to organize them
                                    </p>
                                    <div className="hstack gap-3">
                                        {/* <div className="custom_dropdown">
                                            <div className="dropdown">
                                                <button type="button" className="white-outline-btn dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10">
                                                    All Types
                                                </button>
                                                <form className="custom_drop_menu dropdown-menu dropdown-menu-start p-4">
                                                    <h3 className="fs-6 fw-semibold mb-10">List of Types</h3>
                                                    <div className="header_search input_field">
                                                        <input type="search" className="form-control primary-lgt-bg" name="search" id="headerSearch" placeholder="Start typing" />
                                                        <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01" /></span>
                                                    </div>
                                                    <div className="mt-3">
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_1" />
                                                            <label htmlFor="selectCheck_1" className="select_check_label">
                                                                <span className="select_check_title fw-medium heading-clr">Type Pharmacology</span>
                                                                <span className="select_check_box" />
                                                            </label>
                                                        </div>
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_2" />
                                                            <label htmlFor="selectCheck_2" className="select_check_label">
                                                                <span className="select_check_title fw-medium heading-clr">Youtube Video Type</span>
                                                                <span className="select_check_box" />
                                                            </label>
                                                        </div>
                                                    </div>
                                                </form>
                                            </div>
                                        </div> */}
                                    </div>
                                    <div className="layout_btn_blk hstack">
                                        <button className={`layout_element_btn grid_btn ${viewStyle ? '' : 'active'}`} id="gridBtn" onClick={() => setViewStyle(prev => !prev)}><i className="hgi hgi-stroke hgi-grid-view" /></button>
                                        <button className={`layout_element_btn list_btn ${viewStyle ? 'active' : ''}`} id="listBtn" onClick={() => setViewStyle(true)}><i className="hgi hgi-stroke hgi-left-to-right-list-bullet" /></button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={`common_card_wrapper layout_wrapper ${viewStyle ? 'list_layout' : ''}`}>

                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 row-cols-xxl-5 g-2 g-sm-4">
                                {loading && materials.length === 0
                                    ? (
                                        // Show loading spinner while data is being fetched
                                        // <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                        //     <PulseLoader size={25} color="#ff7427" />
                                        // </div >
                                        <>
                                            <NoteMaterialSkeleton />
                                            <NoteMaterialSkeleton />
                                            <NoteMaterialSkeleton />
                                        </>
                                    ) : error ? (
                                        // Display error message if there is an issue fetching data
                                        <div className='col col-12 col-sm-12 col-md-12 col=lg-12 col=xl-12 d-flex align-items-center justify-content-center'>
                                            <p className='text-danger'>Something went wrong</p>
                                        </div>
                                    ) : (<>
                                        {/* <div className="col">

                                            <Link href="/dashboard/notes/add-materials" className={`common-outer-card position-relative ${viewStyle ? 'list_card' : 'grid_card'}`} onClick={() => localStorage.setItem('addFrom', 'notes')}>
                                                <span className="common_icon_box primary-lgt-bg rounded-50">
                                                    <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#FF7427" />
                                                    </svg>
                                                </span>
                                                <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>Add Material</h3>
                                            </Link>
                                        </div> */}
                                        <div className="col">
                                            <button className={`common-outer-card position-relative w-100 ${viewStyle ? 'list_card' : 'grid_card'}`} data-bs-toggle="modal" data-bs-target="#createFolder">
                                                <span className="common_icon_box primary-lgt-bg rounded-50">
                                                    <i className="hgi hgi-stroke hgi-folder-add text-primary" />
                                                </span>
                                                <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>Create Folder</h3>
                                            </button>
                                        </div>

                                    </>)}
                            </div>
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 row-cols-xxl-5 g-2 g-sm-4 mt-3">
                                {(materials.length > 0 || (response?.results?.folders && response?.results?.folders?.length > 0)) && (
                                    <>
                                        {
                                            response?.results?.folders && response?.results?.folders?.length > 0 && response?.results?.folders?.map((folder, index) => {
                                                return (
                                                    <div className={`col ${dragOverFolderId === folder.id ? "drag-over" : ""}`} key={index} onDragOver={(e) => {
                                                        e.preventDefault();
                                                        setDragOverFolderId(folder.id);
                                                    }}
                                                        onDragLeave={() => {
                                                            setDragOverFolderId(null);
                                                        }}
                                                        onDrop={(e) => {
                                                            const cardId = e.dataTransfer.getData("selectedF");
                                                            handleDrop(cardId, folder.id);
                                                            setDragOverFolderId(null);
                                                        }}

                                                    >
                                                        <div className={`common-outer-card position-relative ${viewStyle ? 'list_card' : 'grid_card'}`} >
                                                            <span className="common_icon_box" onClick={() => router.push(`/dashboard/notes/folder-detail/${folder.id}`)}>
                                                                <i className={`hgi hgi-stroke hgi-folder-01 ${folder?.color_code ? '' : 'text-primary'}`} style={{
                                                                    fontSize: 56, color: folder?.color_code
                                                                }} />
                                                            </span>
                                                            <div>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>{folder?.name}</h3>
                                                                {/* <p className="list_card_date fs-14 text-clr fw-medium mb-0">{m?.created_at.split(',').slice(0, 2).join(',')}</p> */}
                                                            </div>
                                                            <div className="grid_card_position hstack gap-2 justify-content-end ms-auto dropup">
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
                                                )
                                            })
                                        }
                                        {
                                            filteredMaterials?.map((m, index) => {
                                                return (
                                                    <div className="col" key={index} draggable={m?.status !== "pending"}
                                                        style={{
                                                            opacity: draggingCardId === m.id ? 0 : 1,
                                                        }}
                                                        onDragStart={(e) => {
                                                            if (m?.status === "pending") {
                                                                e.preventDefault();
                                                                return;
                                                            }

                                                            e.dataTransfer.setData("cardId", m.id);

                                                            setTimeout(() => {
                                                                setDraggingCardId(m.id);
                                                            }, 0);
                                                        }}
                                                        onDragEnd={() => {
                                                            setDraggingCardId(null);
                                                        }}
                                                    >
                                                        <div className={`common-outer-card position-relative ${viewStyle ? 'list_card' : 'grid_card'} ${m?.status === "pending" ? "pending-card" : "custom-card"
                                                            }`}
                                                        >
                                                            {/* Overlay when pending */}
                                                            {m?.status === "pending" && (
                                                                <div className="upload-overlay">
                                                                    <div className="d-flex flex-column align-items-center gap-2">
                                                                        <PuffLoader size={15} color="#000000" />
                                                                        <span>Uploading...</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            <span className="common_icon_box primary-lgt-bg rounded-50" onClick={
                                                                m?.status !== "pending"
                                                                    ? () => router.push(`/dashboard/notes/material-detail/${m?.id}`)
                                                                    : undefined
                                                            }>
                                                                <svg width={36} height={39} viewBox="0 0 36 39" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                    <path d="M8.25 19.25C7.88533 19.25 7.53559 19.3949 7.27773 19.6527C7.01987 19.9106 6.875 20.2603 6.875 20.625V27.5C6.875 27.8647 7.01987 28.2144 7.27773 28.4723C7.53559 28.7301 7.88533 28.875 8.25 28.875C8.61467 28.875 8.96441 28.7301 9.22227 28.4723C9.48013 28.2144 9.625 27.8647 9.625 27.5V26.125H10.3125C11.2242 26.125 12.0985 25.7628 12.7432 25.1182C13.3878 24.4735 13.75 23.5992 13.75 22.6875C13.75 21.7758 13.3878 20.9015 12.7432 20.2568C12.0985 19.6122 11.2242 19.25 10.3125 19.25H8.25ZM10.3125 23.375H9.625V22H10.3125C10.4948 22 10.6697 22.0724 10.7986 22.2014C10.9276 22.3303 11 22.5052 11 22.6875C11 22.8698 10.9276 23.0447 10.7986 23.1736C10.6697 23.3026 10.4948 23.375 10.3125 23.375ZM15.125 20.625C15.125 20.2603 15.2699 19.9106 15.5277 19.6527C15.7856 19.3949 16.1353 19.25 16.5 19.25H17.1875C18.4639 19.25 19.6879 19.757 20.5905 20.6595C21.493 21.5621 22 22.7861 22 24.0625C22 25.3389 21.493 26.5629 20.5905 27.4655C19.6879 28.368 18.4639 28.875 17.1875 28.875H16.5C16.1353 28.875 15.7856 28.7301 15.5277 28.4723C15.2699 28.2144 15.125 27.8647 15.125 27.5V20.625ZM17.875 26.0081C18.2779 25.8664 18.6268 25.6031 18.8737 25.2546C19.1205 24.9061 19.2531 24.4896 19.2531 24.0625C19.2531 23.6354 19.1205 23.2189 18.8737 22.8704C18.6268 22.5219 18.2779 22.2586 17.875 22.1169V26.0081ZM23.375 27.5V20.625C23.375 20.2603 23.5199 19.9106 23.7777 19.6527C24.0356 19.3949 24.3853 19.25 24.75 19.25H28.875C29.2397 19.25 29.5894 19.3949 29.8473 19.6527C30.1051 19.9106 30.25 20.2603 30.25 20.625C30.25 20.9897 30.1051 21.3394 29.8473 21.5973C29.5894 21.8551 29.2397 22 28.875 22H26.125V23.375H28.875C29.2397 23.375 29.5894 23.5199 29.8473 23.7777C30.1051 24.0356 30.25 24.3853 30.25 24.75C30.25 25.1147 30.1051 25.4644 29.8473 25.7223C29.5894 25.9801 29.2397 26.125 28.875 26.125H26.125V27.5C26.125 27.8647 25.9801 28.2144 25.7223 28.4723C25.4644 28.7301 25.1147 28.875 24.75 28.875C24.3853 28.875 24.0356 28.7301 23.7777 28.4723C23.5199 28.2144 23.375 27.8647 23.375 27.5ZM19.25 9.625V0H6.875C5.78098 0 4.73177 0.434597 3.95818 1.20818C3.1846 1.98177 2.75 3.03098 2.75 4.125V15.125C2.02065 15.125 1.32118 15.4147 0.805456 15.9305C0.289731 16.4462 0 17.1457 0 17.875V30.25C0 30.9793 0.289731 31.6788 0.805456 32.1945C1.32118 32.7103 2.02065 33 2.75 33V34.375C2.75 35.469 3.1846 36.5182 3.95818 37.2918C4.73177 38.0654 5.78098 38.5 6.875 38.5H28.875C29.969 38.5 31.0182 38.0654 31.7918 37.2918C32.5654 36.5182 33 35.469 33 34.375V33C33.7293 33 34.4288 32.7103 34.9445 32.1945C35.4603 31.6788 35.75 30.9793 35.75 30.25V17.875C35.75 17.1457 35.4603 16.4462 34.9445 15.9305C34.4288 15.4147 33.7293 15.125 33 15.125V13.75H23.375C22.281 13.75 21.2318 13.3154 20.4582 12.5418C19.6846 11.7682 19.25 10.719 19.25 9.625ZM33 17.875V30.25H2.75V17.875H33ZM22 9.625V0.160875C22.6718 0.353852 23.2836 0.714383 23.7779 1.20862L31.7914 9.22213C32.2856 9.71641 32.6461 10.3282 32.8391 11H23.375C23.0103 11 22.6606 10.8551 22.4027 10.5973C22.1449 10.3394 22 9.98967 22 9.625Z" fill="#FF7528" />
                                                                </svg>
                                                            </span>
                                                            <div>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>{m?.note_name}</h3>
                                                                <p className="list_card_date fs-14 text-clr fw-medium mb-0">{m?.created_at.split(',').slice(0, 2).join(',')}</p>
                                                            </div>
                                                            {/* {m?.status === 'pending' && <PuffLoader color="#000000" size={12} />} */}
                                                            <div className="grid_card_position hstack gap-2 justify-content-end ms-auto dropup">

                                                                <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                    <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                        <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                        <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                        <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                    </svg>
                                                                </button>
                                                                <ul className="dropdown-menu dropdown-menu-end">
                                                                    {/* <li><a href="edit-library.html" className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</a></li> */}
                                                                    {/* <li><Link href={`/dashboard/notes/material-detail/${m?.id}`} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> View</Link></li> */}
                                                                    <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleDeleteMaterial(m?.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" />{deleteMaterialLoading ? <PulseLoader color="#ff7427" size={15} /> : 'Delete'}</button></li>
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })
                                        }
                                    </>
                                )
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Create New Folder Modal */}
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

        </section >


    )
}