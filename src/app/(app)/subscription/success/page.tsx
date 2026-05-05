"use client"

import { LoginUserData } from "@/src/app/interfaces/Interfaces";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import Swal from "sweetalert2";

export default function Page() {

    const router = useRouter();

    useEffect(() => {
        Swal.fire({
            title: 'Subscription Successful',
            text: 'Thank you for subscribing! Your subscription was successful.',
            icon: 'success',
            allowOutsideClick: false,
            showConfirmButton: false,
            timer: 1800,
        })

        // ✅ ADD THIS
        sessionStorage.removeItem("subscription_expired");
        sessionStorage.removeItem("subscription_popup_shown");
    }, [])

    useEffect(() => {
        const storedUserData = localStorage.getItem('userData');

        console.log(storedUserData, "storedUserData")

        if (!storedUserData) {
            // redirect to login after 2 seconds if no user data
            const timeout = setTimeout(() => {
                router.push("/login");
            }, 2000);
            return () => clearTimeout(timeout);
        }

        // Parse the JSON string into an object
        const userData: LoginUserData = JSON.parse(storedUserData);

        const timeout = setTimeout(() => {
            // if (!userData?.education_level) {
            //     router.push("/onboarding/step-one");
            // } else if (!userData.referral_source) {
            //     router.push("/onboarding/step-two");
            // } else {
            const fromPath = sessionStorage.getItem("fromPath");
            if (fromPath === 'my-subscription') {
                router.push("/dashboard/my-subscription");
                sessionStorage.removeItem("fromPath");
            } else {

                router.push("/dashboard");
            }
            // }
        }, 2000);

        // Clean up the timeout if the component unmounts
        return () => clearTimeout(timeout);
    }, [router]);

    return (
        <div>
        </div>
    );
}