"use client";

import { useRouter } from "next/navigation";
import api from "@/src/lib/api";
import Image from "next/image";
import { toast } from "react-toastify";
import { useEffect } from "react";

export default function StepOnePage() {
    const levels = [
        {
            label: "High School",
            icon: "/assets/images/classmate-platform.png",
        },
        {
            label: "College",
            icon: "/assets/images/college-cap.png",
        },
        {
            label: "Grad School",
            icon: "/assets/images/grad-school.png",
        },
        {
            label: "Med School",
            icon: "/assets/images/med-school.png",
        },
        {
            label: "Others",
            icon: "/assets/images/others-platform.png",
        },
    ];
    const router = useRouter();

    const handleNext = async (label: string) => {
        try {
            let value = '';

            if (label === 'High School') {
                value = 'high_school';
            } else if (label === 'College') {
                value = 'college';
            } else if (label === 'Grad School') {
                value = 'grad_school';
            } else if (label === 'Med School') {
                value = 'med_school';
            } else if (label === 'Others') {
                value = 'other';
            }
            const payload = { education_level: value };

            const res = await api.patch(
                "/user/profile/",
                payload
            );
            if (res.status === 200) {
                router.push("/onboarding/step-two");
            }

        } catch (error) {
            toast.error("Failed to update info");
            console.error(error);
        }
    }

    useEffect(() => {
        const token = localStorage.getItem("authToken");
        const userDataString = localStorage.getItem("userData");

        const userData = userDataString ? JSON.parse(userDataString) : null;

        if (token && userData?.education_level) {
            router.push("/dashboard");
        }
    }, []);

    return (
        <div className="credential_main_wrapper position-relative spacer">
            <div className="credential_single_wrapper vstack justify-content-center align-items-center">
                <div className="credential_content_info">
                    <h1>What is your level of education?</h1>
                </div>

                <div
                    className="cred_action_tiles_wrapper cred_level_list w-100 mx-auto hstack justify-content-center flex-wrap gap-4"
                    style={{ maxWidth: 1236 }}
                >
                    {levels.map((level) => (
                        <button
                            key={level.label}
                            type="button"
                            className="cred_tile_item"
                            onClick={() => handleNext(level.label)}
                        >
                            <span className="cred_tile_item_icon">
                                <Image
                                    src={level.icon}
                                    alt={level.label}
                                    width={20}
                                    height={20}
                                    className="rounded-0"
                                />
                            </span>
                            <span className="cred_tile_item_context fw-medium heading-clr">
                                {level.label}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
