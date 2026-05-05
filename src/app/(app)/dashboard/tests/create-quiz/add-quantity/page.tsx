"use client";

import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useMaterialStore } from "@/src/zustand/store";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function Page() {
    const router = useRouter()
    const {
        quizFillBlank,
        quizMultipleChoice,
        freeResponse,
        shortAnswer,
        true_false,
        setQuizCount, resetCounts,
        pre_med_1, pre_med_10, pre_med_12, pre_med_2, pre_med_3, pre_med_4, pre_med_5, pre_med_6, pre_med_7, pre_med_8, pre_med_9, pre_med_11, nursing_1, nursing_2, nursing_3
    } = useFlashcardStore();
    const { fromPath } = useMaterialStore()
    const [showTypes, setShowTypes] = useState(false);

    const handleNext = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();


        const allCounts = [
            quizFillBlank,
            quizMultipleChoice,
            freeResponse,
            shortAnswer,
            true_false,

            pre_med_1, pre_med_2, pre_med_3, pre_med_4, pre_med_5,
            pre_med_6, pre_med_7, pre_med_8, pre_med_9, pre_med_10,
            pre_med_11, pre_med_12,

            nursing_1,
            nursing_2
        ];

        const isAllZero = allCounts.every(count => count === 0);
        if (fromPath === 'materials') {
            if (isAllZero) {
                toast.error('Please add count for atleast one of the categories')
                return;
            } else {
                router.push("/dashboard/tests/create-quiz/additional-settings");
            }
        } else {
            if (isAllZero) {
                toast.error('Please add count for atleast one of the categories')
                return;
            } else {
                router.push("/dashboard/tests/create-quiz/additional-settings");
            }
        }
    }

    const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();

        if (fromPath === 'materials') {
            router.push("/dashboard/tests/create-quiz/select-material");

        } else {
            router.push("/dashboard/tests/create-quiz/select-flash-card");

        }
    }
    useEffect(() => {
        const previous = localStorage.getItem('previousPath')

        if (previous === '/dashboard/tests/create-quiz/select-flash-card' || previous === '/dashboard/tests/create-quiz/select-material') {
            resetCounts()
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
                                        <li className="breadcrumb-item"><Link href="/dashboard/tests">Quiz &amp; Tests</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Create New Test</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Create New Test</h1>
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
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">3</span> of 4</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">How many questions of each type?</h2>
                                                <p className="text-clr fw-medium mb-0 mt-1">Select the types and quantities for your quiz</p>
                                            </div>
                                            <div>
                                                <div className="material_card_wrapper">
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-left-to-right-list-bullet text-primary fs-4" />
                                                            </span>
                                                            <div>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Multiple Choice</h3>
                                                                <p className="fs-14 text-clr mb-0">Select the correct definition from multiple options</p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("quizMultipleChoice", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={quizMultipleChoice} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setQuizCount("quizMultipleChoice", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100">
                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setQuizCount("quizMultipleChoice", -10)}
                                                            >
                                                                -10
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setQuizCount("quizMultipleChoice", -5)}
                                                            >
                                                                -5
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setQuizCount("quizMultipleChoice", -1)}
                                                            >
                                                                -1
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setQuizCount("quizMultipleChoice", 1)}
                                                            >
                                                                +1
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setQuizCount("quizMultipleChoice", 5)}
                                                            >
                                                                +5
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setQuizCount("quizMultipleChoice", 10)}
                                                            >
                                                                +10
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-filter-mail-square text-primary fs-4" />
                                                            </span>
                                                            <div>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">True/False</h3>
                                                                <p className="fs-14 text-clr mb-0">Determine if a statement is true or false</p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("true_false", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={true_false} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setQuizCount("true_false", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100 d-none">
                                                            <button className="counter_btns fs-6 fw-medium text-primary">-1</button>
                                                            <button className="counter_btns fs-6 fw-medium text-primary">+1</button>
                                                        </div>
                                                    </div>
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-dashed-line-01 text-primary fs-4" />
                                                            </span>
                                                            <div>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Fill In the Blank</h3>
                                                                <p className="fs-14 text-clr mb-0">Complete the sentence with the missing word </p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("quizFillBlank", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={quizFillBlank} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setQuizCount("quizFillBlank", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100 d-none">
                                                            <button className="counter_btns fs-6 fw-medium text-primary">-1</button>
                                                            <button className="counter_btns fs-6 fw-medium text-primary">+1</button>
                                                        </div>
                                                    </div>
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-audio-wave-01 text-primary fs-4" />
                                                            </span>
                                                            <div>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Free Response</h3>
                                                                <p className="fs-14 text-clr mb-0">Write a detailed answer in your own words </p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("freeResponse", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={freeResponse} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setQuizCount("freeResponse", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100 d-none">
                                                            <button className="counter_btns fs-6 fw-medium text-primary">-1</button>
                                                            <button className="counter_btns fs-6 fw-medium text-primary">+1</button>
                                                        </div>
                                                    </div>
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-filter-mail-square text-primary fs-4" />
                                                            </span>
                                                            <div>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Short Answer</h3>
                                                                <p className="fs-14 text-clr mb-0">Provide a brief written response</p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("shortAnswer", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={shortAnswer} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setQuizCount("shortAnswer", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100 d-none">
                                                            <button className="counter_btns fs-6 fw-medium text-primary">-1</button>
                                                            <button className="counter_btns fs-6 fw-medium text-primary">+1</button>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="hstack justify-content-between gap-2 flex-wrap mt-4">
                                                    <div>
                                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">Exam-Specific Question Types</h2>
                                                        <p className="text-clr fw-medium mb-0 mt-1">Choose specialized question formats for various standardized exams</p>
                                                    </div>
                                                    <button className="white-outline-btn position-relative s_h_types" id="sh_Type" onClick={() => setShowTypes(prev => !prev)}> {showTypes ? "Hide" : "Show"}</button>
                                                </div>
                                                <div className={`specific_type_wrapper ${showTypes ? 'show' : ''}`}>
                                                    <div className="accordion accordion-flush" id="specific_type">
                                                        {/* <div className="accordion-item border-0">
                                                            <h2 className="accordion-header">
                                                                <button className="accordion-button common_lgt_primary_card fw-medium mw-100 flex-row justify-content-start shadow-none collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#specific-collapseOne" aria-expanded="false" aria-controls="specific-collapseOne">
                                                                    Med School <span className="position-absolute end-0 ms-auto px-3">12 types</span>
                                                                </button>
                                                            </h2>
                                                            <div id="specific-collapseOne" className="accordion-collapse collapse" data-bs-parent="#specific_type">
                                                                <div className="accordion-body pt-0">

                                                                    <div className="accordion accordion-flush inner_accordion" id="inner_specific_type">
                                                                        <div className="accordion-item border-0">
                                                                            <h2 className="accordion-header">
                                                                                <button className="accordion-button common_lgt_primary_card fw-medium mw-100 flex-row justify-content-start shadow-none collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#inner_specific-collapseOne" aria-expanded="false" aria-controls="inner_specific-collapseOne">
                                                                                    Pre Med <span className="position-absolute end-0 ms-auto px-3">2 types</span>
                                                                                </button>
                                                                            </h2>
                                                                            <div id="inner_specific-collapseOne" className="accordion-collapse collapse" data-bs-parent="#inner_specific_type">
                                                                                <div className="accordion-body pt-0">
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">MCAT discrete (Stand Alone) Questions</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Passage-based questions testing integration of natural sciences, research methods, and critical analysis. Focus on data interpretation and application of scientific concepts to biological systems and research scenarios.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_1", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_1} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_1", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">MCAT Passage-Based Questions</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Research-based passages with progressive questions: Recognition (identify the concept or phenomenon), Mechanism (explain the scientific basis), and Application (apply to new scenarios or predict outcomes).</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_2", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_2} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_2", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                     
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="accordion-item border-0">
                                                                            <h2 className="accordion-header">
                                                                                <button className="accordion-button common_lgt_primary_card fw-medium mw-100 flex-row justify-content-start shadow-none collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#inner_specific-collapseTwo" aria-expanded="false" aria-controls="inner_specific-collapseTwo">
                                                                                    D.O. (Osteopathic) NBOME Exam <span className="position-absolute end-0 ms-auto px-3">5 types</span>
                                                                                </button>
                                                                            </h2>
                                                                            <div id="inner_specific-collapseTwo" className="accordion-collapse collapse" data-bs-parent="#inner_specific_type">
                                                                                <div className="accordion-body pt-0">
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">.COMLEX Level 1 Style</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Clinical vignette-based questions testing basic science mechanisms, pathophysiology, pharmacology, and osteopathic principles. Focus on integrating foundational medical concepts with osteopathic manipulative medicine (OMM) principles.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_3", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_3} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_3", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">COMLEX Level 2 Cognitive Evaluation Style</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Patient-centered scenarios testing clinical knowledge, diagnosis, management, and osteopathic considerations. Focus on integrating OMM into comprehensive patient care and evidence-based clinical decision-making.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_4", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_4} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_4", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">COMLEX Level 3 Style</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Complex clinical scenarios testing readiness for independent osteopathic practice. Focus on patient management over time, integrating OMM into comprehensive care plans, and demonstrating osteopathic philosophy in practice.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_5", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_5} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_5", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">COMAT FBS Style </h3>
                                                                                                <p className="fs-14 text-clr mb-0">Pre-clinical assessment covering foundational biomedical sciences with osteopathic integration. Tests basic science knowledge across body systems and disciplines including biochemistry, anatomy, microbiology, physiology, pharmacology, and neurosciences.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_6", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_6} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_6", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">COMAT Clinical Subject Exam Style</h3>
                                                                                                <p className="fs-14 text-clr mb-0">End-of-rotation clinical assessments integrating osteopathic principles with specialty knowledge. Tests clinical diagnosis, management, diagnostic interpretation, and application of osteopathic manipulative medicine across clinical disciplines.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_7", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_7} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_7", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                </div>
                                                                            </div>



                                                                        </div>
                                                                        <div className="accordion-item border-0">
                                                                            <h2 className="accordion-header">
                                                                                <button className="accordion-button common_lgt_primary_card fw-medium mw-100 flex-row justify-content-start shadow-none collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#inner_specific-collapseThree" aria-expanded="false" aria-controls="inner_specific-collapseThree">
                                                                                    M.D. (Allopathic) NBME Exams <span className="position-absolute end-0 ms-auto px-3">5 types</span>
                                                                                </button>
                                                                            </h2>
                                                                            <div id="inner_specific-collapseThree" className="accordion-collapse collapse" data-bs-parent="#inner_specific_type">
                                                                                <div className="accordion-body pt-0">
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">USMLE Step 1 Style</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Clinical vignette-based questions testing basic science mechanisms, pathophysiology, and pharmacology. Focus on applying foundational medical concepts to patient scenarios.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_8", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_8} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_8", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">USMLE Step 2 CK Style</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Patient-centered scenarios testing clinical knowledge, diagnosis, and management. Focus on next best steps, preventive care, and evidence-based clinical decision-making.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_9", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_9} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_9", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">USMLE Step 3 Style</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Complex, multi-part clinical scenarios testing readiness for independent practice. Focus on patient management over time, resource utilization, and medical decision-making in realistic practice settings.</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_10", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_10} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_10", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">USMLE Step 1 Multi-Layered Passage</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Clinical vignette passages with progressive questions: Recognition (identify the diagnosis/condition), Mechanism (explain the pathophysiology), and Application (determine the appropriate management or next step).</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_11", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_11} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_11", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                                            <div className="calc_div_specific">
                                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">USMLE Step 2 CK Multi-Layered Passage</h3>
                                                                                                <p className="fs-14 text-clr mb-0">Clinical case passages with progressive questions: Recognition (establish the diagnosis), Mechanism (understand the clinical reasoning), and Application (determine the best management or next step in care).</p>
                                                                                            </div>
                                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("pre_med_12", -1)}>–</span>
                                                                                                    <input className="input-number" readOnly type="text" value={pre_med_12} />
                                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("pre_med_12", +1)}>+</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>

                                                                                    </div>
                                                                                </div>
                                                                            </div>



                                                                        </div>
                                                                    </div>

                                                                </div>
                                                            </div>
                                                        </div> */}
                                                        <div className="accordion-item border-0">
                                                            <h2 className="accordion-header">
                                                                <button className="accordion-button common_lgt_primary_card fw-medium mw-100 flex-row justify-content-start shadow-none collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#specific-collapseTwo" aria-expanded="false" aria-controls="specific-collapseTwo">
                                                                    Nursing <span className="position-absolute end-0 ms-auto px-3">3 types</span>
                                                                </button>
                                                            </h2>
                                                            <div id="specific-collapseTwo" className="accordion-collapse collapse" data-bs-parent="#specific_type">
                                                                <div className="accordion-body pt-0">
                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                            <div className="calc_div_specific">
                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">NCLEX Exam Style</h3>
                                                                                <p className="fs-14 text-clr mb-0">Scenario-based, multiple-choice questions that test nursing judgment by presenting realistic patient situations and requiring candidates to identify the most appropriate nursing action, often with multiple correct answers but only one "best" choice.</p>
                                                                            </div>
                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("nursing_1", -1)}>–</span>
                                                                                    <input className="input-number" readOnly type="text" value={nursing_1} />
                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("nursing_1", +1)}>+</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div id="specific-collapseTwo" className="accordion-collapse collapse" data-bs-parent="#specific_type">
                                                                <div className="accordion-body pt-0">
                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                            <div className="calc_div_specific">
                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">NCLEX Multi-Layered Passage</h3>
                                                                                <p className="fs-14 text-clr mb-0">Complex patient scenario passages with three progressive questions: Recognition (identify the clinical priority), Mechanism (understand the pathophysiology), and Application (determine the best nursing intervention).</p>
                                                                            </div>
                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("nursing_2", -1)}>–</span>
                                                                                    <input className="input-number" readOnly type="text" value={nursing_2} />
                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("nursing_2", +1)}>+</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div id="specific-collapseTwo" className="accordion-collapse collapse" data-bs-parent="#specific_type">
                                                                <div className="accordion-body pt-0">
                                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                                            <div className="calc_div_specific">
                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">NGNCLEX</h3>
                                                                                <p className="fs-14 text-clr mb-0">Scenario-based, case-focused questions that evaluate clinical judgment by presenting realistic patient situations and requiring candidates to analyze data, prioritize care, and select the most appropriate nursing actions, often involving multiple correct responses and layered decision-making steps.</p>
                                                                            </div>
                                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                                    <span className="input-number-decrement" onClick={() => setQuizCount("nursing_3", -1)}>–</span>
                                                                                    <input className="input-number" readOnly type="text" value={nursing_3} />
                                                                                    <span className="input-number-increment" onClick={() => setQuizCount("nursing_3", +1)}>+</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href="#" className="bg_primary_outline_btn fw-medium px-md-4" onClick={handleBack}>Back</Link>
                                            <Link href="#" className="primary-btn fw-medium px-md-4" onClick={handleNext}>Next</Link>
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

    );
}