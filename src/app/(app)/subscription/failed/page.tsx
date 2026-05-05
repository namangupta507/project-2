"use client"

import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Swal from "sweetalert2";

export default function Page() {
    const router = useRouter();
    useEffect(() => {
        Swal.fire({
            title: 'Subscription Failed',
            text: 'Unfortunately, your subscription could not be processed. Please try again or contact support for assistance.',
            icon: 'error',
            allowOutsideClick: false,
            showConfirmButton: false,
            timer: 1800,
        })

    }, [])

    useEffect(() => {
        const timer = setTimeout(() => {
            const fromPath = sessionStorage.getItem("fromPath");
            if (fromPath === 'my-subscription') {
                router.push("/dashboard/my-subscription");
                sessionStorage.removeItem("fromPath");
            } else {

                router.push("/subscription");
            }
        }, 2000);

        return () => clearTimeout(timer);
    }, [router]);

    return (
        <div>
        </div>
    );
}   