"use client"

import Webiste from "@/src/components/website/page"
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

export default function Page() {

    const router = useRouter();
    const dispatch = useDispatch()

    useEffect(() => {
        const token = localStorage.getItem("authToken");
        const userDataString = localStorage.getItem("userData");

        let userData = null;

        try {
            userData = userDataString ? JSON.parse(userDataString) : null;
        } catch (error) {
            console.error("Invalid userData in localStorage");
        }

        const pathname = window.location.pathname;

        if (!token && pathname !== "/website") {
            router.replace("/website");
            return;
        }

        if (token && !userData?.language && pathname !== "/onboarding/language") {
            router.replace("/onboarding/language");
            return;
        }

        if (token && !userData?.education_level && pathname !== "/onboarding/step-one") {
            router.replace("/onboarding/step-one");
            return;
        }

        if (token && !userData?.referral_source && pathname !== "/onboarding/step-two") {
            router.replace("/onboarding/step-two");
            return;
        }

        if (token && !userData?.is_subsrciption && pathname !== "/subscription") {
            router.replace("/subscription");
            return;
        }

        if (token && pathname === "/") {
            router.replace("/dashboard");
        }

    }, [router]);
    return (
        <Webiste />
    )
}