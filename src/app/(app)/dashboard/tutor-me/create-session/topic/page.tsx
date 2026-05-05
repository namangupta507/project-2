"use client"

import { FlashCardValidationErrors } from "@/src/app/interfaces/Interfaces";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useEditor } from "@tiptap/react";
import Link from "next/link"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Page() {

    const { topic, setTopic } = useFlashcardStore();
    const router = useRouter()
    const [validationErrors, setValidationErrors] = useState<FlashCardValidationErrors>({});
    const { setFromPath, reset } = useFlashcardStore()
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
            router.push("/dashboard/tutor-me/create-session/set-learning-goals");
        }
    };

    useEffect(() => {
        const previous = localStorage.getItem('previousPath');
        if (previous === '/dashboard/tutor-me/create-session') {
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
                                        <li className="breadcrumb-item"><Link href="/dashboard/tutor-me">Tutor Me</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Create New Session</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Create New Session</h1>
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
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">2</span> of 3</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-1">What topic do you want to learn about?</h2>
                                                <p className="fs-6 text-clr mb-0">We will generate a comprehensive PowerPoint presentation to teach you about this topic, then create an interactive lesson based on the slides.</p>
                                            </div>
                                            <div>
                                                <div className="form_field">
                                                    <label htmlFor="name">Topic Description</label>
                                                    <div className="input_field">
                                                        <textarea className="form-control" rows={4} placeholder="e.g., The causes and effects of the French Revolution, Photosynthesis and cellular respiration, Introduction to machine learning algorithms..." value={topic}
                                                            onChange={(e) => {
                                                                const value = e.target.value;
                                                                if (value.length === 1 && value === ' ') return;
                                                                setTopic(value);
                                                                if (validationErrors.topic) {
                                                                    setValidationErrors(prev => ({ ...prev, topic: undefined }));
                                                                }
                                                            }} />
                                                    </div>
                                                    <span className={`error ${validationErrors.topic ? 'd-block' : 'd-none'}`}> {validationErrors.topic}</span>
                                                </div>
                                            </div>
                                            <div className="mt-2">
                                                <p className="fs-14 text-clr mb-0">Be as specific as possible to get the best results. Include key concepts or areas you'd like to focus on.</p>
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href="/dashboard/tutor-me/create-session" className="bg_primary_outline_btn fw-medium px-md-4">Back</Link>
                                            <Link href="/dashboard/tutor-me/create-session/set-learning-goals" className="primary-btn fw-medium px-md-4" onClick={handleNext}>Next</Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="create_flashcard_img_blk vstack justify-content-center">
                                            <h2 className="fs-28 fw-semibold heading-clr mb-2 w-100 text-center">Ready to Learn</h2>
                                            <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Choose how you'd like to start your personalized tutoring session</h3>
                                            <div className="flashcard_img hstack justify-content-center">
                                                {/* <img src="assets/images/noun-quiz-icon.svg" alt="Icon" /> */}
                                                <img src="/assets/images/noun-quiz-icon.svg" alt="Icon" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}