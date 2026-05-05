"use client"

import { FlashCardValidationErrors } from "@/src/app/interfaces/Interfaces";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import RouteTracker from "@/src/zustand/routeTrackerStore";
import { useMaterialStore } from "@/src/zustand/store";
import { useEditor } from "@tiptap/react";
import Link from "next/link"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react"

export default function Page() {

    const { topic, setTopic } = useFlashcardStore();
    const router = useRouter()
    const { setFromPath, reset } = useFlashcardStore()

    const [validationErrors, setValidationErrors] = useState<FlashCardValidationErrors>({});

    const validateTopic = async () => {
        const newErrors: FlashCardValidationErrors = {};
        if (!topic.trim()) {
            newErrors.topic = 'Topic is required';
        }
        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    }

    const handleNext = async (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();

        const isValid = await validateTopic();

        if (isValid) {
            setFromPath('topics')
            router.push("/dashboard/flash-cards/create-flash-cards/total-cards");
        }
    };

    useEffect(() => {
        const previous = localStorage.getItem('previousPath')
        console.log("previousPath:", previous)

        if (previous === '/dashboard/flash-cards/create-flash-cards/step-one') {
            console.log("RESET CALLED")
            reset()
        }
    }, [])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/flash-cards">Flashcard</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Create Flashcard Set</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Create Flashcard Set</h1>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-sm-2 g-2 g-sm-4">
                                <div className="col">
                                    <div className="common-outer-card position-relative p-0 vstack justify-content-between h-100">
                                        <div className="steps_box">
                                            <div className="mb-20">
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">2</span> of 4</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">Enter a Topic</h2>
                                            </div>

                                            <div className="form_field">
                                                <label htmlFor="name">Topic</label>
                                                <div className="input_field">
                                                    <input type="text" className="form-control" name="Topic" placeholder="e.g., pharmacology" value={topic}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            if (value.length === 1 && value === ' ') return;
                                                            setTopic(value);
                                                            if (validationErrors.topic) {
                                                                setValidationErrors(prev => ({ ...prev, topic: undefined }));
                                                            }
                                                        }} />
                                                </div>
                                                <span className="text-clr fs-14 fw-medium d-block mt-2">Be specific for belief flashcards, Example: “The causes and effects of high blood pressure”</span>
                                                <span className={`error ${validationErrors.topic ? 'd-block' : 'd-none'}`}> {validationErrors.topic}</span>
                                            </div>

                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href="/dashboard/flash-cards/create-flash-cards/step-one" className="bg_primary_outline_btn fw-medium px-md-4">Back</Link>
                                            <Link href="/dashboard/flash-cards/create-flash-cards/total-cards" className="primary-btn fw-medium px-md-4" onClick={handleNext}>Next</Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="create_flashcard_img_blk vstack justify-content-center">
                                            <h2 className="fs-28 fw-semibold heading-clr mb-2 w-100 text-center">Create Flashcards</h2>
                                            <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Transform your materials into interactive flashcards</h3>
                                            <div className="flashcard_img hstack justify-content-center">
                                                <img src="/assets/images/flashcard.svg" alt="Flashcard" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section >

    )
}