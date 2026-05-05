"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { signup } from "@/src/lib/auth";
import { useRouter } from "next/navigation";
import { RegisterValidationErrors } from "../../interfaces/Interfaces";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { RegisterAPI } from "@/src/redux/actions/auth/RegisterAction";
import { registerStateReset } from "@/src/redux/slices/auth/RegisterSlice";
import { PulseLoader } from "react-spinners";
import Link from "next/link";

export default function RegisterPage() {
    const dispatch = useDispatch<AppDispatch>();
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [validationErrors, setValidationErrors] = useState<RegisterValidationErrors>({});
    const { response, loading, error } = useSelector((state: RootState) => state.register);

    const router = useRouter();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        if (validationErrors.email) {
            setValidationErrors(prev => ({ ...prev, email: '' }));
        }
    };

    const validateForm = () => {
        const newErrors: RegisterValidationErrors = {};
        // Email validation
        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Invalid email address';
        }
        if (!name) {
            newErrors.name = 'Name is required';
        }
        // Password validation
        if (!password.trim()) {
            newErrors.password = 'Password is required';
        } else if (password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }
        // Confirm password validation
        if (!confirmPassword.trim()) {
            newErrors.confirmPassword = 'Confirm password is required';
        } else if (confirmPassword !== password) {
            newErrors.confirmPassword = 'Password does not match';
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    }

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            await dispatch(RegisterAPI({ email, name, password }))
        } catch (error: any) {
            toast.error(error?.detail);
        }
    }

    useEffect(() => {
        if (response?.data) {
            toast.success(response?.detail || "Registration successful! Please log in.");
            dispatch(registerStateReset())
            setValidationErrors({});
            setEmail('');
            setName('');
            setPassword('');
            setConfirmPassword('');
            if (response?.data?.is_verified === false) {
                sessionStorage.setItem("verify_email", email);
                sessionStorage.setItem("otp_timer", "60")
                router.push('/otp-verification')
            } else {
                router.push('/login')
            }
        }
    }, [response])

    useEffect(() => {
        if (error) {
            toast.error(error?.data || 'Something went wrong. Please try again.');
            dispatch(registerStateReset())
            setValidationErrors({});
        }
    }, [error])

    return (
        <div className="credential_main_wrapper">
            <div className="credential_form_wrapper">
                <div className="credential_form_card">

                    <div className="credential_content_info">
                        <h1>Create Your Account</h1>
                        <p className="credential_sub_heading">
                            Welcome! Please enter your login details
                        </p>
                    </div>

                    <form>
                        <div className="form_field_wrapper">

                            <div className="form_field">
                                <label htmlFor="email">Email</label>
                                <div className="input_field position-relative">
                                    <input
                                        id="email"
                                        type="email"
                                        className="form-control"
                                        value={email}
                                        onChange={handleInputChange}
                                        autoComplete="username"
                                        name="user_email"
                                    />
                                </div>
                                {validationErrors.email &&
                                    <p className="text-danger">{validationErrors.email}</p>}
                            </div>

                            <div className="form_field">
                                <label htmlFor="yourName">Your Name</label>
                                <div className="input_field position-relative">
                                    <input
                                        id="yourName"
                                        type="text"
                                        className="form-control"
                                        value={name}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (value.length === 1 && value === ' ') return;
                                            setName(value);
                                            if (validationErrors.name) {
                                                setValidationErrors(prev => ({ ...prev, name: undefined }));
                                            }
                                        }
                                        }
                                    // onKeyDown={(e) => {
                                    //     if (e.key === " ") e.preventDefault()
                                    // }}
                                    />
                                </div>
                                {validationErrors.name &&
                                    <p className="text-danger">{validationErrors.name}</p>}
                            </div>

                            <div className="form_field">
                                <label htmlFor="password">Password</label>
                                <div className="input_field position-relative">
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        className="form-control"
                                        value={password}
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
                                        autoComplete="current-password"
                                        name="user_password"
                                        style={{ paddingRight: "45px" }}
                                    />

                                    <span className="eye-icon" onClick={() => setShowPassword(prev => !prev)}><i className={`fa-regular ${showPassword ? "fa-eye" : "fa-eye-slash"}`} /></span>
                                </div>
                                {validationErrors.password && validationErrors.password !== 'Password must be at least 8 characters long' && (
                                    <p className="text-danger">{validationErrors.password}</p>
                                )
                                }
                            </div>

                            <div className="form_field">
                                <label htmlFor="confirmPassword">Confirm Password</label>
                                <div className="input_field position-relative">
                                    <input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        className="form-control"
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (value.length === 1 && value === ' ') return;
                                            setConfirmPassword(value);
                                            if (validationErrors.confirmPassword) {
                                                setValidationErrors(prev => ({ ...prev, confirmPassword: undefined }));
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === " ") e.preventDefault()
                                        }}
                                        autoComplete="new-password"
                                        name="new_password"
                                        style={{ paddingRight: "45px" }}
                                    />
                                    <span className="eye-icon" onClick={() => setShowConfirmPassword(prev => !prev)}><i className={`fa-regular ${showConfirmPassword ? "fa-eye" : "fa-eye-slash"}`} /></span>
                                </div>
                                {validationErrors.confirmPassword &&
                                    <p className="text-danger">{validationErrors.confirmPassword}</p>}
                            </div>

                        </div>

                        <div className="form-btn-blk">
                            <button
                                type="submit"
                                onClick={handleSignup}
                                className="form-btn w-100 fw-medium text-white"
                            >
                                {loading ? <PulseLoader color="#ffffff" size={15} /> : 'Complete Registration'}
                            </button>
                        </div>
                        <div className="credential_options_wrapper mt-4">
                            <p className="fw-normal fs-14 text-clr text-center mb-0">
                                Already have an account?{" "}
                                <Link
                                    href="/login"
                                    className="text-primary fw-medium text-decoration-none"
                                >
                                    Login
                                </Link>
                            </p>
                        </div>
                    </form>

                </div>
            </div >

            <div className="credential_content_outer">
                <div className="credential_content_wrapper" >
                    <div className="credential_logo" />
                </div>
            </div>

        </div >
    );
}
