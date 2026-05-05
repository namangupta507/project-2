"use client"

import { useEffect, useState } from "react";
import { ValidationErrors } from "../../interfaces/Interfaces";
import { isValidEmail } from "@/src/lib/constants";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { toast } from "react-toastify";
import { SendOtpAPI } from "@/src/redux/actions/auth/SendOtpAction";
import { useRouter } from "next/navigation";
import { PulseLoader } from "react-spinners";
import { sendOtpStateReset } from "@/src/redux/slices/auth/SendOtpSlice";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useRouter();
    const { response, loading, error } = useSelector((state: RootState) => state.sendOtp);
    const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        if (validationErrors.email) {
            setValidationErrors(prev => ({ ...prev, email: '' }));
        }
    };

    const validateForm = () => {
        const newErrors: ValidationErrors = {};
        // Email Validation
        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!isValidEmail(email)) {
            newErrors.email = 'Invalid email address';
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (!validateForm()) return;
            await dispatch(SendOtpAPI({ email }));
        } catch (error: any) {
            toast.error(error?.detail);
        }
    }

    useEffect(() => {
        if (response) {
            toast.success("OTP sent successfully to your email.");
            dispatch(sendOtpStateReset())
            sessionStorage.setItem("verify_email", email);
            sessionStorage.setItem("otp_type", "forgot_password");
            navigate.push('/otp-verification');
        }
    }, [response]);

    useEffect(() => {
        if (error) {
            toast.error(error?.data || 'Something went wrong. Please try again.');
            dispatch(sendOtpStateReset())
        }
    }, [error]);

    return (
        <div className="credential_main_wrapper">
            <div className="credential_form_wrapper">
                <div className="credential_form_card">
                    <div className="credential_content_info">
                        <h1>Forgot Password</h1>
                        <p className="mb-0 credential_sub_heading">Please enter your email address</p>
                    </div>
                    <form>
                        <div className="form_field_wrapper">
                            <div className="form_field">
                                <label htmlFor="email">Email</label>
                                <div className="input_field">
                                    <input type="email" className="form-control" name="Email" id="email" placeholder="Enter your email" value={email} onChange={handleInputChange} onKeyDown={(e) => {
                                        if (e.key === " ") e.preventDefault();
                                    }} />
                                </div>
                                <span className={`error ${validationErrors.email ? 'd-block' : 'd-none'}`}>{validationErrors.email || 'Email is required'}</span>
                            </div>
                        </div>
                        <div className="form-btn-blk">
                            <button className="form-btn w-100 fw-medium text-white text-capitalize" onClick={handleSubmit}>{loading ? <PulseLoader color="#ffffff" size={15} /> : 'Send OTP'}</button>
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