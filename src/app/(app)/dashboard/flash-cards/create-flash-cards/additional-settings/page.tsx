"use client"

import { FlashCardValidationErrors } from "@/src/app/interfaces/Interfaces";
import { IncreeementDecreementAPI } from "@/src/redux/actions/flash-card/IncreementDecreementAction";
import { IncreementDecreementSlice, increementDecreementStateReset } from "@/src/redux/slices/flash-card/IncreementDecreementSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useMaterialStore } from "@/src/zustand/store";
import Link from "next/link"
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

    const router = useRouter();

    // const [libraryId, setLibraryId] = useState('')
    const { selectedLibraryId, selectedFolderId } = useLibraryStore()

    const dispatch = useDispatch<AppDispatch>()
    const { topic, setName, language, setLanguage, termDefinition, cloze, audio, multipleChoice, fillBlank, name, reset } = useFlashcardStore();
    const { materialId, clearAll } = useMaterialStore()

    console.log(topic, "topic")
    const { response, loading, error } = useSelector((state: RootState) => state.increementDecreement)

    const [validationErrors, setValidationErrors] = useState<FlashCardValidationErrors>({});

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
            await dispatch(IncreeementDecreementAPI({
                term_definition: termDefinition,
                audio: audio,
                multiple_choice: multipleChoice,
                fill_in_blank: fillBlank,
                cloze: cloze,
                language: language,
                topic: topic,
                title: name,
                material: materialId,
                library: selectedLibraryId,
                // folder: selectedFolderId
                folder: folderId
            }))
        } catch (error) {
            console.log(error, "error in topics apis")
        }

    }

    console.log(response, "res")
    useEffect(() => {
        if (response) {
            toast.success(response?.detail || 'Flashcards added successfully')
            dispatch(increementDecreementStateReset());
            reset();
            clearAll()
            const fromPath = localStorage.getItem('addFrom');

            if (fromPath === 'tests') {
                // ✅ remove after using
                localStorage.removeItem('addFrom')
                router.push('/dashboard/tests/create-quiz/select-flash-card')
            } else if (selectedFolderId) {
                router.push(`/dashboard/flash-cards/folder-detail/${selectedFolderId}`)
            } else {

                router.push(`/dashboard/flash-cards/detail/${response.data.id}`)
            }
        }
    }, [response])

    useEffect(() => {
        if (error) {
            toast.error(error?.data)
            dispatch(increementDecreementStateReset());
        }
    }, [error])

    // useEffect(() => {
    //     const id = localStorage.getItem("selectedStudyLibraryId") || ""
    //     setLibraryId(id)
    // }, [])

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
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">4</span> of 4</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">Additional Settings</h2>
                                                <p className="text-clr fw-medium mb-0 mt-1">Configure name, language and plugins for your flashcards</p>
                                            </div>
                                            <div>
                                                <div className="form_field">
                                                    <label htmlFor="name">What would you like to name your flashcards?</label>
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
                                                    <label htmlFor="name">What language would you like your flashcards to be in?</label>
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
                                            <Link href="/dashboard/flash-cards/create-flash-cards/total-cards" className="bg_primary_outline_btn fw-medium px-md-4">Back</Link>
                                            <Link href="#" className="primary-btn fw-medium px-md-4" onClick={handleSubmit}>{loading ? <PulseLoader color="#ffffff" size={15} /> : 'Create Flashcard'}</Link>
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
        </section>

    )
}