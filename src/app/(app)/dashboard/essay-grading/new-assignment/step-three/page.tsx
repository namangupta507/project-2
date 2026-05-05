"use client"

import { CreateEssayAssignmentAPI } from "@/src/redux/actions/essay-grading/CreateAssignmentAction"
import { createEssayAssignmentStateReset } from "@/src/redux/slices/essay-grading/CreateAssignmentSlice"
import { AppDispatch, RootState } from "@/src/redux/store"
import { useAssignmentStore } from "@/src/zustand/useAssignmentStore"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { PulseLoader } from "react-spinners"
import { toast } from "react-toastify"

interface AssignmentPayload {
    essay_file?: File
    is_rubric?: boolean
    essay_images?: string | string[]
    essay_text?: string,
    essay_grade_id?: string
}
const GRADING_STEPS = [
    { label: "Uploading Files", sub: "Securely uploading your files to our servers" },
    { label: "Processing Files", sub: "Preparing your files for grading" },
    { label: "Analyzing Document", sub: "Our AI is reviewing your assignment content and structure..." },
    { label: "Creating Rubric Outline", sub: "Identifying key grading criteria and assessment points..." },
    { label: "Generating Detailed Rubric", sub: "Building comprehensive grading guidelines..." },
    { label: "Comparing Assignment to Rubric", sub: "Evaluating content against established criteria..." },
    { label: "Calculating Final Grade", sub: "Processing assessment results and determining grade..." },
    { label: "Fine-tuning Response", sub: "Optimizing and fine-tuning the generated response" },
];

export default function Page() {
    const router = useRouter()

    // Progress State
    const [currentStep, setCurrentStep] = useState(0);
    const [progress, setProgress] = useState(0);
    const [assignmentId, setAssignmentId] = useState<string | null>(null);
    const dispatch = useDispatch<AppDispatch>()

    const { response, error, loading } = useSelector((state: RootState) => state.createEssayAssignment)

    const { uploadedFile, isRubric, clearFile, setIsRubric, reset, qrImageUrl, setQrImageUrl, editorContent, grade_id } = useAssignmentStore()

    const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        // Convert editor content to plain text
        const plainText = editorContent.replace(/<(.|\n)*?>/g, "").trim()
        // Show toast only if ALL are missing
        if (!uploadedFile && !plainText && !qrImageUrl) {
            toast.error(
                "Missing required information. Please make sure to upload an assignment file, enter essay text, or generate the QR code image before submitting."
            )
            return
        }
        // For demonstration, we'll just log the values. In a real app, you'd send this to your backend.

        const payload: AssignmentPayload = {}

        if (uploadedFile) payload.essay_file = uploadedFile
        if (isRubric !== null) payload.is_rubric = isRubric
        if (qrImageUrl) payload.essay_images = qrImageUrl
        if (editorContent) payload.essay_text = plainText
        if (grade_id) payload.essay_grade_id = grade_id;
        try {
            dispatch(CreateEssayAssignmentAPI(payload))
        } catch (error) {
            console.error("Error creating assignment:", error)
        }
    }

    // useEffect(() => {
    //     if (response) {
    //         toast.success("Assignment created successfully!")
    //         dispatch(createEssayAssignmentStateReset())

    //         setAssignmentId(response?.data?.id || null);
    //         reset()
    //     }
    // }, [response])

    useEffect(() => {
        if (assignmentId) {
            router.push(`/dashboard/essay-grading/details/${assignmentId}/full-report`)
            setAssignmentId(null) // Reset assignmentId after navigating to the next page,
        }
    }, [assignmentId])

    useEffect(() => {
        if (error) {
            toast.error(error?.data || "An error occurred while creating the assignment.");
            dispatch(createEssayAssignmentStateReset());
            setQrImageUrl(null)
        }
    }, [error])

    console.log(response, "respoinse")

    // Simulated Progress Logic
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (loading) {
            setCurrentStep(0);
            setProgress(0);

            interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev < 95) return prev + Math.random() * 5; // Move progress
                    return prev;
                });
            }, 800);
        }
        return () => clearInterval(interval);
    }, [loading]);

    // Logic to move between steps based on progress
    useEffect(() => {
        const stepIndex = Math.floor((progress / 100) * GRADING_STEPS.length);
        if (stepIndex < GRADING_STEPS.length) {
            setCurrentStep(stepIndex);
        }
    }, [progress]);

    useEffect(() => {
        if (response) {
            setProgress(100); // Snap to 100 on success
            toast.success('Assignment graded successfully!');
            setTimeout(() => {
                router.push(`/dashboard/essay-grading/details/${response?.data?.id}/full-report/${response?.data?.attempts[0]?.id}`);
                dispatch(createEssayAssignmentStateReset());
                reset();
            }, 500);
        }
    }, [response]);

    if (loading) {
        return (
            <section className="main-section spacer-t-10 spacer-b">
                <div className="container">
                    <div className="row gy-4">
                        <div className="col-xl-12">
                            <div className="common_main_heading_wrapper">
                                <div className="vstack">
                                    <nav className="breadcrumb_nav">
                                        <ul className="breadcrumb mb-0">
                                            <li className="breadcrumb-item">Essay Grading</li>
                                            <li className="breadcrumb-item text-capitalize">Grade Assignment</li>
                                        </ul>
                                    </nav>
                                    <div className="hstack gap-2">
                                        <div className="w-100">
                                            <h1>Grading Assignment.....</h1>
                                        </div>
                                    </div>
                                </div>
                                <div className="header_action_blk hstack gap-2">
                                    <button className="for_btn_icon bg_primary_outline_btn opacity-50" disabled>
                                        <i className="hgi hgi-stroke hgi-arrow-left-02" /> Back to Assignment Overview
                                    </button>
                                </div>
                            </div>

                            <div className="common_card_wrapper">
                                <div className="row g-2 g-sm-4">
                                    <div className="col-sm-9">
                                        <div className="common-outer-card">
                                            <div className="common_heading_flex">
                                                <div className="w-100">
                                                    <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">
                                                        Our AI is carefully grading your assignment... This could take a minute.
                                                    </h2>
                                                </div>
                                            </div>
                                            <div className="assignments_wrapper">
                                                <div className="material_card_wrapper mt-4 vstack gap-3">
                                                    {GRADING_STEPS.map((step, index) => {
                                                        // HIDE steps that haven't been reached yet
                                                        if (index > currentStep) return null;

                                                        const isCompleted = index < currentStep;
                                                        const barWidth = isCompleted ? "100%" : `${progress}%`;

                                                        return (
                                                            <div key={index} className="common_lgt_primary_card material_card mw-100 p-3">
                                                                <div className="w-100 d-flex justify-content-between align-items-center mb-2">
                                                                    <h3 className="fs-6 fw-semibold text-start text-clr mb-0">
                                                                        Step {index + 1}: <span className="heading-clr">{step.label}</span>
                                                                    </h3>
                                                                    <span className="percentage_counter position-static text-primary fw-bold">
                                                                        {isCompleted ? "Done!" : `${Math.round(progress)}%`}
                                                                    </span>
                                                                </div>

                                                                <div className="ai_progress_blk w-100 hstack gap-2">
                                                                    <div className="ai_progress w-100 position-relative">
                                                                        <div className="progress bg-white" role="progressbar" style={{ height: 8 }}>
                                                                            <div
                                                                                className="progress-bar"
                                                                                style={{
                                                                                    width: barWidth,
                                                                                    transition: 'width 0.4s ease-out',
                                                                                    backgroundColor: '#ff7427'
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <p className="w-100 text-clr fw-medium mb-0">{step.sub}</p>
                                                            </div>
                                                        );
                                                    })}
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
        );
    }
    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/essay-grading">Essay Grading</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Grade New Assignment</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Grade New Assignment</h1>
                                    </div>
                                </div>
                                <div className="common_heading_flex mt-4 mb-0">
                                    <div className="w-100">
                                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Step 2: Do you have a rubric for this assignment?</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="grade_new_blk">
                                <div className="row">
                                    <div className="col-md-9">
                                        <div className="common-outer-card">
                                            <h2 className="fs-5 fw-semibold heading-clr mb-1">Assignment Summary</h2>
                                            <div className="mt-12">
                                                <h3 className="fs-6 fw-semibold heading-clr mb-1">Assignment Content</h3>
                                                <p className="heading-clr fs-14 fw-medium mb-0"><span className="text-clr">Uploaded File:</span>{uploadedFile ? uploadedFile.name : "No file uploaded"}</p>
                                            </div>
                                            <div className="mt-12">
                                                <h3 className="fs-6 fw-semibold heading-clr mb-1">Rubric</h3>
                                                <p className="text-clr fs-14 fw-medium mb-0">{isRubric
                                                    ? "Rubric will be provided in the final upload."
                                                    : "No rubric provided - we'll create one for you"}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="main_action_blk hstack justify-content-start mt-4">
                                    <button className="bg_primary_outline_btn px-md-5" onClick={() => router.push("/dashboard/essay-grading")}>Cancel</button>
                                    <button className="primary-btn px-md-5" onClick={handleSubmit}>{loading ? <PulseLoader color="#ffffff" size={15} /> : "Submit"}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}