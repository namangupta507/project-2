"use client";

import { useState, useRef, useEffect } from "react";
import { toast } from "react-toastify";
import { verifyOtp } from "@/src/lib/auth";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { SendOtpAPI } from "@/src/redux/actions/auth/SendOtpAction";
import { sendOtpStateReset } from "@/src/redux/slices/auth/SendOtpSlice";
import { PulseLoader } from "react-spinners";

export default function OtpVerificationPage() {
    const [counter, setCounter] = useState<number | null>(null);
    const [canResend, setCanResend] = useState(false);
    const dispatch = useDispatch<AppDispatch>()
    const OTP_LENGTH = 4;

    const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
    const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
    const { response, loading, error } = useSelector((state: RootState) => state.sendOtp);
    const router = useRouter();

    const email =
        typeof window !== "undefined"
            ? sessionStorage.getItem("verify_email")
            : null;

    const onResend = () => {
        if (!canResend) return;
        handleResend();
        setCounter(60); // reset timer
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) {
            toast.error("Email not found. Please sign up again.");
            return;
        }

        const otpValue = otp.join("");

        if (otpValue.length !== 4) {
            toast.error("Please enter the complete 4-digit OTP");
            return;
        }

        try {
            await verifyOtp({
                email,
                otp: Number(otpValue),
                resend: false,
            });

            toast.success("OTP verified successfully");
            const otp_type = sessionStorage.getItem('otp_type')
            if (!otp_type) {
                sessionStorage.removeItem("verify_email");
                router.push("/login");
            } if (otp_type === 'forgot_password') {
                router.push("/reset-password");

                sessionStorage.removeItem("otp_type");
                return;
            }
        } catch {
            toast.error("Invalid OTP. Please try again.");
        }
    };

    const handleResend = async () => {
        if (!email) {
            toast.error("Email not found. Please sign up again.");
            return;
        }
        try {
            await dispatch(SendOtpAPI({ email }))
        } catch (error: any) {
            toast.error(error?.detail)
        }
    }

    const handleChange = (index: number, value: string) => {
        if (!/^\d?$/.test(value)) return; // allow only single digit

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Move to next input
        if (value && index < OTP_LENGTH - 1) {
            inputsRef.current[index + 1]?.focus();
        }
    };


    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
    };


    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();

        const pastedData = e.clipboardData
            .getData("text")
            .slice(0, OTP_LENGTH)
            .split("");

        if (!pastedData.every((char) => /^\d$/.test(char))) return;

        setOtp(pastedData);

        pastedData.forEach((_, index) => {
            if (inputsRef.current[index]) {
                inputsRef.current[index]!.value = pastedData[index];
            }
        });

        inputsRef.current[pastedData.length - 1]?.focus();
    };

    useEffect(() => {
        // initialize counter only on the client
        const savedTime = sessionStorage.getItem("otp_timer");
        setCounter(savedTime ? Number(savedTime) : 60);
    }, []);

    useEffect(() => {
        if (response) {
            toast.success("OTP sent successfully to your email.");
            dispatch(sendOtpStateReset())
        }
    }, [response]);

    useEffect(() => {
        if (error) {
            toast.error(error?.data || 'Something went wrong. Please try again.');
            dispatch(sendOtpStateReset())
        }
    }, [error]);

    useEffect(() => {
        if (counter === null) return; // not initialized yet

        if (counter === 0) {
            setCanResend(true);
            sessionStorage.removeItem("otp_timer"); // clear saved timer
            return;
        }

        setCanResend(false);
        sessionStorage.setItem("otp_timer", String(counter)); // save timer

        const timer = setTimeout(() => {
            setCounter(prev => (prev !== null ? prev - 1 : 0));
        }, 1000);

        return () => clearTimeout(timer);
    }, [counter]);

    return (
        <div className="credential_main_wrapper">
            <div className="credential_form_wrapper">
                <div className="credential_form_card">
                    <div className="credential_content_info">
                        <h1>OTP Verification</h1>
                        <p className="mb-0 credential_sub_heading">
                            Enter the code sent to your email
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form_field_wrapper">
                            <div className="input_field otp_field">
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => {
                                            inputsRef.current[index] = el;
                                        }}
                                        type="text"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        onPaste={handlePaste}
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="form-btn-blk">
                            <button
                                type="submit"
                                className="form-btn w-100 fw-medium text-white"
                            >
                                Verify
                            </button>
                        </div>
                    </form>

                    <div className="have_an-account_blk">
                        <p className="text-center mb-0">
                            Didn’t receive the OTP?
                            <button
                                type="button"
                                onClick={onResend}
                                className="border-0 bg-transparent text-primary fw-medium ms-2"
                                disabled={!canResend || loading}
                            >
                                {loading ? <PulseLoader color="#ff7427" size={10} /> : canResend ? (
                                    'Resend'
                                ) : (
                                    `Resend in ${counter}s`
                                )}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
