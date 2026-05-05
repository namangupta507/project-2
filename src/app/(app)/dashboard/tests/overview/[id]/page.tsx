"use client"

import AiChatWrapper from "@/src/components/ai-assistant/AiChatWrapper"
import { useMaterialDetailChatWebSocket } from "@/src/hooks/websocket"
import { capitalizeFirst } from "@/src/lib/constants"
import { SubmitTestAndQuizesAPI } from "@/src/redux/actions/test-and-quizes/SubmitTestOrQuizAction"
import { GetTestAndQuizesDetailApi } from "@/src/redux/actions/test-and-quizes/TestAndQuizesDetailAction"
import { submitTestsAndQuizesStateReset } from "@/src/redux/slices/test-and-quizes/SubmitTestOrQuizSlice"
import { AppDispatch, RootState } from "@/src/redux/store"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { PulseLoader } from "react-spinners"
import { toast } from "react-toastify"

export default function Page() {
    const dispatch = useDispatch<AppDispatch>()
    const { id } = useParams<{ id: string }>();
    const router = useRouter()
    const [showQuote, setShowQuote] = useState(false);
    const { response, loading, error } = useSelector((state: RootState) => state.getTestAndQuizesDetail)
    const { response: submitResponse, loading: submitLoading, error: submitError } = useSelector((state: RootState) => state.submitTestAndQuizesDetail)
    const { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId } = useMaterialDetailChatWebSocket(id);

    const [currentIndex, setCurrentIndex] = useState(0);
    // const [answers, setAnswers] = useState<{ [key: number]: string }>({});
    const [answers, setAnswers] = useState<{ [key: number]: any }>({});

    const [submittedAnswers, setSubmittedAnswers] = useState<{ [key: number]: boolean }>({});
    const [resultStatus, setResultStatus] = useState<{ [key: number]: boolean }>({});

    const questions = response?.data?.questions || [];
    const currentQuestion = questions[currentIndex];

    const selectedAnswer = answers[currentIndex];

    const totalQuestions = questions.length;
    // const correctAnswers = questions.filter(
    //     (q: any, index: number) => answers[index] === q.correct_answer
    // ).length;

    // const percentage = totalQuestions
    //     ? Math.round((correctAnswers / totalQuestions) * 100)
    //     : 0;
    const attemptedQuestions = Object.keys(answers).length;

    const percentage = totalQuestions
        ? Math.round((attemptedQuestions / totalQuestions) * 100)
        : 0;

    const normalize = (val: string) => val?.trim().toLowerCase();

    const handleCheckAnswer = () => {
        const answer = answers[currentIndex];
        const correct = currentQuestion?.correct_answer;

        if (currentQuestion?.type === "fill_in_blank" || currentQuestion?.type === "fill_in_the_blank") {
            if (!answer || answer.some((a: string) => !a)) {
                toast.error("Please fill all blanks");
                return;
            }

            const correctArr = correct.split(",").map((a: string) => normalize(a));
            const userArr = answer.map((a: string) => normalize(a));

            const isCorrect = JSON.stringify(correctArr) === JSON.stringify(userArr);

            setResultStatus((prev) => ({ ...prev, [currentIndex]: isCorrect }));
        } else {
            if (!answer) {
                toast.error("Answer cannot be empty");
                return;
            }

            const isCorrect = normalize(answer) === normalize(correct);

            setResultStatus((prev) => ({ ...prev, [currentIndex]: isCorrect }));
        }

        setSubmittedAnswers((prev) => ({ ...prev, [currentIndex]: true }));
    };

    // const handleSubmitQuiz = async () => {
    //     if (Object.keys(answers).length !== questions.length) {
    //         toast.error("Please attempt all questions first");
    //         return;
    //     }

    //     const payload = {
    //         quiz_id: response?.data?.id,
    //         answers: questions.map((q: any, index: number) => ({
    //             question_id: q.id,
    //             selected_option: answers[index], // now A/B/C
    //             confidence_level: '', // static for now
    //         })),
    //     };

    //     console.log("Payload:", payload);

    //     // 👉 Call your API here
    //     dispatch(SubmitTestAndQuizesAPI(payload))
    // };

    const handleSubmitQuiz = async () => {
        // ✅ Validation
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            const ans = answers[i];

            if (!ans) {
                toast.error(`Please answer question ${i + 1}`);
                return;
            }

            if (q.type === "fill_in_blank") {
                if (!Array.isArray(ans) || ans.some((a) => !a?.trim())) {
                    toast.error(`Please fill all blanks in question ${i + 1}`);
                    return;
                }
            }

            if (
                (q.type === "short_answer" || q.type === "free_response") &&
                !ans.trim()
            ) {
                toast.error(`Answer cannot be empty for question ${i + 1}`);
                return;
            }
        }

        // ✅ Payload (IMPORTANT FIX)
        const payload = {
            quiz_id: response?.data?.id,
            answers: questions.map((q: any, index: number) => {
                const ans = answers[index];

                return {
                    question_id: q.id,

                    // 🔥 ALWAYS send selected_option
                    selected_option: Array.isArray(ans)
                        ? ans.join(", ") // fill_in_blank
                        : ans, // string or A/B/C

                    confidence_level: "",
                };
            }),
        };

        console.log("Payload:", payload);

        dispatch(SubmitTestAndQuizesAPI(payload));
    };

    useEffect(() => {
        if (id) {
            dispatch(GetTestAndQuizesDetailApi(id))
        }
    }, [id])

    useEffect(() => {
        if (submitResponse) {
            toast.success(submitResponse?.detail || 'Submittted successfully')
            dispatch(submitTestsAndQuizesStateReset())
            router.push(`/dashboard/tests/result/${id}`)
        }
    }, [submitResponse])

    useEffect(() => {
        if (submitError) {
            toast.error(submitError?.data || 'Something went wrong')
            dispatch(submitTestsAndQuizesStateReset())
        }
    }, [submitError])

    console.log(response, 'response')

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
                                        <li className="breadcrumb-item text-capitalize">Quiz overview</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>{response?.data?.title ? capitalizeFirst(response?.data?.title) : ''}</h1>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {
                            loading ? <div className="d-flex justify-content-center">
                                <PulseLoader color="#ff7427" size={25} />
                            </div>
                                : error ? (
                                    // Display error message if there is an issue fetching data

                                    <div className="d-flex justify-content-center">
                                        <p className='text-danger'>Something went wrong</p>
                                    </div>) :


                                    <div className="collapsible_wrapper">
                                        <div className="slider_collapsible_div">
                                            <div className="common-outer-card position-relative p-0">
                                                <div className="steps_box position-relative">
                                                    <div className="question_count_blk hstack">
                                                        <div className="question_count_list">
                                                            {questions.map((_: any, index: number) => (
                                                                <button
                                                                    key={index}
                                                                    className={`count_btn ${currentIndex === index ? "active" : ""}`}
                                                                    onClick={() => setCurrentIndex(index)}
                                                                >
                                                                    {index + 1}
                                                                </button>
                                                            ))}
                                                        </div>
                                                        {/* <div className="question_complition_percentage fs-5 fw-semibold text-primary">{percentage}%</div> */}
                                                    </div>
                                                    {/* <div className="common-outer-card position-relative w-100 mt-5" style={{ maxWidth: 620 }}>
                                                        <span className="quotation-mark-icon"><img src="/assets/images/quotation-mark.svg" alt="Quote" style={{ cursor: !showQuote ? 'pointer' : '' }} onClick={() => setShowQuote(true)} /></span>

                                                        {showQuote && <>
                                                            < div className="hstack justify-content-between gap-2">
                                                                <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Agonists and Antagonists </h2>
                                                                <button className="border-0 bg-transparent" onClick={() => setShowQuote(prev => !prev)}><i className="hgi hgi-stroke hgi-cancel-circle fs-4" /></button>
                                                            </div>
                                                            <div className="my-12">
                                                                <p className="text-clr fw-medium mb-0">Classify drugs based on their interaction with receptors, including full agonists, partial agonists, inverse agonists, competitive antagonists, non-competitive antagonists, and irreversible antagonists.</p>
                                                            </div>
                                                        </>}
                                                    </div> */}

                                                    <div className="mt-4">

                                                        {/* QUESTION */}
                                                        <h2 className="fs-4 fw-medium heading-clr mb-0">
                                                            {currentQuestion?.type === "fill_in_blank" || currentQuestion?.type === "fill_in_the_blank"
                                                                ? currentQuestion?.question_text.split("__________").map((part: string, index: number, arr: any[]) => (
                                                                    <span key={index}>
                                                                        {part}
                                                                        {index < arr.length - 1 && (
                                                                            <input
                                                                                type="text"
                                                                                className="form-control d-inline mx-2"
                                                                                style={{ width: "150px", display: "inline-block" }}
                                                                                value={(answers[currentIndex]?.[index] || "")}
                                                                                readOnly={submittedAnswers[currentIndex]}
                                                                                onChange={(e) => {
                                                                                    const updatedAnswers = [...(answers[currentIndex] || [])];
                                                                                    updatedAnswers[index] = e.target.value;

                                                                                    setAnswers((prev) => ({
                                                                                        ...prev,
                                                                                        [currentIndex]: updatedAnswers,
                                                                                    }));
                                                                                }}
                                                                            />
                                                                        )}
                                                                    </span>
                                                                ))
                                                                : currentQuestion?.question_text}
                                                        </h2>

                                                        {/* ANSWERS */}
                                                        <div className="answer_list_option mt-4">

                                                            {/* MCQ */}
                                                            {(currentQuestion?.type === "multiple_choice" || currentQuestion?.type === "complex_step_2_style" || currentQuestion?.type === "complex_step_1_style" || currentQuestion?.type === "usmle_step_1" || currentQuestion?.type === "usmle_step_2" || currentQuestion?.type === "usmle_step_3" || currentQuestion?.type === "usmle_step_4" || currentQuestion?.type === "usmle_step_5" || currentQuestion?.type === "usmle_step_1_style" || currentQuestion?.type === "usmle_step_2_style" || currentQuestion?.type === "complex_step_3_style" || currentQuestion?.type === "complex_step_4_style" || currentQuestion?.type === "mcat_step_2_style" || currentQuestion?.type === "mcat_step_1_style" || currentQuestion?.type === "complex_step_5_style" || currentQuestion?.type === "true_false") && (
                                                                <ul className="mb-0">
                                                                    {currentQuestion?.options?.map((opt: any) => (
                                                                        <li key={opt.key}>
                                                                            <input
                                                                                type="radio"
                                                                                className="d-none"
                                                                                name="answer"
                                                                                id={`option_${opt.key}`}
                                                                                checked={answers[currentIndex] === opt.key}
                                                                                // disabled={!!answers[currentIndex]}
                                                                                disabled={submittedAnswers[currentIndex]}
                                                                                // onChange={() =>
                                                                                //     setAnswers((prev) => ({
                                                                                //         ...prev,
                                                                                //         [currentIndex]: opt.key,
                                                                                //     }))
                                                                                // }
                                                                                onChange={() => {
                                                                                    const selectedKey = opt.key;

                                                                                    // save answer
                                                                                    setAnswers((prev) => ({
                                                                                        ...prev,
                                                                                        [currentIndex]: selectedKey,
                                                                                    }));

                                                                                    // find correct option key
                                                                                    const correctOption = currentQuestion.options.find(
                                                                                        (o: any) => o.text === currentQuestion.correct_answer
                                                                                    );

                                                                                    const isCorrect = correctOption?.key === selectedKey;

                                                                                    // set result + mark submitted
                                                                                    setResultStatus((prev) => ({
                                                                                        ...prev,
                                                                                        [currentIndex]: isCorrect,
                                                                                    }));

                                                                                    setSubmittedAnswers((prev) => ({
                                                                                        ...prev,
                                                                                        [currentIndex]: true,
                                                                                    }));
                                                                                }}
                                                                            />
                                                                            <label htmlFor={`option_${opt.key}`} className="answer_label">
                                                                                {opt.text}
                                                                            </label>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            )}

                                                            {/* SHORT ANSWER */}
                                                            {currentQuestion?.type === "short_answer" && (
                                                                <textarea
                                                                    className="form-control"
                                                                    rows={4}
                                                                    placeholder="Write your answer..."
                                                                    value={answers[currentIndex] || ""}
                                                                    readOnly={submittedAnswers[currentIndex]}
                                                                    onChange={(e) =>
                                                                        setAnswers((prev) => ({
                                                                            ...prev,
                                                                            [currentIndex]: e.target.value,
                                                                        }))
                                                                    }
                                                                />
                                                            )}

                                                            {/* FREE RESPONSE */}
                                                            {currentQuestion?.type === "free_response" && (
                                                                <textarea
                                                                    className="form-control"
                                                                    rows={4}
                                                                    placeholder="Write your answer..."
                                                                    value={answers[currentIndex] || ""}
                                                                    readOnly={submittedAnswers[currentIndex]}
                                                                    onChange={(e) =>
                                                                        setAnswers((prev) => ({
                                                                            ...prev,
                                                                            [currentIndex]: e.target.value,
                                                                        }))
                                                                    }
                                                                />
                                                            )}
                                                        </div>

                                                        {/* SUBMIT BUTTON (ONLY FOR NON-MCQ) */}
                                                        {(currentQuestion?.type === "short_answer" ||
                                                            currentQuestion?.type === "free_response" ||
                                                            currentQuestion?.type === "fill_in_blank" || currentQuestion?.type === "fill_in_the_blank") &&
                                                            !submittedAnswers[currentIndex] && (
                                                                <div className="d-flex justify-content-end mt-3">
                                                                    <button
                                                                        className="primary-btn"
                                                                        onClick={handleCheckAnswer}
                                                                    >
                                                                        Submit Answer
                                                                    </button>
                                                                </div>
                                                            )}

                                                        {/* RESULT */}

                                                        {!response?.data?.is_test && submittedAnswers[currentIndex] && (
                                                            <div className="answer_explanation mt-4">
                                                                <p
                                                                    className={`fs-5 fw-medium mb-2 ${resultStatus[currentIndex] ? "text-success" : "text-danger"
                                                                        }`}
                                                                >
                                                                    {resultStatus[currentIndex]
                                                                        ? "Answer Correct"
                                                                        : `Answer Wrong: ${currentQuestion?.correct_answer}`}
                                                                </p>

                                                                <p className="fs-5 mb-0">
                                                                    <strong>Explanation:</strong> {currentQuestion?.explanation}
                                                                </p>
                                                            </div>
                                                        )}

                                                    </div>
                                                </div>
                                                <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">

                                                    {/* Back Button */}
                                                    {currentIndex > 0 && (
                                                        <button
                                                            className="bg_primary_outline_btn fw-medium px-md-4"
                                                            onClick={() => setCurrentIndex((prev) => prev - 1)}
                                                        >
                                                            Back
                                                        </button>
                                                    )}

                                                    {/* Next OR Submit */}
                                                    {currentIndex < questions.length - 1 ? (
                                                        <button
                                                            className="primary-btn fw-medium px-md-4"
                                                            onClick={() => setCurrentIndex((prev) => prev + 1)}
                                                        >
                                                            Next Question
                                                        </button>
                                                    ) : (
                                                        <button
                                                            className="primary-btn fw-medium px-md-4"
                                                            onClick={() => handleSubmitQuiz()}
                                                        >
                                                            {submitLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Submit'}
                                                        </button>
                                                    )}

                                                </div>
                                            </div>
                                        </div>
                                        {/* AI chat */}
                                    </div>
                        }
                    </div>
                </div>
            </div>
        </section >

    )
}