"use client";

import { GetMyLibraryApi } from "@/src/redux/actions/my-library/GetLibraryAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";
import { FolderModalValidationErrors, LibraryModalValidationErrors } from "../../../interfaces/Interfaces";
import { CreateFolderAPI } from "@/src/redux/actions/my-library/CreateFolderAction";
import { createFolderStateReset } from "@/src/redux/slices/my-library/CreateFolderSlice";
import { CreateLibraryAPI } from "@/src/redux/actions/my-library/CreateLibraryAction";
import { createLibraryStateReset } from "@/src/redux/slices/my-library/CreateLibrarySlice";
import { DeleteLibraryAPI } from "@/src/redux/actions/my-library/DeleteLibraryAction";
import { deleteLibraryStateReset } from "@/src/redux/slices/my-library/DeleteLibrarySlice";
import Link from "next/link";
import { DeleteFolderAPI } from "@/src/redux/actions/my-library/DeleteFolderAction";
import { deleteFolderStateReset } from "@/src/redux/slices/my-library/DeleteFolderSlice";
import Swal from "sweetalert2";
import { useSearch } from "../../../context/SearchContext";
import { getDisplayLibraryImage, getLibraryImage } from "@/src/lib/constants";
import { LibraryCardSkeleton } from "@/src/components/skeletons/LibraryCardSkeleton";
import { GetAllLibrariesApi } from "@/src/redux/actions/my-library/GetAllLibrariesAction";

export default function LibraryPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { response, error, loading } = useSelector((state: RootState) => state.myLibrary);
  const { response: createFolderResponse, loading: createFolderLoading, error: createFolderError } = useSelector((state: RootState) => state.createFolder);
  const { response: createLibraryResponse, loading: createLibraryLoading, error: createLibraryError } = useSelector((state: RootState) => state.createLibrary);
  const { response: deleteLibraryResponse, loading: deleteLibraryLoading, error: deleteLibraryError } = useSelector((state: RootState) => state.deleteLibrary);
  const { response: deleteFolderResponse, loading: deleteFolderLoading, error: deleteFolderError } = useSelector((state: RootState) => state.deleteFolder);
  const [libraryName, setLibraryName] = useState('');
  const [libraryDescription, setLibraryDescription] = useState('');
  const { search } = useSearch();

  const [folderName, setFolderName] = useState('');
  const [folderDescription, setFolderDescription] = useState('');
  const [sort, setSort] = useState("");

  const [validationErrors, setValidationErrors] = useState<FolderModalValidationErrors>({});
  const [libraryValidationErrors, setLibraryValidationErrors] = useState<LibraryModalValidationErrors>({});

  const validateFolderForm = () => {
    const newErrors: FolderModalValidationErrors = {};

    if (!folderName) {
      newErrors.folderName = 'Name is required';
    }
    if (!folderDescription) {
      newErrors.folderDescription = 'Description is required';
    }

    setValidationErrors(newErrors);

    return Object.keys(newErrors).length === 0; // returns true if no errors
  };

  const validateLibraryForm = () => {
    const newErrors: LibraryModalValidationErrors = {};

    if (!libraryName) {
      newErrors.libraryName = 'Name is required';
    }
    if (!libraryDescription) {
      newErrors.libraryDescription = 'Description is required';
    }

    setLibraryValidationErrors(newErrors);

    return Object.keys(newErrors).length === 0; // returns true if no errors
  };

  const handleFolderSubmit = async () => {

    if (!validateFolderForm()) return;

    try {
      await dispatch(CreateFolderAPI({ name: folderName, description: folderDescription }));
    } catch (error: any) {
      toast.error(error?.detail);
    }
  }

  const handleLibrarySubmit = async () => {

    if (!validateLibraryForm()) return;

    try {
      await dispatch(CreateLibraryAPI({ title: libraryName, description: libraryDescription }));
    } catch (error: any) {
      toast.error(error?.detail);
    }
  }

  const handleLibraryDeletion = async (id: string) => {
    Swal.fire({
      title: 'Are you sure?',
      text: `You want to delete this library?`,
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
          await dispatch(DeleteLibraryAPI(id));

        } catch (error: any) {
          Swal.fire(error?.detail);
        }
      }
    });
  }

  const handleFolderDeletion = async (id: string) => {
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
          await dispatch(DeleteFolderAPI(id));

        } catch (error: any) {
          Swal.fire(error?.detail);
        }
      }
    });
  }

  useEffect(() => {
    const modalEl = document.getElementById("createFolder");

    if (!modalEl) return;

    const handleModalClose = () => {
      // clear errors
      setValidationErrors({});

      // clear form fields
      setFolderName("");
      setFolderDescription("");
    };

    modalEl.addEventListener("hidden.bs.modal", handleModalClose);

    return () => {
      modalEl.removeEventListener("hidden.bs.modal", handleModalClose);
    };
  }, []);

  useEffect(() => {
    const modalEl = document.getElementById("createLibrary");

    if (!modalEl) return;

    const handleModalClose = () => {
      // clear errors
      setLibraryValidationErrors({});

      // clear form fields
      setLibraryName("");
      setLibraryDescription("");
    };

    modalEl.addEventListener("hidden.bs.modal", handleModalClose);

    return () => {
      modalEl.removeEventListener("hidden.bs.modal", handleModalClose);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(GetMyLibraryApi(search, sort));
    }, 400);

    return () => clearTimeout(timer);
  }, [search, sort])

  useEffect(() => {
    if (createFolderResponse?.data) {
      toast.success("Folder created successfully");

      dispatch(createFolderStateReset());
      setValidationErrors({});
      setFolderName('');
      setFolderDescription('');
      dispatch(GetMyLibraryApi(search, sort));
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
      setFolderDescription('');
      dispatch(GetMyLibraryApi(search, sort));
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
    if (createLibraryResponse?.data) {
      toast.success("Library created successfully");
      dispatch(GetMyLibraryApi());
      dispatch(createLibraryStateReset());
      setLibraryValidationErrors({});
      setLibraryName('');
      setLibraryDescription('');
      dispatch(GetAllLibrariesApi())
      dispatch(GetMyLibraryApi(search, sort));
      const modalEl = document.getElementById("createLibrary");
      if (!modalEl) return;

      const bootstrap = (window as any).bootstrap;

      const modalInstance =
        bootstrap.Modal.getInstance(modalEl) ||
        new bootstrap.Modal(modalEl);

      modalInstance.hide();
    }
  }, [createLibraryResponse])

  useEffect(() => {
    if (createLibraryError) {
      toast.error(createLibraryError?.data || 'Something went wrong. Please try again.');
      dispatch(GetMyLibraryApi());
      dispatch(createLibraryStateReset());
      setLibraryValidationErrors({});
      setLibraryName('');
      setLibraryDescription('');
      dispatch(GetMyLibraryApi(search, sort));
      const modalEl = document.getElementById("createLibrary");
      if (!modalEl) return;

      const bootstrap = (window as any).bootstrap;

      const modalInstance =
        bootstrap.Modal.getInstance(modalEl) ||
        new bootstrap.Modal(modalEl);

      modalInstance.hide();
    }
  }, [createLibraryError])


  useEffect(() => {
    if (deleteLibraryResponse) {
      toast.success(deleteLibraryResponse?.detail);
      dispatch(deleteLibraryStateReset())
      dispatch(GetAllLibrariesApi())
      dispatch(GetMyLibraryApi(search, sort));
    }
  }, [deleteLibraryResponse])

  useEffect(() => {
    if (deleteLibraryError) {
      toast.error(deleteLibraryError?.data);
      dispatch(deleteLibraryStateReset())
      dispatch(GetMyLibraryApi(search, sort));
    }
  }, [deleteLibraryError])

  useEffect(() => {
    if (deleteFolderResponse) {
      toast.success(deleteFolderResponse?.detail);
      dispatch(deleteFolderStateReset())
      dispatch(GetAllLibrariesApi())
      dispatch(GetMyLibraryApi(search, sort));
    }
  }, [deleteFolderResponse])

  useEffect(() => {
    if (deleteFolderError) {
      toast.error(deleteFolderError?.data);
      dispatch(deleteFolderStateReset())
      dispatch(GetMyLibraryApi(search, sort));
    }
  }, [deleteFolderError])

  useEffect(() => {
    setSort("");

    return () => setSort("");
  }, []);

  const folders = response?.folders || [];
  const studyLibrary = response?.study_library || [];
  console.log(response, "response")

  return (
    <section className="main-section spacer-t-10 spacer-b">
      <div className="container">
        <div className="row gy-4">
          <div className="col-xl-12">
            <div className="common_main_heading_wrapper">
              <div className="hstack gap-2">
                <h1>My Library</h1>
              </div>
              <div className="header_action_blk hstack gap-2">
                <button className="for_btn_icon bg_primary_outline_btn" data-bs-toggle="modal" data-bs-target="#createFolder"><i className="hgi hgi-stroke hgi-folder-01" /> Create Folder</button>
                <button className="for_btn_icon primary-btn" data-bs-toggle="modal" data-bs-target="#createLibrary"><i className="hgi hgi-stroke hgi-plus-sign" /> Create New Library</button>
                <div className="input_field">
                  <select name="" id="" className="form-select" value={sort}
                    onChange={(e) => setSort(e.target.value)}>
                    <option value="">Sort By</option>
                    <option value="last_accessed">Last Accessed</option>
                    <option value="created_at">Created At</option>
                    <option value="title">Title</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="common_card_wrapper">
              <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4">

                {
                  loading
                    ? (
                      // Show loading spinner while data is being fetched
                      // <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                      //   <PulseLoader size={25} color="#ff7427" />
                      // </div >
                      <>
                        <LibraryCardSkeleton />
                        <LibraryCardSkeleton />
                        <LibraryCardSkeleton />
                      </>
                    ) : error ? (
                      // Display error message if there is an issue fetching data

                      <div className="col-12 col-sm-12 col-md-12 col-lg-12 d-flex justify-content-center">
                        <p className='text-danger'>Something went wrong</p>
                      </div>
                    ) :
                      folders?.length > 0 || studyLibrary?.length > 0 ? (


                        <>
                          {studyLibrary?.length > 0 && studyLibrary?.map((libraryItem) => (

                            <div className="col" key={libraryItem?.id}>
                              <div className="common-outer-card h-100 p-10">
                                <div className="library_content_card h-100 vstack justify-content-between gap-2">
                                  <div>
                                    <div className="library_img_blg position-relative">
                                      <img src={libraryItem?.logo ? libraryItem?.logo : getDisplayLibraryImage(libraryItem)} alt="Library" />
                                      <span className="library_badge fs-14 rounded-pill d-inline-block"> {libraryItem?.visibility
                                        ? libraryItem.visibility.charAt(0).toUpperCase() + libraryItem.visibility.slice(1)
                                        : ""}</span>
                                    </div>
                                    <div className="hstack justify-content-between mb-1">
                                      <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">{libraryItem?.title}</h2>
                                      <div className="hstack gap-2 justify-content-end">
                                        <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                          <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                          </svg>
                                        </button>
                                        <ul className="dropdown-menu dropdown-menu-end">
                                          <li><Link href={`/dashboard/my-library/edit-library/${libraryItem?.id}`} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</Link></li>
                                          <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleLibraryDeletion(libraryItem.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" />{deleteLibraryLoading ? <PulseLoader color="#000000" size={5} /> : 'Delete'}</button></li>
                                        </ul>
                                      </div>
                                    </div>
                                    <p className="text-clr fs-14 mb-0">{libraryItem?.description}</p>
                                    <div className="library_card_content_list vstack">
                                      <p className="hstack gap-1 mb-0">
                                        <i className="hgi hgi-stroke hgi-file-01 text-primary fs-5" />
                                        <span className="fs-14 text-clr">{libraryItem?.files_count} files included</span>
                                      </p>
                                      <p className="hstack gap-1 mb-0">
                                        <i className="hgi hgi-stroke hgi-calendar-03 text-primary fs-5" />
                                        <span className="fs-14 text-clr">Created: {libraryItem?.created_at.split(',').slice(0, 2).join(',')}</span>
                                      </p>
                                    </div>
                                  </div>
                                  <div>
                                    <Link href={`/dashboard/my-library/view-materials/${libraryItem.id}`} className="for_btn_icon bg_primary_outline_btn w-100">View Materials</Link>
                                  </div>
                                </div>
                              </div>
                            </div>

                          ))}



                          {folders?.length > 0 && folders?.map((folderItem) => (
                            /* Folder design below */
                            < div className="col" key={folderItem?.id}>
                              <div className="common-outer-card h-100 p-10">
                                <div className="library_content_card h-100 vstack justify-content-between gap-2">
                                  <div>
                                    <div className="hstack justify-content-between mb-3">
                                      <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">{folderItem?.name}</h2>
                                      <div className="hstack gap-2 justify-content-end">
                                        {/* <span className="library_badge fs-14 rounded-pill d-inline-block position-static">Public</span> */}
                                        <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                          <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                          </svg>
                                        </button>
                                        <ul className="dropdown-menu dropdown-menu-end">
                                          <li><Link href={`/dashboard/my-library/edit-folder/${folderItem?.id}`} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</Link></li>
                                          <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleFolderDeletion(folderItem.id)}> <i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> {deleteFolderLoading ? <PulseLoader color="#000000" size={5} /> : "Delete"}</button></li>
                                        </ul>
                                      </div>
                                    </div>
                                    <p className="text-clr fs-14 mb-0">{folderItem?.description}</p>
                                    <div className="library_card_content_list vstack">
                                      <p className="hstack gap-1 mb-0">
                                        <i className="hgi hgi-stroke hgi-file-01 text-primary fs-5" />
                                        <span className="fs-14 text-clr">{folderItem?.libraries_count} files included</span>
                                      </p>
                                      <p className="hstack gap-1 mb-0">
                                        <i className="hgi hgi-stroke hgi-calendar-03 text-primary fs-5" />
                                        <span className="fs-14 text-clr">Created: {folderItem?.created_at.split(',').slice(0, 2).join(',')}</span>
                                      </p>
                                    </div>
                                  </div>
                                  <div>
                                    <Link href={`/dashboard/my-library/folder/view-materials/${folderItem.id}`} className="for_btn_icon bg_primary_outline_btn w-100">View Materials</Link>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))

                          }

                        </>
                      )
                        :
                        (

                          <div className="col-12 col-sm-12 col-md-12 col-lg-12 d-flex justify-content-start">
                            <p> No folders or library available</p>
                          </div>

                        )
                }

              </div>
            </div>
          </div>
          <div>
            {/* Create folder Modal */}
            <div className="modal fade" id="createFolder" tabIndex={-1} aria-labelledby="createFolderLabel" aria-hidden="true">
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content secondary-bg p-4">
                  <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={() => {
                    setValidationErrors({});
                    if (folderName) setFolderName('');
                    if (folderDescription) setFolderDescription('');
                  }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                  <div className="modal-header p-0 border-0">
                    <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="createFolderLabel">Create Folder</h2>
                  </div>
                  <div className="modal-body px-0">
                    <div className="modal_content_wrapper">
                      <div className="form_field">
                        <label htmlFor="name">Name</label>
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
                        <label htmlFor="description">Description</label>
                        <div className="input_field">
                          <textarea className="form-control" rows={5} name="description" id="description" placeholder="Enter your description" value={folderDescription} onKeyDown={(e) => {
                            if (e.key === " " && e.currentTarget.value.trim() === "") {
                              e.preventDefault();
                            }
                          }} onChange={(e) => {
                            setFolderDescription(e.target.value);
                            if (validationErrors.folderDescription) {
                              setValidationErrors(prev => ({ ...prev, folderDescription: '' }));
                            }
                          }} />
                        </div>
                        <span className={`error ${validationErrors.folderDescription ? 'd-block' : 'd-none'}`}>{validationErrors.folderDescription}</span>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer gap-2 border-0 m-0 p-0">
                    <button type="button" className="primary-btn w-100 m-0" onClick={handleFolderSubmit}>{createFolderLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create'}</button>
                  </div>
                </div>
              </div>
            </div>
            {/* Create New Library Modal */}
            <div className="modal fade" id="createLibrary" tabIndex={-1} aria-labelledby="createLibraryLabel" aria-hidden="true">
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content secondary-bg p-4">
                  <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={() => {
                    setLibraryValidationErrors({});
                    if (libraryName) setLibraryName('');
                    if (libraryDescription) setLibraryDescription('');
                  }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                  <div className="modal-header p-0 border-0">
                    <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="createLibraryLabel">Create New Library</h2>
                  </div>
                  <div className="modal-body px-0">
                    <div className="modal_content_wrapper">
                      <div className="form_field">
                        <label htmlFor="name">Name</label>
                        <div className="input_field">
                          <input type="text" className="form-control" name="name" id="name" placeholder="Enter your name" value={libraryName} onKeyDown={(e) => {
                            if (e.key === " " && e.currentTarget.value.trim() === "") {
                              e.preventDefault();
                            }
                          }} onChange={(e) => {
                            setLibraryName(e.target.value);
                            if (libraryValidationErrors.libraryName) {
                              setLibraryValidationErrors(prev => ({ ...prev, libraryName: '' }));
                            }
                          }} />
                        </div>
                        <span className={`error ${libraryValidationErrors.libraryName ? 'd-block' : 'd-none'}`}>{libraryValidationErrors.libraryName}</span>
                      </div>
                      <div className="form_field">
                        <label htmlFor="description">Description</label>
                        <div className="input_field">
                          <textarea className="form-control" rows={5} name="description" id="description" placeholder="Enter your description" value={libraryDescription} onKeyDown={(e) => {
                            if (e.key === " " && e.currentTarget.value.trim() === "") {
                              e.preventDefault();
                            }
                          }} onChange={(e) => {
                            setLibraryDescription(e.target.value);
                            if (libraryValidationErrors.libraryDescription) {
                              setLibraryValidationErrors(prev => ({ ...prev, libraryDescription: '' }));
                            }
                          }} />
                        </div>
                        <span className={`error ${libraryValidationErrors.libraryDescription ? 'd-block' : 'd-none'}`}>{libraryValidationErrors.libraryDescription}</span>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer gap-2 border-0 m-0 p-0">
                    <button type="button" className="primary-btn w-100 m-0" onClick={handleLibrarySubmit}>{createLibraryLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create'}</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

  );
}
