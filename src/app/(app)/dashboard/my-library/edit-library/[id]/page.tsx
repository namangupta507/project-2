"use client"

import { EditLibraryValidationErrors } from "@/src/app/interfaces/Interfaces";
import { getDisplayLibraryImage } from "@/src/lib/constants";
import { DeleteLibraryAPI } from "@/src/redux/actions/my-library/DeleteLibraryAction";
import { GetAllLibrariesApi } from "@/src/redux/actions/my-library/GetAllLibrariesAction";
import { GetMyLibraryApi } from "@/src/redux/actions/my-library/GetLibraryAction";
import { GetLibraryByIdApi } from "@/src/redux/actions/my-library/GetLibraryByIdAction";
import { UpdateLibraryAPI } from "@/src/redux/actions/my-library/UpdateLibraryAction";
import { GetUserProfileApi } from "@/src/redux/actions/profile/GetProfileAction";
import { deleteLibraryStateReset } from "@/src/redux/slices/my-library/DeleteLibrarySlice";
import { updateLibraryStateReset } from "@/src/redux/slices/my-library/UpdateLibrarySlice";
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
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    const [name, setName] = useState("");
    const [visibility, setVisibility] = useState<"private" | "public">("private");
    const dispatch = useDispatch<AppDispatch>();
    const { response, error, loading } = useSelector((state: RootState) => state.libraryById);
    const { response: updateLibraryResponse, error: updateLibraryError, loading: updateLibraryLoading } = useSelector((state: RootState) => state.updateLibrary);
    const { response: deleteLibraryResponse, loading: deleteLibraryLoading, error: deleteLibraryError } = useSelector((state: RootState) => state.deleteLibrary);

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>(
        "/assets/images/library-img.png"
    );

    const [validationErrors, setValidationErrors] = useState<EditLibraryValidationErrors>({});

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith("image/")) {
            setValidationErrors(prev => ({
                ...prev,
                image: "Only image files are allowed",
            }));
            return;
        }

        // Validate size
        if (file.size > MAX_FILE_SIZE) {
            setValidationErrors(prev => ({
                ...prev,
                image: "Image size must not exceed 5MB",
            }));
            return;
        }

        // Validate dimensions
        const img = new Image();
        img.src = URL.createObjectURL(file);

        img.onload = () => {

            // console.log(img, "img")
            // if (img.width < 500 || img.height < 400) {
            //     setValidationErrors(prev => ({
            //         ...prev,
            //         image: "Image must be exactly 400 × 400 pixels",
            //     }));
            //     return;
            // }

            // Passed all validations
            setImageFile(file);
            setImagePreview(img.src);
            setValidationErrors(prev => ({ ...prev, image: undefined }));
        };
    };

    const handleCancel = () => {
        router.push("/dashboard/my-library");
    };


    const validateForm = () => {
        const newErrors: EditLibraryValidationErrors = {};

        if (!name) {
            newErrors.name = 'Name is required';
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    }

    const handleUpdate = async () => {
        try {
            if (!validateForm()) return;
            const formData = new FormData();



            console.log(imageFile, "imagile")
            formData.append("title", name);
            formData.append("visibility", visibility);

            // append image only if user selected a new one
            if (imageFile !== null) {
                formData.append("logo", imageFile);
            }

            await dispatch(UpdateLibraryAPI(formData, id))

        } catch (error: any) {
            toast.error(error?.detail)
        }
    }

    const handleLibraryDeletion = async () => {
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
                    await dispatch(DeleteLibraryAPI(id));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });
    }

    useEffect(() => {
        if (id) {
            dispatch(GetLibraryByIdApi(id))
            dispatch(GetMyLibraryApi())
            dispatch(GetUserProfileApi())
        }
    }, [id, updateLibraryResponse])

    // useEffect(() => {
    //     if (!response?.data) return;

    //     setName(response?.data?.title || "");
    //     setVisibility(response?.data?.visibility === "public" ? "public" : "private");

    //     setImagePreview(
    //         response.data.logo
    //             ? response?.data?.logo
    //             : "/assets/images/library-img.png"
    //     );
    // }, [response]);
    useEffect(() => {
        if (!response?.data) return;

        setName(response.data.title || "");
        setVisibility(response.data.visibility === "public" ? "public" : "private");

        // Only update preview if user has NOT selected new image
        if (!imageFile) {
            setImagePreview(
                response.data.logo || getDisplayLibraryImage(response.data)
            );
        }
    }, [response]);

    useEffect(() => {
        if (updateLibraryResponse) {
            toast.success(updateLibraryResponse?.detail)
            dispatch(GetAllLibrariesApi())
            dispatch(updateLibraryStateReset());
        }
    }, [updateLibraryResponse])


    useEffect(() => {
        if (updateLibraryError) {
            toast.error(updateLibraryError?.data)
            dispatch(updateLibraryStateReset());
        }
    }, [updateLibraryError])

    useEffect(() => {
        if (deleteLibraryResponse) {
            toast.success(deleteLibraryResponse?.detail);
            dispatch(deleteLibraryStateReset());
            dispatch(GetUserProfileApi())
            dispatch(GetAllLibrariesApi())
            router.push('/dashboard/my-library')
        }
    }, [deleteLibraryResponse])

    useEffect(() => {
        if (deleteLibraryError) {
            toast.error(deleteLibraryError?.data);
            dispatch(deleteLibraryStateReset())
        }
    }, [deleteLibraryError])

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
                                                        <li className="breadcrumb-item text-capitalize">{`Edit ${response?.data?.title || 'Library'}`}</li>
                                                    </ul>
                                                </nav>
                                                <div className="hstack gap-2">
                                                    <h1>{`Edit ${response?.data?.title || 'Library'}`}</h1>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="common_card_wrapper">
                                            <div className="row g-2 g-sm-4">
                                                <div className="col-sm-9">
                                                    <div className="common-outer-card">
                                                        <div className="row gy-4">
                                                            <div className="col-md-9">
                                                                <div className="hstack gap-3 position-relative">
                                                                    <div className="upload-card-img position-relative">
                                                                        <img id="file-image-preview"
                                                                            src={imagePreview} alt="Image" />
                                                                    </div>
                                                                    <div className="upload-card-title">
                                                                        <div className="upload-file">
                                                                            <input type="file" className="form-control" id="uploadFile" accept="image/*"
                                                                                onChange={handleImageChange} />
                                                                            <label htmlFor="uploadFile">
                                                                                <span>Upload Picture</span>
                                                                            </label>
                                                                        </div>
                                                                        <p className="fs-14 text-clr mt-12 mb-0">Recommended size: 400 X400, maximum 5MB.</p>
                                                                    </div>
                                                                </div>
                                                                {validationErrors.image && (
                                                                    <span className="error d-block">{validationErrors.image}</span>
                                                                )}
                                                            </div>
                                                            <div className="col-md-9">
                                                                <div className="form_field">
                                                                    <label htmlFor="name">Library Name</label>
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
                                                        <div className="common_heading_flex my-4">
                                                            <div className="w-100">
                                                                <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-2">Study Library Visibility</h2>
                                                                <div className="custom_radio_toggle_blk hstack flex-wrap">
                                                                    <div className="checkbox-list">
                                                                        <input type="radio" className="d-none" name="listradio2" id="checkbox_01" checked={visibility === "private"}
                                                                            onChange={() => setVisibility("private")} />
                                                                        <label htmlFor="checkbox_01">
                                                                            <span className="check-box-icon" />
                                                                            <span className="check-box-text"><span className="radio-heading">Private</span></span>
                                                                        </label>
                                                                    </div>
                                                                    <div className="checkbox-list">
                                                                        <input type="radio" className="d-none" name="listradio2" id="checkbox_02" checked={visibility === "public"}
                                                                            onChange={() => setVisibility("public")} />
                                                                        <label htmlFor="checkbox_02">
                                                                            <span className="check-box-icon" />
                                                                            <span className="check-box-text"><span className="radio-heading">Public</span></span>
                                                                        </label>
                                                                    </div>
                                                                </div>
                                                                <p className="text-clr mb-2"><span className="heading-clr fw-semibold">Private:</span> Only invited users can access the Study Set. Ideal for personal or restricted study groups.</p>
                                                                <p className="text-clr mb-0"><span className="heading-clr fw-semibold">Public:</span> The Study Set becomes visible to the broader Nursify community. Anyone can discover and learn from it</p>
                                                            </div>
                                                        </div>
                                                        <div className="common-inner-card my-12 hstack justify-content-between gap-2 p-3">
                                                            <div>
                                                                <h3 className="fs-5 heading-clr fw-semibold mb-2">Danger Zone</h3>
                                                                <p className="text-clr mb-0">This action cannot be undone.</p>
                                                            </div>
                                                            <button className="bg_primary_outline_btn px-md-4" onClick={handleLibraryDeletion}>{deleteLibraryLoading ? <PulseLoader color="#ff7427" size={15} /> : 'Delete library'}</button>
                                                        </div>
                                                        <div className="main_action_blk hstack justify-content-start mt-4">
                                                            <button className="bg_primary_outline_btn fw-medium px-md-4" onClick={handleCancel}>Cancel</button>
                                                            <button className="primary-btn fw-medium px-md-4" onClick={handleUpdate}>{updateLibraryLoading ? <PulseLoader color="#ffffff"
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