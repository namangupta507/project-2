"use client"

import { FlashCardValidationErrors } from "@/src/app/interfaces/Interfaces";
import { CreateTestAndQuizesAPI } from "@/src/redux/actions/test-and-quizes/CreateTestAndQuizesAction";
import { createTestsAndQuizesStateReset } from "@/src/redux/slices/test-and-quizes/CreateTestAndQuizesSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useMaterialStore } from "@/src/zustand/store";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

export default function Page() {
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
    const { fromPath, setFromPath } = useMaterialStore();
    const router = useRouter()
    const { selectedLibraryId: setId, selectedFolderId } = useLibraryStore()
    const dispatch = useDispatch<AppDispatch>()
    const { setName, language, setLanguage, quizFillBlank, quizMultipleChoice, freeResponse, testOrQuizType, shortAnswer, true_false, name, reset, pre_med_1, pre_med_2, pre_med_3, pre_med_4, pre_med_5,
        pre_med_6, pre_med_7, pre_med_8, pre_med_9, pre_med_10,
        pre_med_11, pre_med_12,
        nursing_1,
        nursing_2,
        nursing_3 } = useFlashcardStore();
    const { materialId, clearAll } = useMaterialStore()

    const [validationErrors, setValidationErrors] = useState<FlashCardValidationErrors>({});

    const { response, loading, error } = useSelector((state: RootState) => state.createTestAndQuizes)

    const validateForm = async () => {
        const newErrors: FlashCardValidationErrors = {};

        if (!name.trim()) {
            newErrors.name = "Name is required";
        }

        if (!language) {
            newErrors.language = "Language is required";
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    }

    const handleSubmit = async (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        try {
            console.log(validateForm, "validateForm")
            const isValid = await validateForm();

            if (!isValid) return;
            console.log('hit')
            const folderId = localStorage.getItem("selectedFolderId");
            const payload: any = {
                title: name,
                language: language,
                multiple_choice: quizMultipleChoice,
                true_false: true_false,
                fill_in_blank: quizFillBlank,
                short_answer: shortAnswer,
                free_response: freeResponse,
                is_test: testOrQuizType,
                library: setId,
                folder: folderId,
                exam_specific: {
                    mcat_step_1_style: pre_med_1,
                    mcat_step_2_style: pre_med_2,
                    complex_step_1_style: pre_med_3,
                    complex_step_2_style: pre_med_4,
                    complex_step_3_style: pre_med_5,
                    complex_step_4_style: pre_med_6,
                    complex_step_5_style: pre_med_7,
                    usmle_step_1: pre_med_8,
                    usmle_step_2: pre_med_9,
                    usmle_step_3: pre_med_10,
                    usmle_step_4: pre_med_11,
                    usmle_step_5: pre_med_12,
                    usmle_step_1_style: nursing_1,
                    usmle_step_2_style: nursing_2,
                    nclex_style: 0,
                    ngnclex: nursing_3
                },
                ...(fromPath === 'flashcard-screen'
                    ? { flash_card_id: materialId }
                    : { material_id: materialId })
            };
            await dispatch(CreateTestAndQuizesAPI(
                payload
            ))
        } catch (error) {
            console.log(error, "error in topics apis")
        }

    }

    useEffect(() => {
        const previous = localStorage.getItem('previousPath')

        if (previous === '/dashboard/tests/create-quiz/add-quantity') {
            setName('')
            setLanguage('')
        }
    }, [])

    useEffect(() => {
        if (response) {
            toast.success(response?.detail || 'Test And Quiz created successfully')
            dispatch(createTestsAndQuizesStateReset())
            reset()
            setFromPath('');
            clearAll();
            if (selectedFolderId) {
                router.push(`/dashboard/tests/folder-detail/${selectedFolderId}`)
            } else {
                router.push('/dashboard/tests')
            }
        }
    }, [response])

    useEffect(() => {
        if (error) {
            toast.error(error?.data || 'Something went wrong')
            dispatch(createTestsAndQuizesStateReset())
        }

    }, [error])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/tests">Quiz &amp; Tests</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Create New Quiz</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Create New Quiz</h1>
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
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">4</span> of 4</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">Additional Settings</h2>
                                                <p className="text-clr fw-medium mb-0 mt-1">Configure name, language and plugins for your flashcards</p>
                                            </div>
                                            <div>
                                                <div className="form_field">
                                                    <label htmlFor="name">What would you like to name your test or quiz?</label>
                                                    <div className="input_field">
                                                        <input type="text" className="form-control" name="What would you like to name your flashcards?" placeholder="e.g., pharmacology" value={name}
                                                            onChange={(e) => {
                                                                const value = e.target.value;
                                                                if (value.length === 1 && value === ' ') return;
                                                                setName(value);
                                                                if (validationErrors.name) {
                                                                    setValidationErrors(prev => ({ ...prev, name: undefined }));
                                                                }
                                                            }} />
                                                    </div>
                                                    <span className={`error ${validationErrors.name ? 'd-block' : 'd-none'}`}> {validationErrors.name}</span>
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
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href="/dashboard/tests/create-quiz/add-quantity" className="bg_primary_outline_btn fw-medium px-md-4">Back</Link>
                                            <Link href="#" className="primary-btn fw-medium px-md-4" onClick={handleSubmit}>{loading ? <PulseLoader color="#ffffff"
                                                size={15} /> : 'Create Quiz'}</Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="create_flashcard_img_blk vstack justify-content-center">
                                            <h2 className="fs-28 fw-semibold heading-clr mb-2 w-100 text-center">Create a Quiz</h2>
                                            <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Generate practice questions from your study materials</h3>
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
        </section>
    )
}