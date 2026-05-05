"use client";

import Image from "next/image";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { login } from "@/src/lib/auth";
import Link from "next/link";
import { LoginUserData, LoginValidationErrors } from "../../interfaces/Interfaces";
import { LoginAPI } from "@/src/redux/actions/auth/LoginAction";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { loginStateReset } from "@/src/redux/slices/auth/LoginSlice";
import { AuthContext } from "../../context/AuthContext";
import { PulseLoader } from "react-spinners";
import { useGoogleLogin } from "@react-oauth/google";
import Script from "next/script";
import { SocialLoginAPI } from "@/src/redux/actions/auth/SocialLoginAction";
import { socialLoginStateReset } from "@/src/redux/slices/auth/SocialLoginSlice";
import axios from "axios";
import { getToken } from "firebase/messaging";
import { getFirebaseMessaging } from "@/src/lib/firebase";

export default function LoginPage() {
    const { login: contextLogin, isAuthenticated } = useContext(AuthContext);
    const [email, setEmail] = useState("");
    const [fcmToken, setFcmToken] = useState<string | null>(null);
    const [loadingProvider, setLoadingProvider] = useState<"google" | "apple" | null>(null);
    const [password, setPassword] = useState("");
    const dispatch = useDispatch<AppDispatch>()
    const [passwordShown, setPasswordShown] = useState(false);
    const [appleLoaded, setAppleLoaded] = useState(false);
    const { response, loading, error } = useSelector((state: RootState) => state.login);
    const { response: SocialLoginResponse, loading: SocialLoginLoading, error: SocialLoginError } = useSelector((state: RootState) => state.socialLogin);
    const [validationErrors, setValidationErrors] = useState<LoginValidationErrors>({});

    const router = useRouter();

    const handleGoogleLogin = useGoogleLogin({

        onSuccess: response => {

            console.log(response, "googleloginresponse")
            try {
                setLoadingProvider("google");
                dispatch(SocialLoginAPI({ token: response.access_token, platform: 'google', fcm: { token: fcmToken } }))
            } catch (error: any) {
                toast.error(error?.detail)
            }
        },

    });

    const requestNotificationPermission = async () => {
        try {
            const messaging = await getFirebaseMessaging();
            if (!messaging) return;

            let token = null;

            if (Notification.permission === "granted") {
                token = await getToken(messaging, {
                    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
                });
            } else {
                const permission = await Notification.requestPermission();

                if (permission === "granted") {
                    token = await getToken(messaging, {
                        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
                    });
                }
            }

            if (token) {
                console.log("FCM Token:", token);
                setFcmToken(token); // ✅ SAVE IT
            }

        } catch (err) {
            console.error(err);
        }
    };

    // Apple Sign-in handler, using Apple's JS SDK
    const handleAppleLogin = async () => {
        try {
            if (!(window as any).AppleID) {
                toast.error("Apple login not ready");
                return;
            }

            const response = await (window as any).AppleID.auth.signIn();

            const { authorization } = response;
            const id_token = authorization?.id_token;

            if (id_token) {
                setLoadingProvider("apple");
                dispatch(
                    SocialLoginAPI({
                        token: id_token,
                        platform: "apple",
                        fcm: { token: fcmToken }
                    })
                );
            } else {
                setLoadingProvider(null);
                toast.error("Apple login failed");
            }
        } catch (error) {
            setLoadingProvider(null);
            console.log("Apple login error", error);
        }
    };

    console.log(SocialLoginResponse, "SocialLoginResponse")

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        if (validationErrors.email) {
            setValidationErrors(prev => ({ ...prev, email: '' }));
        }
    };

    const validateForm = () => {
        const newErrors: LoginValidationErrors = {};
        // Email validation
        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Invalid email address';
        }
        // Password validation
        if (!password) {
            newErrors.password = 'Password is required';
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (!validateForm()) return;
            await dispatch(LoginAPI({ email, password, fcm: { token: fcmToken } }))
        } catch (error: any) {
            toast.error(error?.detail);
        }
    }

    // useEffect(() => {
    //     if (!appleLoaded) return;

    //     if (!(window as any).AppleID) return;

    //     (window as any).AppleID.auth.init({
    //         clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID,
    //         scope: "name email",
    //         redirectURI: process.env.NEXT_PUBLIC_APPLE_REDIRECT_URL,
    //         usePopup: true,
    //     });

    //     console.log("Apple SDK initialized");
    // }, [appleLoaded]);

    useEffect(() => {
        if (response?.data) {
            toast.success("Login successful!");
            contextLogin(response.access, response.refresh, response.data, response.device);
            setValidationErrors({});
            setEmail('');
            setPassword('');

            if (!response.data.language) {
                router.push("/onboarding/language");
            } else if (response.data.language && !response.data.education_level) {
                router.push("/onboarding/step-one");
            } else if (response.data.education_level && response.data.language && !response.data.referral_source) {
                router.push("/onboarding/step-two");
            } else if (response.data.education_level && response.data.language && response.data.referral_source && !response.data.is_subscription) {
                router.push("/subscription");
            } else {
                console.log("reaching login")
                router.push("/dashboard/chat");
            }
            dispatch(loginStateReset());
        }
    }, [response])

    useEffect(() => {
        const timer = setTimeout(() => {
            requestNotificationPermission();
        }, 1000); // delay helps avoid blocking

        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (SocialLoginResponse?.data) {
            toast.success("Login successful!");
            contextLogin(SocialLoginResponse.access, SocialLoginResponse.refresh, SocialLoginResponse.data, SocialLoginResponse.device);

            if (!SocialLoginResponse.data.language) {
                router.push("/onboarding/language");
            } else if (SocialLoginResponse.data.language && !SocialLoginResponse.data.education_level) {
                router.push("/onboarding/step-one");
            } else if (SocialLoginResponse.data.education_level && SocialLoginResponse.data.language && !SocialLoginResponse.data.referral_source) {
                router.push("/onboarding/step-two");
            } else if (SocialLoginResponse.data.education_level && SocialLoginResponse.data.language && SocialLoginResponse.data.referral_source && !SocialLoginResponse.data.is_subscription) {
                router.push("/subscription");
            } else {
                router.push("/dashboard/chat");
            }
            dispatch(socialLoginStateReset());
        }
    }, [SocialLoginResponse])

    useEffect(() => {
        if (error) {
            toast.error(error?.data || "Login failed. Please try again.");
            dispatch(loginStateReset());
            setValidationErrors({});

            if (error?.data == "Your email address is not verified.") {
                sessionStorage.setItem("verify_email", email);
                sessionStorage.setItem("otp_timer", "60");
                router.push('/otp-verification');
            }
        }
    }, [error])

    useEffect(() => {
        if (SocialLoginError) {
            toast.error(SocialLoginError?.data || "Login failed. Please try again.");
            dispatch(socialLoginStateReset());
        }
    }, [SocialLoginError])

    useEffect(() => {
        const token = localStorage.getItem("authToken");
        const userDataRaw = localStorage.getItem("userData");

        if (token && userDataRaw) {

            const userData = JSON.parse(userDataRaw);

            if (token && userData.education_level && userData.referral_source && userData?.is_subscription) {
                router.replace("/dashboard/chat");
            }
            if (token && !userData?.language) {
                router.replace("/onboarding/language");
            }
            if (token && userData?.language && !userData.education_level) {
                router.replace("/onboarding/step-one");
            }
            if (token && userData?.language && userData.education_level && !userData.referral_source) {
                router.replace("/onboarding/step-two");
            }
            if (token && userData?.language && userData.education_level && userData.referral_source && !userData?.is_subscription) {
                router.replace("/subscription");
            }
        }
    }, [router]);

    return (
        <>
            <Script
                src="https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js"
                strategy="afterInteractive"
                onLoad={() => {
                    if ((window as any).AppleID) {
                        (window as any).AppleID.auth.init({
                            clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID,
                            scope: "name email",
                            redirectURI: process.env.NEXT_PUBLIC_APPLE_REDIRECT_URL,
                            usePopup: true,
                        });

                        console.log("Apple SDK initialized");
                    }
                }}
            />
            <div className="credential_main_wrapper">
                <div className="credential_form_wrapper">
                    <div className="credential_form_card">
                        <div className="credential_content_info">
                            <h1>Welcome back to Nursify</h1>
                            <p className="mb-0 credential_sub_heading">
                                Your launchpad to learn
                            </p>
                        </div>

                        <form autoComplete="off">
                            <div className="form_field_wrapper">
                                <div className="form_field">
                                    <label htmlFor="email">Email</label>
                                    <div className="input_field">
                                        <input
                                            type="email"
                                            id="email"
                                            // className={`form-control ${errors.email ? "is-invalid" : ""}`}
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
                                    <label htmlFor="loginPassword">Password</label>
                                    <div className="input_field">
                                        <input
                                            type={passwordShown ? "text" : "password"}
                                            id="loginPassword"
                                            className="form-control"
                                            value={password}
                                            name="user_pass"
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
                                            style={{ paddingRight: "45px" }}
                                        />

                                        <span className="eye-icon" onClick={() => setPasswordShown(prev => !prev)}><i className={`fa-regular ${passwordShown ? "fa-eye" : "fa-eye-slash"}`} /></span>

                                    </div>
                                    {validationErrors.password &&
                                        <p className="text-danger">{validationErrors.password}</p>}
                                </div>
                            </div>

                            <div className="forgot_action_block d-flex justify-content-end mt-1">
                                <Link
                                    href="/forgot-password"
                                    className="forgotpsw-link fw-medium text-primary text-decoration-none"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            <div className="form-btn-blk">
                                <button
                                    type="submit"
                                    onClick={handleLogin}
                                    className="form-btn w-100 fw-medium text-white"
                                >
                                    {loading ? <PulseLoader color="#ffffff" size={15} /> : 'Login'}
                                </button>
                            </div>
                        </form>

                        <div className="other_option_blk">
                            <div className="hr-divider">
                                <span className="or-with">Or Login with</span>
                            </div>

                            <div className="links-blk">
                                <Link href={''} className="social-link google-link" onClick={() => handleGoogleLogin()}>
                                    {loadingProvider === "google"
                                        ? <PulseLoader color="#000000" size={15} />
                                        :
                                        <>
                                            <span className="link-icon">
                                                <Image src="/assets/images/google.svg" width={32} height={32} alt="Google" />
                                            </span>
                                            <span className="link-title">Google</span>
                                        </>}
                                </Link>

                                <Link href={''} className="social-link apple-link" onClick={() => handleAppleLogin()}>
                                    {loadingProvider === "apple"
                                        ? <PulseLoader color="#000000" size={15} /> :
                                        <>
                                            <span className="link-icon">
                                                <Image src="/assets/images/apple.svg" width={32} height={32} alt="Apple" />
                                            </span>
                                            <span className="link-title">Apple</span>
                                        </>}
                                </Link>
                            </div>
                        </div>

                        <div className="credential_options_wrapper">
                            <p className="fw-normal text-clr text-center mb-0">
                                Don’t have an account?{" "}
                                <Link
                                    href="/register"
                                    className="text-primary fw-medium text-decoration-none"
                                >
                                    Create new account
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>

                <div className="credential_content_outer">
                    <div className="credential_content_wrapper" >
                        <div className="credential_logo" />
                        {/* <Image src="assets/images/nursify-logo.svg" width={100} height={100} alt="Logo" /> */}
                    </div>
                </div>
            </div >
        </>
    );
}
