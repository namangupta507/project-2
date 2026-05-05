"use client";
import { useEffect, useEffectEvent, useState } from "react";
import { ResetPasswordValidationErrors } from "../../interfaces/Interfaces";
import { ResetPasswordAPI } from "@/src/redux/actions/auth/ResetPasswordAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { PulseLoader } from "react-spinners";
import { resetPasswordStateReset } from "@/src/redux/slices/auth/ResetPasswordSlice";

export default function ResetPasswordPage() {
    const dispatch = useDispatch<AppDispatch>();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const navigate = useRouter();

    // State variables for password visibility toggle
    const [passwordShown, setPasswordShown] = useState(false);
    const [confirmPasswordShown, setConfirmPasswordShown] = useState(false);

    const [validationErrors, setValidationErrors] = useState<ResetPasswordValidationErrors>({});
    const { response, loading, error } = useSelector((state: RootState) => state.resetPassword);

    const email =
        typeof window !== "undefined"
            ? sessionStorage.getItem("verify_email")
            : null;

    // Validate the form fields before submission
    const validateForm = () => {
        const newErrors: ResetPasswordValidationErrors = {};

        // Password validation
        if (!password.trim()) {
            newErrors.password = 'Password is required';
        } else if (password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters long';
        }
        // Confirm password validation
        if (!confirmPassword.trim()) {
            newErrors.confirmPassword = 'Re-enter password is required';
        }
        else if (confirmPassword !== password) {
            newErrors.confirmPassword = 'Password does not match';
        }
        setValidationErrors(newErrors);// Set validation errors

        return Object.keys(newErrors).length === 0;// If no errors, return true
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        console.log("clicked")
        e.preventDefault();
        try {
            if (!validateForm()) return;
            await dispatch(ResetPasswordAPI({ email, password }));
        } catch (error: any) {
            toast.error(error?.detail);
        }
    }

    useEffect(() => {
        if (response) {
            toast.success(response?.detail || "Password reset successfully. Please login with your new password.");
            dispatch(resetPasswordStateReset());
            sessionStorage.removeItem("verify_email");
            navigate.push('/login')
        }
    }, [response])

    useEffect(() => {
        if (error) {
            setPassword('');
            setConfirmPassword('');
            dispatch(resetPasswordStateReset());
            toast.error(error?.detail || 'Something went wrong. Please try again.');
        }
    }, [error])

    return (

        <div className="credential_main_wrapper">
            <div className="credential_form_wrapper">
                <div className="credential_form_card">
                    <div className="credential_content_info">
                        <h1>Create New Password</h1>
                        <p className="mb-0 credential_sub_heading">Your new password must be differ from old one.</p>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="form_field_wrapper">
                            <div className="form_field mb-3">
                                <label htmlFor="createPassword">New Password</label>
                                <div className="input_field">
                                    <input type={passwordShown ? "text" : "password"} className="form-control" name="password" id="createPassword" placeholder="Enter your new password" value={password}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (value.length === 1 && value === ' ') return;
                                            setPassword(value);
                                            if (validationErrors.password) {
                                                setValidationErrors(prev => ({ ...prev, password: undefined }));
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === " ") e.preventDefault()
                                        }}
                                    />
                                    <span className="eye-icon" onClick={() => setPasswordShown(prev => !prev)}><i className={`fa-regular ${passwordShown ? "fa-eye" : "fa-eye-slash"}`} id="eyeCreate" /></span>
                                </div>
                                {validationErrors.password && validationErrors.password !== 'Password must be at least 8 characters long' && (
                                    <span className={`error ${validationErrors.password ? '' : 'd-none'}`}>{validationErrors.password}</span>
                                )
                                }
                            </div>
                            <div className="form_field">
                                <label htmlFor="reEnterPassword">Confirm Password</label>
                                <div className="input_field">
                                    <input type={confirmPasswordShown ? "text" : "password"} className="form-control" name="password" id="reEnterPassword" placeholder="Enter your confirm password" value={confirmPassword}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (value.length === 1 && value === ' ') return;
                                            setConfirmPassword(value);
                                            if (validationErrors.confirmPassword) {
                                                setValidationErrors(prev => ({ ...prev, confirmPassword: undefined }));
                                            }
                                            if (confirmPassword && value !== password) {
                                                setValidationErrors(prev => ({
                                                    ...prev,
                                                    confirmPassword: 'Passwords do not match'
                                                }));
                                            } else if (confirmPassword && value === password) {
                                                setValidationErrors(prev => ({
                                                    ...prev,
                                                    confirmPassword: undefined
                                                }));
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === " ") e.preventDefault()
                                        }}
                                    />
                                    <span className="eye-icon" onClick={() => setConfirmPasswordShown(prev => !prev)}><i className="fa-regular fa-eye-slash" id="eyeReenter" /></span>
                                </div>
                                {validationErrors.confirmPassword && (
                                    <span className={`error ${validationErrors.confirmPassword ? '' : 'd-none'}`}>{validationErrors.confirmPassword}</span>
                                )}
                            </div>
                            <div className="form-btn-blk">
                                <button className="form-btn w-100 fw-medium text-white text-capitalize">{loading ? <PulseLoader color="#ffffff" size={15} /> : 'Save'}</button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
            <div className="credential_content_outer">
                <div className="credential_content_wrapper">
                    {/* <div class="credential_logo">
                  <img src="assets/images/logo-white.svg" alt="Logo">
              </div> */}
                </div>
            </div>
        </div>

    )
}