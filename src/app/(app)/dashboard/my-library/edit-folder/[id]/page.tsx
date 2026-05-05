"use client"

import { EditFolderValidationErrors } from "@/src/app/interfaces/Interfaces";
import { DeleteFolderAPI } from "@/src/redux/actions/my-library/DeleteFolderAction";
import { GetFolderByIdApi } from "@/src/redux/actions/my-library/GetFolderByIdAction";
import { UpdateFolderAPI } from "@/src/redux/actions/my-library/UpdateFolderAction";
import { deleteFolderStateReset } from "@/src/redux/slices/my-library/DeleteFolderSlice";
import { updateFolderStateReset } from "@/src/redux/slices/my-library/UpdateFolderSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function Page() {
    const router = useRouter()
    const { id } = useParams<{ id: string }>();
    const [name, setName] = useState("");
    const dispatch = useDispatch<AppDispatch>();
    const { response, error, loading } = useSelector((state: RootState) => state.folderById);
    const { response: updateFolderResponse, error: updateFolderError, loading: updateFolderLoading } = useSelector((state: RootState) => state.updateFolder);
    const { response: deleteFolderResponse, loading: deleteFolderLoading, error: deleteFolderError } = useSelector((state: RootState) => state.deleteFolder);

    const [validationErrors, setValidationErrors] = useState<EditFolderValidationErrors>({});

    const handleCancel = () => {
        router.push("/dashboard/my-library");
    };

    const validateForm = () => {
        const newErrors: EditFolderValidationErrors = {};

        if (!name) {
            newErrors.name = 'Name is required';
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    }

    const handleUpdate = async () => {
        try {
            if (!validateForm()) return;

            await dispatch(UpdateFolderAPI({ name }, id))

        } catch (error: any) {
            toast.error(error?.detail)
        }
    }

    const handleFolderDeletion = async () => {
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
        if (id) {
            dispatch(GetFolderByIdApi(id))
        }
    }, [id, updateFolderResponse])

    useEffect(() => {
        if (!response) return;

        setName(response?.name || "");

    }, [response]);

    useEffect(() => {
        if (updateFolderResponse) {
            toast.success(updateFolderResponse?.detail)
            dispatch(updateFolderStateReset());
        }
    }, [updateFolderResponse])

    useEffect(() => {
        if (updateFolderError) {
            toast.error(updateFolderError?.data)
            dispatch(updateFolderStateReset());
        }
    }, [updateFolderError])

    useEffect(() => {
        if (deleteFolderResponse) {
            toast.success(deleteFolderResponse?.detail);
            dispatch(deleteFolderStateReset());
            router.push('/dashboard/my-library')
        }
    }, [deleteFolderResponse])

    useEffect(() => {
        if (deleteFolderError) {
            toast.error(deleteFolderError?.data);
            dispatch(deleteFolderStateReset())
        }
    }, [deleteFolderError])

    return (
        <>
            {
                loading
                    ? (
                        // Show loading spinner while data is being fetched
                        <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                            <PulseLoader size={25} color="#ff7427" />
                        </div >
                    ) : error ? (
                        // Display error message if there is an issue fetching data
                        <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center'>
                            <p className='text-danger'>Something went wrong</p>
                        </div>
                    ) :
                        <section className="main-section spacer-t-10 spacer-b">
                            <div className="container">
                                <div className="row gy-4">
                                    <div className="col-xl-12">
                                        <div className="common_main_heading_wrapper">
                                            <div className="vstack">
                                                <nav className="breadcrumb_nav">
                                                    <ul className="breadcrumb mb-0">
                                                        <li className="breadcrumb-item"><Link href="/dashboard/my-library">My Library</Link></li>
                                                        <li className="breadcrumb-item text-capitalize">{`Edit ${response?.name || 'Folder'}`}</li>
                                                    </ul>
                                                </nav>
                                                <div className="hstack gap-2">
                                                    <h1>{`Edit ${response?.name || 'Folder'}`}</h1>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="common_card_wrapper">
                                            <div className="row g-2 g-sm-4">
                                                <div className="col-sm-9">
                                                    <div className="common-outer-card">
                                                        <div className="row gy-4">

                                                            <div className="col-md-9">
                                                                <div className="form_field">
                                                                    <label htmlFor="name">Folder Name</label>
                                                                    <div className="input_field">
                                                                        <input type="text" className="form-control" name="name" id="name" placeholder="Example: My first Library" value={name} onChange={(e) => {
                                                                            const value = e.target.value;
                                                                            if (value.length === 1 && value === ' ') return;
                                                                            setName(value);
                                                                            if (validationErrors.name) {
                                                                                setValidationErrors(prev => ({ ...prev, name: undefined }));
                                                                            }
                                                                        }} />
                                                                    </div>
                                                                    <span className={`error ${validationErrors.name ? 'd-block' : 'd-none'}`}>{validationErrors.name}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="common-inner-card my-12 hstack justify-content-between flex-wrap gap-2 p-3">
                                                            <div>
                                                                <h3 className="fs-5 heading-clr fw-semibold mb-2">Danger Zone</h3>
                                                                <p className="text-clr mb-0">This action cannot be undone.</p>
                                                            </div>
                                                            <button className="bg_primary_outline_btn px-md-4" onClick={handleFolderDeletion}>{deleteFolderLoading ? <PulseLoader color="#ff7427" size={15} /> : 'Delete Folder'}</button>
                                                        </div>
                                                        <div className="main_action_blk hstack justify-content-start flex-wrap mt-4">
                                                            <button className="bg_primary_outline_btn fw-medium px-md-4" onClick={handleCancel}>Cancel</button>
                                                            <button className="primary-btn fw-medium px-md-4" onClick={handleUpdate}>{updateFolderLoading ? <PulseLoader color="#ffffff"
                                                                size={15} /> : 'Save Changes'}</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
            }
        </>
    )
}