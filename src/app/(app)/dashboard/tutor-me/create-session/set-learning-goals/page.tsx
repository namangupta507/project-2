"use client"

import { FlashCardValidationErrors } from "@/src/app/interfaces/Interfaces";
import { CreateTutorMeAPI } from "@/src/redux/actions/tutor-me/CreateTutorMeAction";
import { createTutorMeStateReset } from "@/src/redux/slices/tutor-me/CreateSessionSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useMaterialStore } from "@/src/zustand/store";
import { useEditor } from "@tiptap/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

export default function Page() {
    const { fromPath, setFromPath } = useMaterialStore();
    const router = useRouter()

    const modalRef = useRef<any>(null);

    const dispatch = useDispatch<AppDispatch>()
    const { selectedLibraryId: setId } = useLibraryStore()
    const { setName, language, setLanguage, reset, name, topic, learning_mode, setLearningMode } = useFlashcardStore();

    const { response, loading, error } = useSelector((state: RootState) => state.createTutorMe)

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

    const [validationErrors, setValidationErrors] = useState<FlashCardValidationErrors>({});

    const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();

        if (fromPath === 'materials') {
            router.push("/dashboard/tutor-me/create-session/material");

        } else {
            router.push("/dashboard/tutor-me/create-session/topic");

        }
    }
    const validateForm = () => {
        const newErrors: FlashCardValidationErrors = {};

        if (!language) {
            newErrors.language = 'Language selection is required';
        }

        if (!learning_mode) {
            newErrors.learning_mode = 'Learning mode selection is required';
        }

        if (!name.trim()) {
            newErrors.name = 'Learning goal is required';
        }

        setValidationErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }
    const { materialId, clearAll } = useMaterialStore()
    const handleSubmit = async (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            await dispatch(CreateTutorMeAPI({ study_library: setId, topic: topic, material: materialId, learning_mode: learning_mode, learning_goal: name, language: language }));

        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        if (response) {
            toast.success(response?.detail || "Tutor Me session created successfully!");
            setFromPath('')
            reset()
            dispatch(createTutorMeStateReset())

            router.push("/dashboard/tutor-me");
        }
    }, [response])


    useEffect(() => {
        if (error) {
            toast.error(error?.data || "Failed to create Tutor Me session");
            dispatch(createTutorMeStateReset())
        }
    }, [error])

    console.log(response, "res")

    // useEffect(() => {
    //     if (!modalRef.current) return;

    //     if (loading) {
    //         modalRef.current.show();
    //     } else if (!loading && (response || error)) {
    //         modalRef.current.hide();
    //     }
    // }, [loading, response, error]);

    useEffect(() => {
        if (response) {
            modalRef.current?.hide();

            document.body.classList.remove("modal-open");
            document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

            // toast.success(response?.detail || "Tutor Me session created successfully!");

            setFromPath('');
            reset();
            dispatch(createTutorMeStateReset());

            router.push("/dashboard/tutor-me");
        }
    }, [response]);

    useEffect(() => {
        const modalEl = document.getElementById("prepareSession");

        const interval = setInterval(() => {
            if ((window as any).bootstrap && modalEl) {
                modalRef.current = new (window as any).bootstrap.Modal(modalEl);
                clearInterval(interval);
            }
        }, 100);

        return () => clearInterval(interval);
    }, []);

    console.log(error, "errroorrrr")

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
                                        <h1>Create New Session </h1>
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
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">3</span> of 3</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">Set your learning goals for this lesson</h2>
                                            </div>
                                            <div>
                                                <div className="form_field">
                                                    <label htmlFor="RecapLength">Learning Mode</label>
                                                    <div className="icon_text_bg_check_wrapper hstack gap-3 flex-wrap flex-md-nowrap">
                                                        <div className="icon_text_bg_check_item flex-grow-1 m-0">
                                                            <input
                                                                type="radio"
                                                                name="recapType"
                                                                className="d-none"
                                                                id="explore_LM"
                                                                checked={learning_mode === "explore"}
                                                                onChange={() => {
                                                                    setLearningMode("explore");
                                                                    if (validationErrors.learning_mode) {
                                                                        setValidationErrors(prev => ({ ...prev, learning_mode: undefined }));
                                                                    }
                                                                }}
                                                            />

                                                            <label
                                                                htmlFor="explore_LM"
                                                                className={`checkbox_card common_lgt_primary_card justify-content-start flex-row mw-100 p-3 mb-0 
      ${learning_mode === "explore" ? "active" : ""}`}
                                                            >
                                                                <span className="common_icon_box bg-white">
                                                                    <i className="hgi hgi-stroke hgi-discover-circle text-primary fs-4" />
                                                                </span>
                                                                <div className="calc_div">
                                                                    <h3 className="fs-6 fw-medium heading-clr mb-0">Explore</h3>
                                                                    <p className="fs-14 text-clr mb-0">Flexible, self-paced learning</p>
                                                                </div>
                                                            </label>
                                                        </div>
                                                        <div className="icon_text_bg_check_item flex-grow-1 m-0">
                                                            <input
                                                                type="radio"
                                                                name="recapType"
                                                                className="d-none"
                                                                id="mastery_LM"
                                                                checked={learning_mode === "mastery"}
                                                                onChange={() => {
                                                                    setLearningMode("mastery");
                                                                    if (validationErrors.learning_mode) {
                                                                        setValidationErrors(prev => ({ ...prev, learning_mode: undefined }));
                                                                    }
                                                                }}
                                                            />

                                                            <label
                                                                htmlFor="mastery_LM"
                                                                className={`checkbox_card common_lgt_primary_card justify-content-start flex-row mw-100 p-3 mb-0 
      ${learning_mode === "mastery" ? "active" : ""}`}
                                                            >
                                                                <span className="common_icon_box bg-white">
                                                                    <i className="hgi hgi-stroke hgi-checkmark-circle-01 text-primary fs-4" />
                                                                </span>
                                                                <div className="calc_div">
                                                                    <h3 className="fs-6 fw-medium heading-clr mb-0">Mastery</h3>
                                                                    <p className="fs-14 text-clr mb-0">Thorough, guided learning</p>
                                                                </div>
                                                            </label>
                                                        </div>
                                                    </div>
                                                    <span className={`error ${validationErrors.learning_mode ? 'd-block' : 'd-none'}`}>
                                                        {validationErrors.learning_mode}
                                                    </span>
                                                </div>
                                                <div className="form_field">
                                                    <label htmlFor="name">What is your learning goal for this session? (optional)</label>
                                                    <div className="input_field">
                                                        <input type="text" className="form-control" name="What is your learning goal for this session? (optional)" placeholder="help me learn about this" value={name}
                                                            onChange={(e) => {
                                                                const value = e.target.value;
                                                                if (value.length === 1 && value === ' ') return;
                                                                setName(value);
                                                                if (validationErrors.name) {
                                                                    setValidationErrors(prev => ({ ...prev, name: undefined }));
                                                                }
                                                            }} />
                                                    </div>
                                                    <span className={`error ${validationErrors.name ? 'd-block' : 'd-none'}`}> {validationErrors.name ? 'Leaning goal is required' : ''}</span>
                                                </div>
                                                <div className="form_field">
                                                    <label htmlFor="name">What language would you like your test or quiz to be in?</label>
                                                    <div className="input_field">
                                                        <select
                                                            className="form-select"
                                                            value={language}
                                                            onChange={(e) => {
                                                                setLanguage(e.target.value);

                                                                if (validationErrors.language) {
                                                                    setValidationErrors(prev => ({ ...prev, language: undefined }));
                                                                }
                                                            }}
                                                        >
                                                            <option value="">Select Language</option>
                                                            {languages.map((lang) => (
                                                                <option key={lang.value} value={lang.value}>
                                                                    {lang.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <span className={`error ${validationErrors.language ? 'd-block' : 'd-none'}`}> {validationErrors.language}</span>
                                                </div>
                                                <div className="form_field">
                                                    <label htmlFor="name">Select Pages <span style={{ color: '#F44336' }}>*</span></label>
                                                    <div className="input_field">
                                                        <select className="form-select">
                                                            <option value="Select">Select</option>
                                                            <option value="USGB English">USGB English</option>
                                                        </select>
                                                    </div>
                                                    <span className="error d-none">This is required field</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href="#" className="bg_primary_outline_btn fw-medium px-md-4" onClick={handleBack}>Back</Link>
                                            <a href="#" className="primary-btn fw-medium px-md-4" onClick={((e) => {
                                                e.preventDefault();
                                                handleSubmit(e)
                                            })}>{loading ? <PulseLoader color="#ffffff" size={15} /> : 'Create Session'}</a>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="create_flashcard_img_blk vstack justify-content-center">
                                            <h2 className="fs-28 fw-semibold heading-clr mb-2 w-100 text-center">Ready to Learn</h2>
                                            <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Choose how you'd like to start your personalized tutoring session</h3>
                                            <div className="flashcard_img hstack justify-content-center">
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

            {/* Preparing your Tutor Me session Modal */}
            <div className="modal fade" id="prepareSession" tabIndex={-1} aria-labelledby="prepareSessionLabel" aria-hidden="true" data-bs-backdrop="static">
                <div className="modal-dialog modal-dialog-centered modal-638">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-body px-0 pb-0">
                            <div className="modal_content_wrapper">
                                <div className="common-outer-card p-0 bg-transparent rounded-0 border-0">
                                    <div className="vstack justify-content-center align-items-center gap-2 mb-10">
                                        <span className="common_icon_box bg-transparent rounded-0" style={{ width: 103, height: 103 }}>
                                            <img src="/assets/images/cute-tiger-1.png" alt="cute-tiger" />
                                        </span>
                                        <div>
                                            <h3 className="fs-5 fw-semibold heading-clr mb-2 text-center">Preparing your Tutor Me session</h3>
                                            <p className="text-clr fs-14 fw-medium mb-0 text-center">This may take a few moments...</p>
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