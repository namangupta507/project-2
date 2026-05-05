"use client"

import { UpdateProfileAPI } from "@/src/redux/actions/profile/UpdateProfileAction";
import { updateProfileStateReset } from "@/src/redux/slices/profile/UpdateProfileSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

export default function Page() {
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>()
    const { response, error, loading } = useSelector((state: RootState) => state.updateProfile);
    const languages = [
        { label: "English", value: "en", icon: "/assets/images/english-lang.png" },
        { label: "Hindi", value: "hi", icon: "/assets/images/hindi-lang.png" },
        { label: "Chinese", value: "zh", icon: "/assets/images/chinese-lang.png" },
        { label: "Portuguese (Brazillian)", value: "pt-br", icon: "/assets/images/portuguese-lang.png" },
        { label: "Thai", value: "th", icon: "/assets/images/thai-lang.png" },
        { label: "German", value: "de", icon: "/assets/images/german-lang.png" },
        { label: "French", value: "fr", icon: "/assets/images/french-lang.png" },
        { label: "Japanese", value: "ja", icon: "/assets/images/japanese-lang.png" },
        { label: "Arabic", value: "ar", icon: "/assets/images/arabic-lang.png" },
        { label: "Russian", value: "ru", icon: "/assets/images/russian-lang.png" },
    ];

    const handleNext = async (value: string) => {
        try {
            await dispatch(UpdateProfileAPI({ language: value }));
        } catch (err: any) {
            toast.error(err?.detail || "Something went wrong");
        }
    };

    useEffect(() => {
        if (response) {
            toast.success(response?.detail || "Profile updated");
            dispatch(updateProfileStateReset());
            router.push("/onboarding/step-one");
        }
    }, [response]);

    useEffect(() => {
        if (error) {
            toast.error(error?.data || "Failed to update profile");
            dispatch(updateProfileStateReset());
        }
    }, [error]);

    useEffect(() => {
        const token = localStorage.getItem("authToken");
        const userDataString = localStorage.getItem("userData");

        const userData = userDataString ? JSON.parse(userDataString) : null;

        if (token && userData?.language) {
            router.push("/dashboard");
        }
    }, []);

    return (
        <div className="credential_main_wrapper position-relative spacer">
            <a href="#!" className="outline-btn back_btn"><i className="hgi hgi-stroke hgi-arrow-left-01 fs-5" /> Back</a>
            <div className="credential_single_wrapper vstack justify-content-center align-items-center">
                <div className="credential_content_info">
                    <h1>Select Your Language</h1>
                    <p className="mb-0 credential_sub_heading">Choose the language you'd like to use for your learning experience</p>
                </div>
                <div className="cred_action_tiles_wrapper w-100 mx-auto hstack justify-content-center flex-wrap gap-4" style={{ maxWidth: 816 }}>
                    {languages.map(lang => (
                        <button
                            key={lang.value}
                            className="cred_tile_item"
                            onClick={() => handleNext(lang.value)}
                            disabled={loading}
                        >
                            <span className="cred_tile_item_icon">
                                <img src={lang.icon} alt={lang.label} />
                            </span>
                            <span className="cred_tile_item_context fw-medium heading-clr">
                                {lang.label}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}