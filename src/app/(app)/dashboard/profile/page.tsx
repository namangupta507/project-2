"use client"

import { useEffect, useRef, useState } from "react";
import { ChangePasswordValidationErrors } from "../../../interfaces/Interfaces";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { ChangePasswordAPI } from "@/src/redux/actions/auth/ChangePasswordAction";
import { toast } from "react-toastify";
import { changePasswordStateReset } from "@/src/redux/slices/auth/ChangePasswordSlice";
import { PulseLoader } from "react-spinners";
import { UpdateProfileAPI } from "@/src/redux/actions/profile/UpdateProfileAction";
import { updateProfileStateReset } from "@/src/redux/slices/profile/UpdateProfileSlice";
import { GetUserProfileApi } from "@/src/redux/actions/profile/GetProfileAction";
import { useProfileImage } from "../../../context/ProfileImageContext";
import { useRouter } from "next/navigation";

export default function Page() {
    const router = useRouter()
    const dispatch = useDispatch<AppDispatch>()
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [userName, setUserName] = useState('')
    const [validationErrors, setValidationErrors] = useState<ChangePasswordValidationErrors>({});
    const { response: updateProfileResponse, loading: updateProfileLoading, error: updateProfileError } = useSelector((state: RootState) => state.updateProfile);

    const [oldPasswordShown, setOldPasswordShown] = useState(false);
    const [newPasswordShown, setNewPasswordShown] = useState(false);
    const [confirmPasswordShown, setConfirmPasswordShown] = useState(false)

    const { profileImage, updateProfileImage } = useProfileImage();
    const fileInputRef = useRef(null);

    const { response, loading, error } = useSelector((state: RootState) => state.changePassword);
    const { response: userProfileResponse, loading: userProfileLoading, error: userProfileError } = useSelector((state: RootState) => state.userProfile);

    const updateUserProfileImage = (file: File) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                updateProfileImage(reader.result); // ✅ context update
            }
        };
        reader.readAsDataURL(file);

        // 2. Call API
        const formData = new FormData();
        formData.append("profile_pic", file);

        dispatch(UpdateProfileAPI(formData));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !file.type.startsWith("image/")) return;

        updateUserProfileImage(file);
    };

    const validateUsernameForm = () => {
        const errors: ChangePasswordValidationErrors = {};

        if (!userName) {
            errors.userName = "Name cannot be empty";
        } else if (userName.length > 20) {
            errors.userName = "Name cannot be more than 20 characters";
        }

        setValidationErrors(errors);

        return Object.keys(errors).length === 0;
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();

        const file = e.dataTransfer.files?.[0];
        if (!file || !file.type.startsWith("image/")) return;

        updateUserProfileImage(file);
    };

    // Handle drag over
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const validateForm = () => {
        const errors: ChangePasswordValidationErrors = {};

        if (!oldPassword) {
            errors.oldPassword = "Old password is required";
        }
        if (!newPassword) {
            errors.newPassword = "New password is required";
        } else if (newPassword.length < 8) {
            errors.newPassword = "Password must be at least 8 characters long";
        }
        if (!confirmPassword) {
            errors.confirmPassword = "Please confirm your new password";
        } else if (newPassword !== confirmPassword) {
            errors.confirmPassword = "Passwords do not match";
        }

        setValidationErrors(errors);

        // Return true if no errors
        return Object.keys(errors).length === 0;
    }

    const handleEditUsername = async () => {
        if (!validateUsernameForm()) return
        try {
            await dispatch(UpdateProfileAPI({ name: userName }))
        } catch (error) {
            console.log('error in updating username')
        }
    }

    const handleSubmit = async () => {

        if (!validateForm()) {
            return
        }
        try {
            await dispatch(ChangePasswordAPI({ old_password: oldPassword, new_password: newPassword }))
        } catch (error: any) {
            toast.error(error?.detial)
        }
    }

    useEffect(() => {
        if (response) {
            toast.success(response?.detail);
            dispatch(changePasswordStateReset())
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setValidationErrors({});
            setOldPasswordShown(false);
            setConfirmPasswordShown(false);
            setNewPasswordShown(false)
        }
    }, [response])

    // useEffect(() => {
    //     if (userProfileResponse) {
    //         setUserName(userProfileResponse?.name || '')
    //     }
    // }, [userProfileResponse])

    useEffect(() => {
        if (error) {
            toast.error(error?.data);
            dispatch(changePasswordStateReset());
        }
    }, [error])

    useEffect(() => {
        if (updateProfileResponse) {
            toast.success(updateProfileResponse?.detail)
            dispatch(updateProfileStateReset())
            dispatch(GetUserProfileApi())
            const modalEl = document.getElementById("editProfileName");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [updateProfileResponse])

    useEffect(() => {
        if (updateProfileError) {
            toast.error(updateProfileError?.data)
            dispatch(updateProfileStateReset())
        }
    }, [updateProfileError])

    useEffect(() => {
        if (userProfileResponse?.name) {
            setUserName(userProfileResponse.name);
        }
    }, [userProfileResponse]);

    console.log(userProfileResponse, "userProfileResponse")
    useEffect(() => {
        const modalEl = document.getElementById("editProfileName");
        if (!modalEl) return;

        const handleShow = () => {
            setUserName(userProfileResponse?.name || '');
            setValidationErrors({});
        };

        modalEl.addEventListener("show.bs.modal", handleShow);

        return () => {
            modalEl.removeEventListener("show.bs.modal", handleShow);
        };
    }, [userProfileResponse]);

    return (
        userProfileLoading
            ? (
                // Show loading spinner while data is being fetched
                <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                    <PulseLoader size={25} color="#ff7427" />
                </div >
            ) : userProfileError ? (
                // Display error message if there is an issue fetching data
                <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center'>
                    <p className='text-danger'>Something went wrong</p>
                </div>
            ) :
                <section className="main-section spacer-y">
                    <div className="container">
                        <div className="row gy-4">
                            <div className="col-xl-12">
                                <div className="">
                                    <div className="common_main_heading_wrapper">
                                        <div className="vstack">
                                            <h1>Profile Detail</h1>
                                        </div>
                                    </div>
                                </div>
                                <div className="common-outer-card mt-4">
                                    <div className="common_sub_heading_wrapper align-items-start">
                                        <div className="main_profile_blk hstack">
                                            <div className="profile_img" onDragOver={handleDragOver}
                                                onDrop={handleDrop}>
                                                <img src={profileImage} alt="Profile" />
                                                <input type="file" className="d-none" id="profileUpload" ref={fileInputRef}
                                                    onChange={handleFileChange} />
                                                <label htmlFor="profileUpload">
                                                    <img src="/assets/images/camera.svg" alt="Icon" />
                                                </label>
                                            </div>
                                            <div className="profile_info">
                                                <div className="hstack gap-2">
                                                    <h2>{userProfileResponse?.name}</h2>
                                                    <button className="edit_name_btn" data-bs-toggle="modal" data-bs-target="#editProfileName"><i className="hgi hgi-stroke hgi-pencil-edit-01"></i></button>
                                                </div>
                                                <p>{userProfileResponse?.email}</p>
                                            </div>
                                        </div>
                                        {/* <a href="edit-profile-detail.html" className="bg_primary_outline_btn rounded-pill"><img src="/assets/images/edit-primary-icon.svg" alt="edit" /> Edit</a> */}
                                    </div>
                                    <div className="common_content_blk pt-5">
                                        <div className="row g-4">
                                            <div className="col-12 col-sm-6 col-md-4">
                                                <div className="profile_wrapper">
                                                    <div className="common_sub_heading_wrapper p-0 border-0 mb-3">
                                                        <h2>Change Password</h2>
                                                    </div>
                                                    <div className="form_field">
                                                        <label>Old Password</label>
                                                        <div className="profile_fields input_field">
                                                            <input type={oldPasswordShown ? "text" : "password"} className="form-control w-100" style={{ paddingRight: "45px" }} id="oldPassword" placeholder="Enter old password" value={oldPassword} onChange={(e) => {
                                                                const value = e.target.value;
                                                                if (value.length === 1 && value === ' ') return;
                                                                setOldPassword(value);
                                                                if (validationErrors.oldPassword) {
                                                                    setValidationErrors(prev => ({ ...prev, oldPassword: undefined }));
                                                                }
                                                            }} />
                                                            <span className="eye-icon" onClick={() => setOldPasswordShown(prev => !prev)}>
                                                                <i className={`fa-regular ${oldPasswordShown ? "fa-eye" : "fa-eye-slash"}`} id="eyeLogin" />
                                                            </span>
                                                        </div>
                                                        {validationErrors.oldPassword === 'Password must be at least 8 characters long' && (
                                                            <span className="input_message">{validationErrors.oldPassword}</span>
                                                        )}

                                                        {validationErrors.oldPassword && validationErrors.oldPassword !== 'Password must be at least 8 characters long' && (
                                                            <span className={`error ${validationErrors.oldPassword ? '' : 'd-none'}`}>{validationErrors.oldPassword}</span>
                                                        )}
                                                    </div>
                                                    <div className="form_field">
                                                        <label>New Password</label>
                                                        <div className="profile_fields input_field">
                                                            <input type={newPasswordShown ? "text" : "password"} className="form-control w-100" style={{ paddingRight: "45px" }} id="newPassword" placeholder="Enter new password" value={newPassword} onChange={(e) => {
                                                                const value = e.target.value;
                                                                if (value.length === 1 && value === ' ') return;
                                                                setNewPassword(value);
                                                                if (validationErrors.newPassword) {
                                                                    setValidationErrors(prev => ({ ...prev, newPassword: undefined }));
                                                                }
                                                            }} />
                                                            <span className="eye-icon" onClick={() => setNewPasswordShown(prev => !prev)}>
                                                                <i className={`fa-regular ${newPasswordShown ? "fa-eye" : "fa-eye-slash"}`} id="eyeLogin" />
                                                            </span>
                                                        </div>
                                                        {validationErrors.newPassword && (
                                                            <span className={`error ${validationErrors.newPassword ? '' : 'd-none'}`}>{validationErrors.newPassword}</span>
                                                        )}
                                                    </div>
                                                    <div className="form_field">
                                                        <label>Confirm Password</label>
                                                        <div className="profile_fields input_field">
                                                            <input type={confirmPasswordShown ? "text" : "password"} className="form-control w-100" style={{ paddingRight: "45px" }} id="confirmPassword" placeholder="Enter confirm password" value={confirmPassword} onChange={(e) => {
                                                                const value = e.target.value;
                                                                if (value.length === 1 && value === ' ') return;
                                                                setConfirmPassword(value);
                                                                if (validationErrors.confirmPassword) {
                                                                    setValidationErrors(prev => ({ ...prev, confirmPassword: undefined }));
                                                                }
                                                            }} />
                                                            <span className="eye-icon" onClick={() => setConfirmPasswordShown(prev => !prev)}>
                                                                <i className={`fa-regular ${confirmPasswordShown ? "fa-eye" : "fa-eye-slash"}`} id="eyeLogin" />
                                                            </span>
                                                        </div>
                                                        {validationErrors.confirmPassword && (
                                                            <span className={`error ${validationErrors.confirmPassword ? '' : 'd-none'}`}>{validationErrors.confirmPassword}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="main_action_blk hstack justify-content-start">
                                            <button className="bg_primary_outline_btn rounded-pill" onClick={() => {
                                                setOldPassword('');
                                                setNewPassword('');
                                                setConfirmPassword('');
                                                setValidationErrors({});
                                                router.push('/dashboard')
                                            }
                                            }> Cancel</button>
                                            <button className="primary-btn rounded-pill" onClick={handleSubmit}>{loading ? <PulseLoader color="#ffffff" size={15} /> : 'Save'}</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* <!-- profile Modal --> */}
                    <div className="modal fade" id="editProfileName" tabIndex={-1} aria-labelledby="editProfileNameLabel" aria-hidden="true">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content secondary-bg p-4">
                                <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01"></i></button>
                                <div className="modal-header p-0 border-0">
                                    <h1 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="editProfileNameLabel">Edit Name</h1>
                                </div>
                                <div className="modal-body px-0">
                                    <div className="modal_content_wrapper">
                                        <h3 className="fs-14 fw-medium heading-clr pe-md-4 mb-3">Please enter your preferred display name to update your profile.</h3>
                                        <div className="form_field">
                                            <label htmlFor="name">Your Name</label>
                                            <div className="input_field">
                                                <input type="text" className="form-control" name="name" id="name" placeholder="Enter your name" value={userName} onKeyDown={(e) => {
                                                    if (e.key === " " && e.currentTarget.value.trim() === "") {
                                                        e.preventDefault();
                                                    }
                                                }} onChange={(e) => {
                                                    setUserName(e.target.value);
                                                    if (validationErrors.userName) {
                                                        setValidationErrors(prev => ({ ...prev, userName: '' }));
                                                    }
                                                }} />
                                            </div>
                                            <span className={`error ${validationErrors.userName ? 'd-block' : 'd-none'}`}>{validationErrors.userName}</span>
                                        </div>
                                    </div>

                                </div>
                                <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                                    <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
                                    <button type="button" className="primary-btn m-0 px-md-4" onClick={handleEditUsername}>Save</button>
                                </div>

                            </div>
                        </div>
                    </div>
                </section>

    )
}