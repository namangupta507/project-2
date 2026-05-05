"use client"

import { FlashCardValidationErrors } from "@/src/app/interfaces/Interfaces";
import { PresentDate } from "@/src/lib/constants";
import { AddFlashCardAPI } from "@/src/redux/actions/flash-card/AddFlashCardAction";
import { addFlashCardStateReset } from "@/src/redux/slices/flash-card/AddFlashCardSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import Link from "next/link"
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

interface HiddenWord {
    word: string;
    start: number;
    end: number;
}

type FlashcardType =
    | "term_definition"
    | "cloze"
    | "fill_blank"
    | "multiple_choice"
    | "image_occlusion";

interface Flashcard {
    id: number;
    type: FlashcardType;

    termText: string;
    descriptionText: string;

    termImage: File | null;
    definitionImage: File | null;

    // For image occlusion
    occlusionImage?: File | null;
    occlusionAreas?: {
        id: number;
        x: number;
        y: number;
        width: number;
        height: number;
    }[];

    // ✅ For multiple choice
    choices?: {
        id: number;
        text: string;
        isCorrect: boolean;
    }[];

    settings: {
        genReverse: boolean;
        termAudio: boolean;
        showTermAudio: boolean;
        definitionAudio: boolean;
        showDefinitionAudio: boolean;
    };
}

export default function Page() {
    const router = useRouter();
    const defaultSettings = {
        genReverse: false,
        termAudio: false,
        showTermAudio: false,
        definitionAudio: false,
        showDefinitionAudio: false
    };
    const termFileRef = useRef<HTMLInputElement | null>(null);
    const definitionFileRef = useRef<HTMLInputElement | null>(null);
    const [settings, setSettings] = useState(defaultSettings);
    const dispatch = useDispatch<AppDispatch>()
    const [type, setType] = useState<FlashcardType>("term_definition");
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    // const [libraryId, setLibraryId] = useState('')
    const { selectedLibraryId } = useLibraryStore()

    const occlusionContainerRef = useRef<HTMLDivElement | null>(null);
    const { response, loading, error } = useSelector((state: RootState) => state.addFlashCard)

    const [validationErrors, setValidationErrors] = useState<FlashCardValidationErrors>({});

    const [drawMode, setDrawMode] = useState(false);
    const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

    const [termText, setTermText] = useState("");
    const [descriptionText, setDescriptionText] = useState("");

    const [hiddenWords, setHiddenWords] = useState<HiddenWord[]>([]);

    const [termImage, setTermImage] = useState<File | null>(null);
    const [definitionImage, setDefinitionImage] = useState<File | null>(null);

    const [choices, setChoices] = useState([
        { id: 1, text: "", isCorrect: false },
        { id: 2, text: "", isCorrect: false }
    ]);

    const [isDrawing, setIsDrawing] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });

    // const [settings, setSettings] = useState({
    //     genReverse: false,
    //     termAudio: false,
    //     showTermAudio: false,
    //     definitionAudio: false,
    //     showDefinitionAudio: false
    // });

    const [occlusionImage, setOcclusionImage] = useState<File | null>(null);
    const [occlusionAreas, setOcclusionAreas] = useState<
        { id: number; x: number; y: number; width: number; height: number, text?: string }[]

    >([]);

    const [currentRect, setCurrentRect] = useState<{
        x: number;
        y: number;
        width: number;
        height: number;
    } | null>(null);

    const resetAllStates = () => {
        setTermText("");
        setDescriptionText("");
        setHiddenWords([]);

        setTermImage(null);
        setDefinitionImage(null);

        setChoices([
            { id: 1, text: "", isCorrect: false },
            { id: 2, text: "", isCorrect: false }
        ]);

        // setSettings({
        //     genReverse: false,
        //     termAudio: false,
        //     showTermAudio: false,
        //     definitionAudio: false,
        //     showDefinitionAudio: false
        // });
        setSettings(defaultSettings)

        setOcclusionImage(null);
        setOcclusionAreas([]);
        setDrawMode(false);
        setIsDrawing(false);
        setCurrentRect(null);
        setValidationErrors({})
    };

    console.log(settings.genReverse, "genrecveerse")

    const validateFlashcard = (card: Flashcard): boolean => {
        const newErrors: FlashCardValidationErrors = {};

        // Only validate termText if card type uses it
        if ((card.type === "term_definition" || card.type === "cloze" || card.type === "fill_blank" || card.type === "multiple_choice") && card.termText !== undefined && !card.termText.trim()) {
            newErrors.termText = "Term is required";
        }

        // Only validate descriptionText if card type uses it
        if (card.type === "term_definition" && card.descriptionText !== undefined && !card.descriptionText.trim()) {
            newErrors.definitionText = "Definition is required";
        }

        // Validate choices only for multiple-choice cards
        if (card.type === "multiple_choice" && card.choices) {
            const choiceErrors: Record<number, string> = {};
            card.choices.forEach(choice => {
                if (!choice.text.trim()) {
                    choiceErrors[choice.id] = "Option text is required";
                }
            });
            if (Object.keys(choiceErrors).length > 0) {
                newErrors.choices = choiceErrors;
            }
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, checked } = e.target;

        setSettings((prev) => ({
            ...prev,
            [id]: checked,
        }));
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!drawMode || !occlusionContainerRef.current) return;

        const rect = occlusionContainerRef.current.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setStartPos({ x, y });
        setIsDrawing(true);
    };

    const handleDeleteFlashCard = (id: number) => {
        setFlashcards((prev) => prev.filter((card) => card.id !== id));
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isDrawing || !occlusionContainerRef.current) return;

        const rect = occlusionContainerRef.current.getBoundingClientRect();

        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;

        setCurrentRect({
            x: Math.min(startPos.x, currentX),
            y: Math.min(startPos.y, currentY),
            width: Math.abs(currentX - startPos.x),
            height: Math.abs(currentY - startPos.y),
        });
    };

    const handleMouseUp = () => {
        if (!isDrawing || !currentRect) return;

        setOcclusionAreas(prev => [
            ...prev,
            { ...currentRect, id: Date.now() }
        ]);

        setIsDrawing(false);
        setCurrentRect(null);
    };

    const handleAddChoice = () => {
        if (choices.length >= 4) {
            toast.error("Maximum 4 options allowed");
            return;
        }

        setChoices(prev => [
            ...prev,
            {
                id: Date.now(),
                text: "",
                isCorrect: false
            }
        ]);
    };

    // const handleAddFlashcard = () => {
    //     // Build a temporary card object based on current state to validate
    //     const tempCard: Flashcard = {
    //         id: Date.now(),
    //         type,
    //         termText,
    //         descriptionText,
    //         termImage,
    //         definitionImage,
    //         occlusionImage,
    //         occlusionAreas,
    //         settings,
    //         choices,
    //     };

    //     // Validate only the fields that exist for this card type
    //     if (!validateFlashcard(tempCard)) {
    //         // Validation failed, do not add
    //         console.log("return")
    //         return;
    //     }

    //     if (type === 'image_occlusion') {
    //         if (drawMode === true) {
    //             toast.error('Please exit the draw mode first')
    //             return
    //         }
    //         if (!occlusionAreas || occlusionAreas.length === 0) {
    //             toast.error('Please draw at least one occlusion area');
    //             return;
    //         }
    //         // Check if all drawn areas have some text
    //         const emptyTextArea = occlusionAreas.some(area => !area.text || !area.text.trim());
    //         if (emptyTextArea) {
    //             toast.error('No text for the occlusion areas you selected');
    //             return;
    //         }
    //     }

    //     setFlashcards(prev => [...prev, tempCard]);
    //     resetAllStates();
    // }

    const handleAddFlashcard = () => {

        const tempCard: Flashcard = {
            id: Date.now(),
            type,
            termText,
            descriptionText,
            termImage,
            definitionImage,
            occlusionImage,
            occlusionAreas,
            settings,
            choices,
        };

        resetAllStates()

        if (!validateFlashcard(tempCard)) return;

        // ✅ IMAGE OCCLUSION (always 1 card)
        if (type === "image_occlusion") {
            if (drawMode) {
                toast.error("Please exit the draw mode first");
                return;
            }

            if (!occlusionAreas || occlusionAreas.length === 0) {
                toast.error("Please draw at least one occlusion area");
                return;
            }

            console.log(occlusionAreas, "occl")

            const emptyTextArea = occlusionAreas.some(
                area => !area.text || !area.text.trim()
            );

            if (emptyTextArea) {
                toast.error("No text for the occlusion areas you selected");
                return;
            }

            setFlashcards(prev => [...prev, tempCard]);
            resetAllStates();
            return; // 🚨 STOP HERE
        }

        // ==================================
        // ✅ TERM DEFINITION LOGIC ONLY HERE
        // ==================================

        if (type === "term_definition") {
            const cardsToAdd: Flashcard[] = [tempCard];

            if (settings.genReverse === true) {
                const reverseCard: Flashcard = {
                    id: Date.now() + 1,
                    type: "term_definition", // ✅ force correct type
                    termText: descriptionText,
                    descriptionText: termText,
                    termImage: definitionImage,
                    definitionImage: termImage,
                    occlusionImage: null,
                    occlusionAreas: [],
                    choices: [],
                    settings: { ...settings }, // ✅ clone settings
                };


                cardsToAdd.push(reverseCard);
            }

            setFlashcards(prev => [...prev, ...cardsToAdd]);
            resetAllStates();
            return; // 🚨 STOP HERE
        }

        // ✅ ALL OTHER TYPES → ONLY ONE CARD
        setFlashcards(prev => [...prev, tempCard]);
        resetAllStates();
    };


    // const submitFlashCards = async () => {
    //     if (flashcards?.length == 0) {
    //         toast.error("First add at least one flash card");
    //         return;
    //     }
    //     try {
    //         const payload = flashcards.map(card => ({
    //             flashcard_type: card.type,
    //             term: card.termText,
    //             generate_reverse: card.settings.genReverse || "false",
    //             term_audio_enabled: card.settings?.termAudio ? "true" : "false",
    //             term_show_with_audio: card.settings?.showTermAudio ? "true" : "false",
    //             definition: card.descriptionText,
    //             definition_audio_enabled: card.settings?.definitionAudio ? "true" : "false",
    //             definition_show_with_audio: card.settings?.showDefinitionAudio ? "true" : "false",
    //         }));

    //         await dispatch(AddFlashCardAPI(payload))
    //     } catch (error) {
    //         console.log(error, "error in adding flash cards")
    //     }
    // }

    const submitFlashCards = async () => {
        if (flashcards.length === 0) {
            toast.error("First add at least one flash card");
            return;
        }

        try {
            const payload = flashcards.map((card) => {

                const extractedHiddenWords = extractHiddenWords(card.termText);

                switch (card.type) {

                    case "term_definition":
                        return {
                            flashcard_type: "term_definition",
                            term: card.termText,
                            term_audio_enabled: String(card.settings.termAudio),
                            term_show_with_audio: String(card.settings.showTermAudio),
                            definition: card.descriptionText,
                            term_image: card.termImage,
                            definition_image: definitionImage,
                            definition_audio_enabled: String(card.settings.definitionAudio),
                            definition_show_with_audio: String(card.settings.showDefinitionAudio),

                        };

                    case "cloze":
                        return {
                            flashcard_type: "cloze",
                            term: card.termText,
                            term_audio_enabled: String(card.settings.termAudio),
                            term_show_with_audio: String(card.settings.showTermAudio),
                            term_image: card.termImage,
                            hidden_words: extractedHiddenWords.join(","),

                        };

                    case "fill_blank":
                        return {
                            flashcard_type: "fill_blank",
                            term: card.termText,
                            blank_answers: extractedHiddenWords.join(","),

                        };

                    case "multiple_choice":
                        return {
                            flashcard_type: "multiple_choice",
                            term: card.termText,
                            options: card.choices?.map(choice => ({
                                option_text: choice.text,
                                is_correct: String(choice.isCorrect)
                            })) || [],

                        };

                    default:
                        return null;
                }

            }).filter(Boolean);

            console.log("FINAL PAYLOAD:", payload);

            await dispatch(AddFlashCardAPI({ library: selectedLibraryId, ...payload }));

        } catch (error) {
            console.log("Error submitting flashcards", error);
        }
    };

    const handleRemoveChoice = (id: number) => {
        if (choices.length <= 2) {
            toast.error("Minimum 2 options required");
            return;
        }

        setChoices(prev => prev.filter(choice => choice.id !== id));
    };

    const handleChoiceChange = (id: number, value: string) => {
        setChoices(prev =>
            prev.map(choice =>
                choice.id === id ? { ...choice, text: value } : choice
            )
        );
    };

    const handleCorrectSelect = (id: number) => {
        setChoices(prev =>
            prev.map(choice => ({
                ...choice,
                isCorrect: choice.id === id
            }))
        );
    };

    const extractHiddenWords = (text: string): string[] => {
        const regex = /{{(.*?)}}/g;
        const matches = [];
        let match;

        while ((match = regex.exec(text)) !== null) {
            matches.push(match[1]); // only text inside {{ }}
        }

        return matches;
    };

    const handleHiddenWordAndBlankAction = () => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        if (start === end) {
            toast.error("Please select text first");
            return;
        }

        const selectedText = termText.substring(start, end);

        let newText = "";

        if (type === "cloze") {
            // Hidden word mode → add curly braces
            newText =
                termText.substring(0, start) +
                `{{${selectedText}}}` +
                termText.substring(end);
        } else {
            // Blank mode → add blank line
            const blank = "_".repeat(selectedText.length);

            newText =
                termText.substring(0, start) +
                blank +
                termText.substring(end);

            // Store original word for API
            setHiddenWords(prev => [
                ...prev,
                {
                    word: selectedText,
                    start,
                    end
                }
            ]);
        }

        setTermText(newText);
    };

    console.log(hiddenWords, "hideeen")

    const handleImageUpload = (
        e: React.ChangeEvent<HTMLInputElement>,
        type: "term" | "definition"
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        // ✅ Allow only images
        if (!file.type.startsWith("image/")) {
            toast.error("Only image files are allowed");
            return;
        }

        // ✅ Set only one image
        if (type === "term") {
            setTermImage(file);
        } else {
            setDefinitionImage(file);
        }
    };

    const handleRemoveImage = (type: "term" | "definition") => {
        if (type === "term") {
            setTermImage(null);
            if (termFileRef.current) {
                termFileRef.current.value = ""; // reset file input
            }
        }
        if (type === "definition") {
            setDefinitionImage(null);
            if (definitionFileRef.current) {
                definitionFileRef.current.value = ""; // reset file input
            }
        }
    };

    // useEffect(() => {
    //     resetAllStates();
    // }, [type]);

    useEffect(() => {
        setSettings(defaultSettings);
    }, [type]);

    useEffect(() => {
        if (response) {
            toast.success(response?.detail || `${flashcards.length > 1 ? 'Flash card' : 'Flash cards'} added successfully`)
            dispatch(addFlashCardStateReset())
            setFlashcards([])
            router.push(`/dashboard/flash-cards/detail/${response?.flashcard_set_id}`)
        }
    }, [response])

    useEffect(() => {
        if (error) {
            toast.error(error?.data);
            dispatch(addFlashCardStateReset())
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
                                        <li className="breadcrumb-item text-capitalize">Flashcard Detail</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <h1>Flashcard Set {PresentDate()}</h1>
                                    {/* <button className="icon_btn border-0 p-0 bg-transparent" data-bs-toggle="modal" data-bs-target="#flashcardSetting"><i className="hgi hgi-stroke hgi-settings-02 fs-4 text-primary" /></button> */}
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row g-2 g-sm-4">
                                <div className="col-md-9">
                                    <div className="common-outer-card position-relative p-0">
                                        <div className="steps_box">
                                            <div className="mb-20">
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">How would you like to create your flashcards?</h2>
                                                <p className="text-clr fw-medium mb-0 mt-1">Flashcards are a great way to memorize information.</p>
                                            </div>
                                            <div className="common_card_wrapper">

                                                {
                                                    flashcards.map((card, index) => (
                                                        <div key={card.id} className="common-inner-card flashcard_inputs_blk primary-lgt-bg p-20 mt-4">

                                                            <div className="common_heading_flex">
                                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">Flashcard {index + 1} Preview</h2>
                                                                <button className="delete_danger_btn bg-transparent" style={{ width: 24, height: 24 }} onClick={() => handleDeleteFlashCard(card.id)}><i className="hgi hgi-stroke hgi-delete-03" /></button>
                                                            </div>
                                                            <div className="row row-gap-3 row-gap-md-3 mt-12">
                                                                <div className="col-xl-7">
                                                                    <div className="hstack justify-content-between flex-wrap gap-3">
                                                                        <div className="hstack flex-grow-1 gap-3">
                                                                            <div className="form_field flex-grow-1 mb-0">
                                                                                <label htmlFor="Type">Type</label>
                                                                                <div className="input_field">
                                                                                    <select className="form-select" value={card.type} disabled>
                                                                                        <option value="term_definition">Term and Definition</option>
                                                                                        <option value="cloze">Cloze</option>
                                                                                        <option value="fill_blank">Fill in the blank</option>
                                                                                        <option value="multiple_choice">Multiple choice</option>
                                                                                        <option value="image_occlusion">Image Occlusion</option>
                                                                                    </select>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="form_field">
                                                                            {card.type === 'term_definition' &&
                                                                                <div className="hstack justify-content-center gap-2">
                                                                                    <div>
                                                                                        <h3 className="fs-6 fw-medium heading-clr mb-0">Generate Reverse</h3>
                                                                                    </div>
                                                                                    <div className="common_toggle_box">
                                                                                        <input type="checkbox" className="d-none" id={`genReverse-${card.id}`} checked={card.settings.genReverse}
                                                                                            disabled />
                                                                                        <label htmlFor={`genReverse-${card.id}`} />
                                                                                    </div>
                                                                                </div>
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                {/* {card.type === "term_definition" && ( */}
                                                                {card.type === "term_definition" && (
                                                                    <div className="col-12">
                                                                        <div className="row row-gap-3 row-gap-md-3">
                                                                            <div className="col-md-6">
                                                                                <div className="form_field">
                                                                                    <div className="hstack flex-wrap gap-2 mb-1">
                                                                                        <label htmlFor="Term" className="mb-0">Term</label>
                                                                                        {
                                                                                            card.settings?.termAudio &&
                                                                                            <div className="form_field mb-0">
                                                                                                <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                    <div>
                                                                                                        <h3 className="fs-12 fw-medium text-clr mb-0">Term as Audio</h3>
                                                                                                    </div>
                                                                                                    <div className="common_toggle_box">
                                                                                                        <input type="checkbox" className="d-none" id={`termAudio-${card.id}`} checked={card?.settings?.termAudio}
                                                                                                            disabled />
                                                                                                        <label htmlFor={`termAudio-${card.id}`} />
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        }
                                                                                        {
                                                                                            card.settings?.showTermAudio &&
                                                                                            <div className="form_field mb-0">
                                                                                                <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                    <div>
                                                                                                        <h3 className="fs-12 fw-medium text-clr mb-0">Show term with Audio</h3>
                                                                                                    </div>
                                                                                                    <div className="common_toggle_box">
                                                                                                        <input type="checkbox" className="d-none" id={`showTermAudio-${card.id}`} checked={card?.settings?.showTermAudio}
                                                                                                            disabled />
                                                                                                        <label htmlFor={`showTermAudio-${card.id}`} />
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        }
                                                                                    </div>
                                                                                    {
                                                                                        card.termText &&
                                                                                        <div className="input_field">
                                                                                            <textarea className="form-control" rows={4} placeholder="Enter content here..." value={card.termText}
                                                                                                readOnly />
                                                                                        </div>
                                                                                    }
                                                                                </div>
                                                                                {card.termImage && <div>
                                                                                    <div className="flashcard_img_preview">
                                                                                        <img src={URL.createObjectURL(card.termImage!)} alt="Preview" />
                                                                                    </div>
                                                                                </div>
                                                                                }
                                                                            </div>
                                                                            <div className="col-md-6">
                                                                                <div className="form_field">
                                                                                    <div className="hstack flex-wrap gap-2 mb-1">
                                                                                        <label htmlFor="Definition" className="mb-0">Definition</label>
                                                                                        {
                                                                                            card?.settings?.definitionAudio &&
                                                                                            <div className="form_field mb-0">
                                                                                                <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                    <div>
                                                                                                        <h3 className="fs-12 fw-medium text-clr mb-0">Definition as Audio</h3>
                                                                                                    </div>
                                                                                                    <div className="common_toggle_box">
                                                                                                        <input type="checkbox" className="d-none" id={`definitionAudio-${card.id}`} checked={card?.settings.definitionAudio}
                                                                                                            disabled />
                                                                                                        <label htmlFor={`definitionAudio-${card.id}`} />
                                                                                                    </div>

                                                                                                </div>
                                                                                            </div>
                                                                                        }
                                                                                        {
                                                                                            card?.settings?.showDefinitionAudio &&

                                                                                            <div className="form_field mb-0">
                                                                                                <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                    <div>
                                                                                                        <h3 className="fs-12 fw-medium text-clr mb-0">Show Definition with Audio</h3>
                                                                                                    </div>
                                                                                                    <div className="common_toggle_box">
                                                                                                        <input type="checkbox" className="d-none" id={`showDefinitionAudio-${card.id}`} checked={card?.settings?.showDefinitionAudio}
                                                                                                            disabled />
                                                                                                        <label htmlFor={`showDefinitionAudio-${card.id}`} />
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        }
                                                                                    </div>
                                                                                    {
                                                                                        card?.descriptionText &&
                                                                                        <div className="input_field">
                                                                                            <textarea className="form-control" rows={4} placeholder="Enter content here..." value={card.descriptionText}
                                                                                                readOnly />
                                                                                        </div>
                                                                                    }
                                                                                </div>
                                                                                {card.definitionImage && <div>
                                                                                    <div className="flashcard_img_preview">
                                                                                        <img src={URL.createObjectURL(card.definitionImage!)} alt="Preview" />
                                                                                    </div>
                                                                                </div>
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {
                                                                    (card.type === "cloze" || card.type === "fill_blank") &&
                                                                    <div className="col-12">
                                                                        <div className="row row-gap-3 row-gap-md-3">
                                                                            <div className="col-md-12">
                                                                                <div className="form_field">
                                                                                    <div className="hstack flex-wrap gap-2 mb-1">
                                                                                        <label htmlFor="Term" className="mb-0">Term</label>
                                                                                        <div className="form_field mb-0">
                                                                                            <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                <div>
                                                                                                    <h3 className="fs-12 fw-medium text-clr mb-0">Term as Audio</h3>
                                                                                                </div>
                                                                                                <div className="common_toggle_box">
                                                                                                    <input type="checkbox" className="d-none" id={`termAudio-${card.id}`} checked={card.settings.termAudio} disabled />
                                                                                                    <label htmlFor={`termAudio-${card.id}`} />
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                        {
                                                                                            card?.settings?.termAudio && card?.settings?.showTermAudio &&
                                                                                            <div className="form_field mb-0">
                                                                                                <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                    <div>
                                                                                                        <h3 className="fs-12 fw-medium text-clr mb-0">Show term with Audio</h3>
                                                                                                    </div>
                                                                                                    <div className="common_toggle_box">
                                                                                                        <input type="checkbox" className="d-none" id={`showtermAudio-${card.id}`} checked={card?.settings?.showTermAudio} disabled />
                                                                                                        <label htmlFor={`showtermAudio-${card.id}`} />
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        }
                                                                                    </div>
                                                                                    <div className="input_field">
                                                                                        <textarea className="form-control" rows={4} placeholder="Enter text and use the [...] button to add blanks..." value={card.termText} readOnly
                                                                                        />
                                                                                    </div>
                                                                                </div>
                                                                                {card.termImage && <div>
                                                                                    <div className="flashcard_img_preview">
                                                                                        <img src={URL.createObjectURL(card.termImage)} alt="Preview" />
                                                                                    </div>
                                                                                </div>
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                }

                                                                {
                                                                    card.type === "image_occlusion" &&
                                                                    <div className="col-12">
                                                                        <div className="row row-gap-3 row-gap-md-3">
                                                                            <div className="col-md-12">
                                                                                <div className="form_field image_occlusion">
                                                                                    <div className="form_field image_occlusion_preview">

                                                                                        <div
                                                                                            className="position-relative mt-3"
                                                                                            style={{ display: "inline-block" }}
                                                                                        >
                                                                                            {
                                                                                                card?.occlusionImage &&
                                                                                                <img
                                                                                                    src={URL.createObjectURL(card.occlusionImage)}
                                                                                                    alt="Occlusion"
                                                                                                    className="img-fluid"
                                                                                                    style={{
                                                                                                        userSelect: "none",
                                                                                                        pointerEvents: "none"
                                                                                                    }}
                                                                                                />
                                                                                            }

                                                                                            {/* Render Saved Occlusion Areas */}
                                                                                            {card.occlusionAreas?.map((area) => (
                                                                                                <div
                                                                                                    key={area.id}
                                                                                                    style={{
                                                                                                        position: "absolute",
                                                                                                        left: area.x,
                                                                                                        top: area.y,
                                                                                                        width: area.width,
                                                                                                        height: area.height,
                                                                                                        background: "rgba(255,0,0,0.5)"
                                                                                                    }}
                                                                                                />
                                                                                            ))}
                                                                                        </div>

                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                }
                                                                {
                                                                    card.type === "multiple_choice" &&
                                                                    <div className="col-12">
                                                                        <div className="row row-gap-3 row-gap-md-3">
                                                                            <div className="col-md-6">
                                                                                <div className="form_field">
                                                                                    <div className="hstack flex-wrap gap-2 mb-1">
                                                                                        <label htmlFor="Term" className="mb-0">Term</label>
                                                                                        <div className="form_field mb-0">
                                                                                            <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                <div>
                                                                                                    <h3 className="fs-12 fw-medium text-clr mb-0">Term as Audio</h3>
                                                                                                </div>
                                                                                                <div className="common_toggle_box">
                                                                                                    <input type="checkbox" className="d-none" id={`termAudio-${card.id}`} checked={card.settings.termAudio} disabled />
                                                                                                    <label htmlFor={`termAudio-${card.id}`} />
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                        {card.settings.termAudio &&
                                                                                            card.settings.showTermAudio &&
                                                                                            < div className="form_field mb-0" >
                                                                                                <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                    <div>
                                                                                                        <h3 className="fs-12 fw-medium text-clr mb-0">Show term with Audio</h3>
                                                                                                    </div>
                                                                                                    <div className="common_toggle_box">
                                                                                                        <input type="checkbox" className="d-none" id={`showtermAudio-${card.id}`} checked={card.settings.showTermAudio} disabled />
                                                                                                        <label htmlFor={`showtermAudio-${card.id}`} />
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        }
                                                                                    </div>
                                                                                    <div className="input_field">
                                                                                        <textarea className="form-control" rows={4} placeholder="Enter content here..." value={card.termText} readOnly />
                                                                                    </div>
                                                                                </div>
                                                                                {card.termImage && <div>
                                                                                    <div className="flashcard_img_preview">
                                                                                        <img src={URL.createObjectURL(card.termImage)} alt="Preview" />
                                                                                    </div>
                                                                                </div>
                                                                                }
                                                                            </div>
                                                                            <div className="col-md-6">
                                                                                <div className="form_field">
                                                                                    <div className="hstack gap-2 mb-1">
                                                                                        <label htmlFor="Choices" className="mb-0">Choices</label>
                                                                                    </div>
                                                                                    <div className="vstack gap-3">
                                                                                        {card?.choices && card?.choices.map((choice, index) => (
                                                                                            <div className="input_field" key={choice.id}>

                                                                                                <div className="correct_option">
                                                                                                    <input
                                                                                                        type="radio"
                                                                                                        className="d-none"
                                                                                                        name="correct_option"
                                                                                                        id={`correct_option_${choice.id}`}
                                                                                                        checked={choice.isCorrect}
                                                                                                        readOnly
                                                                                                    />
                                                                                                    <label htmlFor={`correct_option_${choice.id}`}>
                                                                                                        <i className="hgi hgi-stroke hgi-cancel-01" />
                                                                                                        <i className="hgi hgi-stroke hgi-tick-02" />
                                                                                                    </label>
                                                                                                </div>

                                                                                                <input
                                                                                                    className="form-control option_input"
                                                                                                    placeholder={`Enter option ${index + 1}...`}
                                                                                                    value={choice.text}
                                                                                                    readOnly
                                                                                                />
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                }
                                                            </div>
                                                        </div>
                                                    ))}

                                                <div className="common-inner-card flashcard_inputs_blk primary-lgt-bg p-20">
                                                    <div className="common_heading_flex">
                                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">New Flashcard</h2>
                                                        <button className="delete_danger_btn bg-transparent d-none" style={{ width: 24, height: 24 }}><i className="hgi hgi-stroke hgi-delete-03" /></button>
                                                    </div>
                                                    <div className="row row-gap-3 row-gap-md-3 mt-12">
                                                        <div className="col-xl-7">
                                                            <div className="hstack justify-content-between flex-wrap gap-3">
                                                                <div className="hstack flex-grow-1 gap-3">
                                                                    <div className="form_field flex-grow-1 mb-0">
                                                                        <label htmlFor="Type">Type</label>
                                                                        <div className="input_field">
                                                                            <select className="form-select" value={type} onChange={(e) => {
                                                                                setType(e.target.value as FlashcardType);
                                                                                // reset audio settings when type changes
                                                                                setSettings(prev => ({
                                                                                    ...prev,
                                                                                    termAudio: false,
                                                                                    showTermAudio: false
                                                                                }));
                                                                            }}>
                                                                                <option value="term_definition">Term and Definition</option>
                                                                                <option value="cloze">Cloze</option>
                                                                                <option value="fill_blank">Fill in the blank</option>
                                                                                <option value="multiple_choice">Multiple choice</option>
                                                                                {/* <option value="image_occlusion">Image Occlusion</option> */}
                                                                            </select>
                                                                        </div>
                                                                        <span className="error d-none">This is required field</span>
                                                                    </div>
                                                                    <div className="hover_div">
                                                                        <button className="border-0 p-0 bg-transparent"><img src="/assets/images/info.svg" alt="info" /></button>
                                                                        <div className="hover_div_content">
                                                                            <div className="mb-1">
                                                                                <h3 className="fs-14 fw-medium heading-clr mb-1">Term and Definition</h3>
                                                                                <p className="fs-12 text-clr mb-0">Term and Definition flashcards are the most common type of flashcard. They consist of a term and a definition. And if you want to add an image, you can do so by uploading an image.</p>
                                                                            </div>
                                                                            <div className="mb-1">
                                                                                <h3 className="fs-14 fw-medium heading-clr mb-1">Cloze</h3>
                                                                                <p className="fs-12 text-clr mb-0">Cloze Flashcards allow you to hide certain words in the term, and then when you flip the flashcard, you will see the whole term, but with the hidden words shown.</p>
                                                                            </div>
                                                                            <div className="mb-1">
                                                                                <h3 className="fs-14 fw-medium heading-clr mb-1">Fill in the blank</h3>
                                                                                <p className="fs-12 text-clr mb-0">Fill in the Blank flashcards make you hide words in the term, and then you have to fill in the blank with the correct words.</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="form_field">
                                                                    {type === 'term_definition' &&
                                                                        <div className="hstack justify-content-center gap-2">
                                                                            <div>
                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Generate Reverse</h3>
                                                                            </div>
                                                                            <div className="common_toggle_box">
                                                                                <input type="checkbox" className="d-none" id="genReverse" checked={settings.genReverse}
                                                                                    onChange={handleAudioChange} />
                                                                                <label htmlFor="genReverse" />
                                                                            </div>
                                                                        </div>
                                                                    }
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {
                                                            type === 'term_definition' ?


                                                                <div className="col-12">
                                                                    <div className="row row-gap-3 row-gap-md-3">
                                                                        <div className="col-md-6">
                                                                            <div className="form_field">
                                                                                <div className="hstack flex-wrap gap-2 mb-1">
                                                                                    <label htmlFor="Term" className="mb-0">Term</label>
                                                                                    <div className="form_field mb-0">
                                                                                        <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                            <div>
                                                                                                <h3 className="fs-12 fw-medium text-clr mb-0">Term as Audio</h3>
                                                                                            </div>
                                                                                            <div className="common_toggle_box">
                                                                                                <input type="checkbox" className="d-none" id="termAudio" checked={settings.termAudio}
                                                                                                    onChange={handleAudioChange} />
                                                                                                <label htmlFor="termAudio" />
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                    {
                                                                                        settings.termAudio === true &&
                                                                                        <div className="form_field mb-0">
                                                                                            <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                <div>
                                                                                                    <h3 className="fs-12 fw-medium text-clr mb-0">Show term with Audio</h3>
                                                                                                </div>
                                                                                                <div className="common_toggle_box">
                                                                                                    <input type="checkbox" className="d-none" id="showTermAudio" checked={settings.showTermAudio}
                                                                                                        onChange={handleAudioChange} />
                                                                                                    <label htmlFor="showTermAudio" />
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    }
                                                                                </div>
                                                                                <div className="input_field">
                                                                                    <textarea className="form-control" rows={4} placeholder="Enter content here..." value={termText}
                                                                                        onChange={(e) => {
                                                                                            const value = e.target.value;
                                                                                            if (value.length === 1 && value === ' ') return;
                                                                                            setTermText(value);
                                                                                            if (validationErrors.termText) {
                                                                                                setValidationErrors(prev => ({ ...prev, termText: undefined }));
                                                                                            }
                                                                                        }} />
                                                                                </div>
                                                                                {validationErrors.termText && (
                                                                                    <span className="error d-block">{validationErrors.termText}</span>
                                                                                )}
                                                                            </div>
                                                                            <div className="form_field">
                                                                                <input type="file" id="uploadTermFile" className="d-none" accept="image/*"
                                                                                    onChange={(e) => handleImageUpload(e, "term")} ref={termFileRef} />
                                                                                <label htmlFor="uploadTermFile" className="for_btn_icon bg_primary_outline_btn text-primary w-100 mb-0">
                                                                                    <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                        <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#FF7427" />
                                                                                    </svg> Upload Image
                                                                                </label>
                                                                            </div>
                                                                            {termImage && <div>
                                                                                <div className="flashcard_img_preview">
                                                                                    <img src={URL.createObjectURL(termImage)} alt="Preview" />
                                                                                    <button className="delete_danger_btn bg-transparent" onClick={() => handleRemoveImage("term")}><i className="hgi hgi-stroke hgi-delete-03" /></button>
                                                                                </div>
                                                                            </div>
                                                                            }
                                                                        </div>
                                                                        <div className="col-md-6">
                                                                            <div className="form_field">
                                                                                <div className="hstack gap-2 flex-wrap mb-1">
                                                                                    <label htmlFor="Definition" className="mb-0">Definition</label>
                                                                                    <div className="form_field mb-0">
                                                                                        <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                            <div>
                                                                                                <h3 className="fs-12 fw-medium text-clr mb-0">Definition as Audio</h3>
                                                                                            </div>
                                                                                            <div className="common_toggle_box">
                                                                                                <input type="checkbox" className="d-none" id="definitionAudio" checked={settings.definitionAudio}
                                                                                                    onChange={handleAudioChange} />
                                                                                                <label htmlFor="definitionAudio" />
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                    {
                                                                                        settings.definitionAudio === true &&

                                                                                        <div className="form_field mb-0">
                                                                                            <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                <div>
                                                                                                    <h3 className="fs-12 fw-medium text-clr mb-0">Show Definition with Audio</h3>
                                                                                                </div>
                                                                                                <div className="common_toggle_box">
                                                                                                    <input type="checkbox" className="d-none" id="showDefinitionAudio" checked={settings.showDefinitionAudio}
                                                                                                        onChange={handleAudioChange} />
                                                                                                    <label htmlFor="showDefinitionAudio" />
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    }
                                                                                </div>
                                                                                <div className="input_field">
                                                                                    <textarea className="form-control" rows={4} placeholder="Enter content here..." value={descriptionText}
                                                                                        onChange={(e) => {
                                                                                            const value = e.target.value;
                                                                                            if (value.length === 1 && value === ' ') return;
                                                                                            setDescriptionText(value);
                                                                                            if (validationErrors.definitionText) {
                                                                                                setValidationErrors(prev => ({ ...prev, definitionText: undefined }));
                                                                                            }
                                                                                        }} />
                                                                                </div>
                                                                                {validationErrors.definitionText && (
                                                                                    <span className="error d-block">{validationErrors.definitionText}</span>
                                                                                )}
                                                                            </div>
                                                                            <div className="form_field">
                                                                                <input type="file" id="uploadDefinitionFile" className="d-none" accept="image/*"
                                                                                    onChange={(e) => handleImageUpload(e, "definition")} ref={definitionFileRef} />
                                                                                <label htmlFor="uploadDefinitionFile" className="for_btn_icon bg_primary_outline_btn text-primary w-100 mb-0">
                                                                                    <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                        <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#FF7427" />
                                                                                    </svg> Upload Image
                                                                                </label>
                                                                            </div>
                                                                            {definitionImage && <div>
                                                                                <div className="flashcard_img_preview">
                                                                                    <img src={URL.createObjectURL(definitionImage)} alt="Preview" />
                                                                                    <button className="delete_danger_btn bg-transparent" onClick={() => handleRemoveImage("definition")}><i className="hgi hgi-stroke hgi-delete-03" /></button>
                                                                                </div>
                                                                            </div>
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                :
                                                                type === "cloze" || type === "fill_blank" ?
                                                                    <>
                                                                        <div className="col-12">
                                                                            <div className="row row-gap-3 row-gap-md-3">
                                                                                <div className="col-md-12">
                                                                                    <div className="form_field">
                                                                                        <div className="hstack flex-wrap gap-2 mb-1">
                                                                                            <label htmlFor="Term" className="mb-0">Term</label>
                                                                                            <div className="form_field mb-0">
                                                                                                <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                    <div>
                                                                                                        <h3 className="fs-12 fw-medium text-clr mb-0">Term as Audio</h3>
                                                                                                    </div>
                                                                                                    <div className="common_toggle_box">
                                                                                                        <input type="checkbox" className="d-none" id="termAudio" checked={settings.termAudio}
                                                                                                            onChange={handleAudioChange} />
                                                                                                        <label htmlFor="termAudio" />
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                            {settings.termAudio === true &&
                                                                                                <div className="form_field mb-0">
                                                                                                    <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                        <div>
                                                                                                            <h3 className="fs-12 fw-medium text-clr mb-0">Show term with Audio</h3>
                                                                                                        </div>
                                                                                                        <div className="common_toggle_box">
                                                                                                            <input type="checkbox" className="d-none" id="showTermAudio" checked={settings.showTermAudio}
                                                                                                                onChange={handleAudioChange} />
                                                                                                            <label htmlFor="showTermAudio" />
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            }
                                                                                        </div>
                                                                                        <div className="input_field">
                                                                                            <textarea ref={textareaRef} className="form-control" rows={4} placeholder="Enter text and use the [...] button to add blanks..." value={termText}
                                                                                                onChange={(e) => {
                                                                                                    const value = e.target.value;
                                                                                                    if (value.length === 1 && value === ' ') return;
                                                                                                    setTermText(value);
                                                                                                    if (validationErrors.termText) {
                                                                                                        setValidationErrors(prev => ({ ...prev, termText: undefined }));
                                                                                                    }
                                                                                                }} />
                                                                                            <button className="blank_btn" onClick={handleHiddenWordAndBlankAction}><i className="hgi hgi-stroke hgi-plus-sign fs-6" /> {type === 'cloze' ? "Hidden words" : "Blank"}</button>
                                                                                        </div>
                                                                                        {validationErrors.termText && (
                                                                                            <span className="error d-block">{validationErrors.termText}</span>
                                                                                        )}
                                                                                    </div>
                                                                                    <div className="hstack gap-2 mb-12">
                                                                                        <img src="/assets/images/info-primary.svg" alt="info" />
                                                                                        <p className="fs-14 heading-clr mb-0">{
                                                                                            type === 'cloze' ? 'Click the +Hidden Word button to create cloze deletions. Select text first to hide specific words.' : 'Click the +blank Word button to create fill in the blank deletions. Select text first to hide specific words'}</p>
                                                                                    </div>
                                                                                    <div className="form_field">
                                                                                        <input type="file" id="uploadTermFile" className="d-none" onChange={(e) => handleImageUpload(e, "term")} ref={termFileRef} />
                                                                                        <label htmlFor="uploadTermFile" className="for_btn_icon bg_primary_outline_btn text-primary w-100 mb-0">
                                                                                            <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                                <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#FF7427" />
                                                                                            </svg> Upload Image
                                                                                        </label>
                                                                                    </div>
                                                                                    {termImage && <div>
                                                                                        <div className="flashcard_img_preview">
                                                                                            <img src={URL.createObjectURL(termImage)} alt="Preview" />
                                                                                            <button className="delete_danger_btn bg-transparent" onClick={() => handleRemoveImage("term")}><i className="hgi hgi-stroke hgi-delete-03" /></button>
                                                                                        </div>
                                                                                    </div>
                                                                                    }
                                                                                </div>
                                                                                <div className="col-md-12">
                                                                                    <div className="warning_info hstack gap-2">
                                                                                        <img src="/assets/images/info-red.svg" alt="info" />
                                                                                        <p className="fs-14 fw-medium mb-0">Please add atleat 1 fill in the blank, this can be done by adding {'{'}{'{'} CORRECT_ANSWER {'}'}{'}'}.</p>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </>
                                                                    :
                                                                    type === "image_occlusion" ?
                                                                        <div className="col-12">
                                                                            <div className="row row-gap-3 row-gap-md-3">
                                                                                <div className="col-md-12">
                                                                                    <div className="form_field image_occlusion">
                                                                                        <input type="file" id="imageOcclusion" className="d-none" accept="image/*"
                                                                                            onChange={(e) => {
                                                                                                const file = e.target.files?.[0];
                                                                                                if (!file) return;

                                                                                                if (!file.type.startsWith("image/")) {
                                                                                                    toast.error("Only images allowed");
                                                                                                    return;
                                                                                                }

                                                                                                setOcclusionImage(file);
                                                                                            }} />
                                                                                        <label htmlFor="imageOcclusion" className="for_btn_icon bg_primary_outline_btn text-primary w-100 mb-0">
                                                                                            {occlusionImage ? "Change Image" : "Upload Image"}
                                                                                        </label>
                                                                                    </div>
                                                                                    {occlusionImage && (
                                                                                        <>
                                                                                            <div className="mb-3 d-flex" style={{ gap: "10px" }}>
                                                                                                <button
                                                                                                    type="button"
                                                                                                    className="for_btn_icon bg_primary_outline_btn text-primary"
                                                                                                    onClick={() => setDrawMode(prev => !prev)}
                                                                                                >
                                                                                                    {drawMode ? "Exit Draw Mode" : "Draw Occlusion"}
                                                                                                </button>
                                                                                                <button
                                                                                                    type="button"
                                                                                                    className="for_btn_icon bg_primary_outline_btn text-primary"
                                                                                                    onClick={() => setOcclusionAreas([])}
                                                                                                >
                                                                                                    Reset Occlusions
                                                                                                </button>
                                                                                            </div>

                                                                                            <div
                                                                                                ref={occlusionContainerRef}
                                                                                                className="position-relative mt-3"
                                                                                                onMouseDown={handleMouseDown}
                                                                                                onMouseMove={handleMouseMove}
                                                                                                onMouseUp={handleMouseUp}
                                                                                                style={{ cursor: drawMode ? "crosshair" : "default" }}
                                                                                            >
                                                                                                <img
                                                                                                    src={URL.createObjectURL(occlusionImage)}
                                                                                                    alt="Occlusion"
                                                                                                    className="img-fluid"
                                                                                                    style={{
                                                                                                        userSelect: "none",
                                                                                                        pointerEvents: "none"
                                                                                                    }}
                                                                                                />

                                                                                                {/* Live rectangle preview */}
                                                                                                {isDrawing && currentRect && (
                                                                                                    <div
                                                                                                        style={{
                                                                                                            position: "absolute",
                                                                                                            left: currentRect.x,
                                                                                                            top: currentRect.y,
                                                                                                            width: currentRect.width,
                                                                                                            height: currentRect.height,
                                                                                                            background: "rgba(255,0,0,0.3)",
                                                                                                            border: "2px solid red"
                                                                                                        }}
                                                                                                    />
                                                                                                )}

                                                                                                {/* Saved rectangles */}
                                                                                                {occlusionAreas.map(area => (
                                                                                                    <div key={area.id}>
                                                                                                        <div
                                                                                                            style={{
                                                                                                                position: "absolute",
                                                                                                                left: area.x,
                                                                                                                top: area.y,
                                                                                                                width: area.width,
                                                                                                                height: area.height,
                                                                                                                background: "rgba(255,0,0,0.5)",
                                                                                                                cursor: "pointer"
                                                                                                            }}
                                                                                                            onClick={() =>
                                                                                                                setOcclusionAreas(prev =>
                                                                                                                    prev.filter(a => a.id !== area.id)
                                                                                                                )
                                                                                                            }
                                                                                                        />
                                                                                                        {/* Text input */}
                                                                                                        <div className="mt-2" >
                                                                                                            <input
                                                                                                                type="text"
                                                                                                                className="form-control"
                                                                                                                placeholder="Enter text for this occlusion"
                                                                                                                value={area.text || ""}
                                                                                                                onChange={(e) =>
                                                                                                                    setOcclusionAreas(prev =>
                                                                                                                        prev.map(a =>
                                                                                                                            a.id === area.id
                                                                                                                                ? { ...a, text: e.target.value }
                                                                                                                                : a
                                                                                                                        )
                                                                                                                    )
                                                                                                                }
                                                                                                            />
                                                                                                        </div>
                                                                                                    </div>
                                                                                                ))}

                                                                                            </div>
                                                                                        </>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div> :
                                                                        <div className="col-12">
                                                                            <div className="row row-gap-3 row-gap-md-3">
                                                                                <div className="col-md-6">
                                                                                    <div className="form_field">
                                                                                        <div className="hstack flex-wrap gap-2 mb-1">
                                                                                            <label htmlFor="Term" className="mb-0">Term</label>
                                                                                            <div className="form_field mb-0">
                                                                                                <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                    <div>
                                                                                                        <h3 className="fs-12 fw-medium text-clr mb-0">Term as Audio</h3>
                                                                                                    </div>
                                                                                                    <div className="common_toggle_box">
                                                                                                        <input type="checkbox" className="d-none" id="termAudio" checked={settings.termAudio} onChange={handleAudioChange} />
                                                                                                        <label htmlFor="termAudio" />
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                            {settings.termAudio === true &&
                                                                                                <div className="form_field mb-0">
                                                                                                    <div className="hstack justify-content-center flex-wrap gap-2">
                                                                                                        <div>
                                                                                                            <h3 className="fs-12 fw-medium text-clr mb-0">Show term with Audio</h3>
                                                                                                        </div>
                                                                                                        <div className="common_toggle_box">
                                                                                                            <input type="checkbox" className="d-none" id="showTermAudio" checked={settings.showTermAudio} onChange={handleAudioChange} />
                                                                                                            <label htmlFor="showTermAudio" />
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            }
                                                                                        </div>
                                                                                        <div className="input_field">
                                                                                            <textarea className="form-control" rows={4} placeholder="Enter content here..." value={termText} onChange={(e) => setTermText(e.target.value)} />
                                                                                        </div>
                                                                                        <span className="error d-none">This is required field</span>
                                                                                    </div>
                                                                                    <div className="form_field">
                                                                                        <input type="file" id="uploadTermFile" className="d-none" onChange={(e) => handleImageUpload(e, "term")} ref={termFileRef} />
                                                                                        <label htmlFor="uploadTermFile" className="for_btn_icon bg_primary_outline_btn text-primary w-100 mb-0">
                                                                                            <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                                <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#FF7427" />
                                                                                            </svg> Upload Image
                                                                                        </label>
                                                                                    </div>
                                                                                    {termImage && <div>
                                                                                        <div className="flashcard_img_preview">
                                                                                            <img src={URL.createObjectURL(termImage)} alt="Preview" />
                                                                                            <button className="delete_danger_btn bg-transparent" onClick={() => handleRemoveImage("term")}><i className="hgi hgi-stroke hgi-delete-03" /></button>
                                                                                        </div>
                                                                                    </div>
                                                                                    }
                                                                                </div>
                                                                                <div className="col-md-6">
                                                                                    <div className="form_field">
                                                                                        <div className="hstack gap-2 mb-1">
                                                                                            <label htmlFor="Choices" className="mb-0">Choices</label>
                                                                                        </div>
                                                                                        <div className="vstack gap-3">
                                                                                            {choices.map((choice, index) => (
                                                                                                <div className="input_field" key={choice.id}>

                                                                                                    <div className="correct_option">
                                                                                                        <input
                                                                                                            type="radio"
                                                                                                            className="d-none"
                                                                                                            name="correct_option"
                                                                                                            id={`correct_option_${choice.id}`}
                                                                                                            checked={choice.isCorrect}
                                                                                                            onChange={() => handleCorrectSelect(choice.id)}
                                                                                                        />
                                                                                                        <label htmlFor={`correct_option_${choice.id}`}>
                                                                                                            <i className="hgi hgi-stroke hgi-cancel-01" />
                                                                                                            <i className="hgi hgi-stroke hgi-tick-02" />
                                                                                                        </label>
                                                                                                    </div>

                                                                                                    <input
                                                                                                        className="form-control option_input"
                                                                                                        placeholder={`Enter option ${index + 1}...`}
                                                                                                        value={choice.text}
                                                                                                        onChange={(e) => {
                                                                                                            const value = e.target.value;

                                                                                                            // prevent single space as first character
                                                                                                            if (value.length === 1 && value === " ") return;

                                                                                                            // update choice text
                                                                                                            handleChoiceChange(choice.id, value);

                                                                                                            // clear validation error for this specific choice
                                                                                                            if (validationErrors.choices?.[choice.id]) {
                                                                                                                setValidationErrors(prev => {
                                                                                                                    const newChoices = { ...prev.choices };
                                                                                                                    delete newChoices[choice.id]; // remove the key entirely
                                                                                                                    return { ...prev, choices: newChoices };
                                                                                                                });
                                                                                                            }
                                                                                                        }}
                                                                                                    />
                                                                                                    {/* Show error for this specific choice */}
                                                                                                    {validationErrors.choices?.[choice.id] && (
                                                                                                        <span className="error d-block">
                                                                                                            {validationErrors.choices[choice.id]}
                                                                                                        </span>
                                                                                                    )}
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        className="remove_choice_btn"
                                                                                                        onClick={() => handleRemoveChoice(choice.id)}
                                                                                                    >
                                                                                                        <i className="hgi hgi-stroke hgi-delete-03" />
                                                                                                    </button>

                                                                                                </div>
                                                                                            ))}
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="form_field">
                                                                                        <button className="for_btn_icon bg_primary_outline_btn text-primary fs-6 w-100 mb-0" onClick={handleAddChoice}><i className="hgi hgi-stroke hgi-plus-sign" />Add New Choice</button>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                        }

                                                    </div>
                                                    <div className="main_action_blk hstack justify-content-between mt-4">
                                                        <button className="for_btn_icon primary-btn fw-medium px-md-4" onClick={() => handleAddFlashcard()}><i className="hgi hgi-stroke hgi-plus-sign" /> Add Flashcard</button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* <div className="main_action_blk hstack justify-content-end mt-4">
                                                <a href="#!" className="for_btn_icon primary-btn fw-medium px-md-4"><i className="hgi hgi-stroke hgi-plus-sign" /> Add Flashcard</a>
                                            </div> */}
                                        </div>
                                    </div>
                                    <div className="main_action_blk hstack justify-content-start flex-wrap mt-0">
                                        <Link href="/dashboard/flash-cards/create-flash-cards/step-one" className="bg_primary_outline_btn text-center fw-medium px-md-4">Generate More Flashcards</Link>
                                        <a href="#!" className="primary-btn fw-medium px-md-4" onClick={submitFlashCards}>{loading ? <PulseLoader color="#ffffff" size={15} /> : 'Study Now'}</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* settings modal */}
            <div className="modal fade" id="flashcardSetting" tabIndex={-1} aria-labelledby="flashcardSettingLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="flashcardSettingLabel">Flashcard Set Settings</h2>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="form_field">
                                    <label htmlFor="name">Title</label>
                                    <div className="input_field">
                                        <input type="text" className="form-control" name="name" id="name" placeholder="Enter Title" />
                                    </div>
                                    <span className="error d-none">This is required field</span>
                                </div>
                                <div className="form_field">
                                    <label htmlFor="description">Description</label>
                                    <div className="input_field">
                                        <textarea className="form-control" rows={4} placeholder="Write something" defaultValue={""} />
                                    </div>
                                    <span className="error d-none">This is required field</span>
                                </div>
                                <div className="mt-4">
                                    <h2 className="fs-6 heading-clr fw-semibold mb-12">Danger Zone</h2>
                                    <div className="common-inner-card align-items-start w-100 hstack gap-2 p-3">
                                        <div className="calc_div w-100">
                                            <h3 className="fs-6 heading-clr fw-semibold mb-1">Delete this flashcard set</h3>
                                            <p className="fs-14 text-clr fw-medium mb-0">Once you delete a flashcard set, there is no going back. Please be certain.</p>
                                            <div className="mt-12">
                                                <button type="button" className="bg_primary_outline_btn m-0 px-md-4">Delete library</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4">Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4">Save</button>
                        </div>
                    </div>
                </div>
            </div>

        </section >

    )
}