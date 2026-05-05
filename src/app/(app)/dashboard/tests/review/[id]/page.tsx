"use client"

import AiChatWrapper from "@/src/components/ai-assistant/AiChatWrapper";
import { UnderDevelopment } from "@/src/components/common/UnderDevelopment"
import { useMaterialDetailChatWebSocket, useTestAndQuizesWebSocket } from "@/src/hooks/websocket";
import { GetTestAndQuizesResultApi } from "@/src/redux/actions/test-and-quizes/GetTestAndQuizesResultAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";

export default function Page() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter()
    const dispatch = useDispatch<AppDispatch>()
    const { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId } = useTestAndQuizesWebSocket(id);
    const { response, loading, error } = useSelector((state: RootState) => state.getTestAndQuizesResult)

    useEffect(() => {
        dispatch(GetTestAndQuizesResultApi(id))
    }, [id])

    useEffect(() => {
        connect()

        // return () => {
        //     disconnect()
        // }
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
                                        <li className="breadcrumb-item text-capitalize">Review Your Test</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Review Your Test</h1>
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
                                                    <div className="mb-20">
                                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">Review your test, and see what you got right and wrong.</h2>
                                                    </div>
                                                    <div className="common-outer-card position-relative w-100 mt-3" style={{ maxWidth: 956 }}>
                                                        <div className="hstack justify-content-between gap-2">
                                                            <div>
                                                                <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0"><span className="text-primary">{response?.data?.correct_answers}</span>/{response?.data?.total_questions}</h2>
                                                                <p className="text-clr fw-medium mb-0">You got {response?.data?.correct_answers} out of {response?.data?.total_questions} questions correct.</p>
                                                            </div>
                                                            {
                                                                response?.data?.score > 0 &&
                                                                <button className="primary-btn" onClick={() => router.push(`/dashboard/tests/overview/${id}`)}>Re-Attempt</button>
                                                            }
                                                        </div>
                                                    </div>
                                                    {/* <div className="review_question_card">
                                                        <h2 className="fs-4 fw-medium heading-clr mb-0">1. A drug that shifts the graded dose-response curve of an agonist to the right without reducing the maximum response ( E max ) is most likely which type of agent?</h2>
                                                        <div className="answer_list_option mt-4">
                                                            <ul className="mb-0">
                                                                <li>
                                                                    <input type="radio" className="d-none" name="answer" id="option_A" />
                                                                    <label htmlFor="option_A" className="answer_label">Non-competitive antagonist</label>
                                                                </li>
                                                                <li>
                                                                    <input type="radio" className="d-none" name="answer" id="option_B" />
                                                                    <label htmlFor="option_B" className="answer_label">Partial agonist</label>
                                                                </li>
                                                                <li>
                                                                    <input type="radio" className="d-none" name="answer" id="option_C" />
                                                                    <label htmlFor="option_C" className="answer_label">Inverse agonist</label>
                                                                </li>
                                                                <li>
                                                                    <input type="radio" className="d-none" name="answer" id="option_D" />
                                                                    <label htmlFor="option_D" className="answer_label">Competitive antagonist</label>
                                                                </li>
                                                                <li>
                                                                    <input type="radio" className="d-none" name="answer" id="option_E" />
                                                                    <label htmlFor="option_E" className="answer_label">I don't know</label>
                                                                </li>
                                                            </ul>
                                                        </div>
                                                        <div className="hstack flex-wrap gap-2 mt-4">
                                                            <button className="primary-btn">Chat About this</button>
                                                        </div>
                                                    </div> */}
                                                    {/* {response?.data?.test_quizzes?.map((quiz: any, index: number) => (
                                                        <div className="review_question_card" key={quiz.id}>

                                                           
                                                            <h2 className="fs-4 fw-medium heading-clr mb-0">
                                                                {index + 1}. {quiz.question_text}
                                                            </h2>

                                                            
                                                            <div className="answer_list_option mt-4">
                                                                <ul className="mb-0">
                                                                    {quiz.options?.map((option: any) => {
                                                                        const isSelected = option.key === quiz.user_answer;
                                                                        const isCorrect = option.text === quiz.correct_answer;

                                                                        return (
                                                                            <li key={option.key}>
                                                                                <input
                                                                                    type="radio"
                                                                                    className="d-none"
                                                                                    checked={isSelected}
                                                                                    readOnly
                                                                                />

                                                                                <label
                                                                                    className={`answer_label 
                                                                                    ${isSelected ? "selected" : ""} 
                                                                                    ${isCorrect ? "correct" : ""} 
                                                                                    ${isSelected && !isCorrect ? "wrong" : ""}
                                                                                    `}
                                                                                >
                                                                                    {option.text}
                                                                                </label>
                                                                            </li>
                                                                        );
                                                                    })}
                                                                </ul>
                                                            </div>

                                                        
                                                            {quiz.explanation && (
                                                                <p className="mt-3 text-muted">{quiz.explanation}</p>
                                                            )}

                                                            <div className="hstack flex-wrap gap-2 mt-4">
                                                                <button
                                                                    className="primary-btn"
                                                                    onClick={() =>
                                                                        sendMessage({
                                                                            query: quiz.question_text,
                                                                            session_id: sessionId
                                                                        })
                                                                    }
                                                                >
                                                                    Chat About this
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))} */}

                                                    {response?.data?.test_quizzes?.map((quiz: any, index: number) => {
                                                        const isCorrect = quiz.is_correct;

                                                        return (
                                                            <div className="review_question_card" key={quiz.id}>

                                                                {/* Question */}
                                                                <h2 className="fs-4 fw-medium heading-clr mb-0">
                                                                    {index + 1}. {quiz.question_text}
                                                                </h2>

                                                                {/* ================= MCQ TYPE ================= */}
                                                                {quiz.options?.length > 0 ? (
                                                                    <div className="answer_list_option mt-4">
                                                                        <ul className="mb-0">
                                                                            {quiz.options.map((option: any) => {
                                                                                const isSelected = option.key === quiz.user_answer;
                                                                                const isCorrectOption = option.text === quiz.correct_answer;

                                                                                return (
                                                                                    <li key={option.key}>
                                                                                        <input
                                                                                            type="radio"
                                                                                            className="d-none"
                                                                                            checked={isSelected}
                                                                                            readOnly
                                                                                        />

                                                                                        <label
                                                                                            className={`answer_label 
                                                                                            ${isSelected ? "selected" : ""} 
                                                                                            ${isCorrectOption ? "correct" : ""} 
                                                                                            ${isSelected && !isCorrectOption ? "wrong" : ""}
                                                                                        `}
                                                                                        >
                                                                                            {option.text}
                                                                                        </label>
                                                                                    </li>
                                                                                );
                                                                            })}
                                                                        </ul>
                                                                    </div>
                                                                ) : (
                                                                    /* ================= OTHER TYPES ================= */
                                                                    <div className="mt-4">

                                                                        <div className="mb-2">
                                                                            <strong>Your Answer:</strong>{" "}
                                                                            <span className={isCorrect ? "text-success" : "text-danger"}>
                                                                                {quiz.user_answer || "No Answer"}
                                                                            </span>
                                                                        </div>

                                                                        {/* <div>
                                                                            <strong>Correct Answer:</strong>{" "}
                                                                            <span className="text-success">
                                                                                {quiz.correct_answer}
                                                                            </span>
                                                                        </div> */}
                                                                    </div>
                                                                )}

                                                                {/* Explanation */}
                                                                {quiz.explanation && (
                                                                    <div className="mt-2">
                                                                        <strong>Explanation:</strong>{" "}
                                                                        <p className="mt-3 text-muted">{quiz.explanation}</p>
                                                                    </div>
                                                                )}

                                                                <div className="hstack flex-wrap gap-2 mt-4">
                                                                    <button
                                                                        className="primary-btn"
                                                                        onClick={() =>
                                                                            sendMessage({
                                                                                query: quiz.question_text,
                                                                                session_id: sessionId
                                                                            })
                                                                        }
                                                                    >
                                                                        Chat About this
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                        {/* AI chat */}

                                        <AiChatWrapper
                                            sessionId={sessionId}
                                            messages={messages}
                                            sendMessage={sendMessage}
                                            type={'tests'}
                                        />
                                        {/* <div className="ai_wrapper">
                                <button className="close_ai_bot"><i className="hgi hgi-stroke hgi-cancel-01 text-clr d-none" /></button>
                                <div className="ai_top_blk">
                                    <div className="common_heading_flex mb-0">
                                        <div className="w-100">
                                            <h2 className="fs-5 heading-clr fw-semibold mb-0">Chat History</h2>
                                        </div>
                                    </div>
                                    <div className="ai_bot">
                                        <img src="assets/images/cute-tiger.gif" alt="AI" />
                                    </div>
                                    <h2 className="ai_welcome_quote heading-clr fw-semibold text-center mb-0">Hello, I’m  AI Assistant</h2>
                                    <div className="ai_welcome_action_blk mt-4">
                                        <button className="common_lgt_primary_card material_card mw-100">
                                            <span className="common_icon_box w-auto h-auto">
                                                <i className="hgi hgi-stroke hgi-magic-wand-01 text-primary fs-4" />
                                            </span>
                                            <div>
                                                <p className="fs-14 text-clr fw-medium mb-0">Make me a visualization to help understand this card</p>
                                            </div>
                                        </button>
                                        <button className="common_lgt_primary_card material_card mw-100">
                                            <span className="common_icon_box w-auto h-auto">
                                                <i className="hgi hgi-stroke hgi-task-01 text-primary fs-4" />
                                            </span>
                                            <div>
                                                <p className="fs-14 text-clr fw-medium mb-0">Give me background information</p>
                                            </div>
                                        </button>
                                        <button className="common_lgt_primary_card material_card mw-100">
                                            <span className="common_icon_box w-auto h-auto">
                                                <i className="hgi hgi-stroke hgi-brain-03 text-primary fs-4" />
                                            </span>
                                            <div>
                                                <p className="fs-14 text-clr fw-medium mb-0">Give me a hint</p>
                                            </div>
                                        </button>
                                    </div>
                                    <div className="hstack justify-content-center gap-2 mt-3">
                                        <button className="for_btn_icon primary-btn">View More</button>
                                    </div>
                                    <div className="hstack justify-content-center gap-2 mt-3">
                                        <button className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-magic-wand-01 text-primary fs-4" /> Personalities &amp; Skillsets</button>
                                    </div>
                                </div>
                                <div className="ai_chat_action_blk">
                                    <div className="ai_chat_fields">
                                        <div className="attach_file_blk">
                                            <input type="file" id="attachFileToAI" className="d-none" />
                                            <label htmlFor="attachFileToAI">
                                                <i className="hgi hgi-stroke hgi-attachment fs-4" />
                                            </label>
                                        </div>
                                        <div className="ai_chat_input">
                                            <input type="text" name="aiChat" placeholder="Ask your AI tutor anything..." />
                                        </div>
                                        <button className="ai_chat_send_btn">
                                            <svg width={28} height={22} viewBox="0 0 28 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M6.61816 4.47192C5.40917 1.75275 8.27438 -0.983604 10.9375 0.346924L25.9121 7.82935C28.2512 8.99822 28.251 12.3341 25.9121 13.5032L10.9375 20.9866C8.27432 22.317 5.40888 19.5798 6.61816 16.8606L8.7998 11.9543C8.84183 11.8598 8.8788 11.7635 8.91113 11.6663H14.333C14.8853 11.6663 15.333 11.2185 15.333 10.6663C15.3328 10.1141 14.8852 9.66626 14.333 9.66626H8.91113C8.87879 9.56904 8.84183 9.47267 8.7998 9.37817L6.61816 4.47192ZM3.66602 12.3333C4.21829 12.3333 4.666 12.781 4.66602 13.3333C4.66602 13.8855 4.2183 14.3333 3.66602 14.3333H1C0.447715 14.3333 0 13.8855 0 13.3333C1.44517e-05 12.781 0.447724 12.3333 1 12.3333H3.66602ZM3.66602 7.00024C4.2183 7.00024 4.66602 7.44796 4.66602 8.00024C4.66585 8.55239 4.2182 9.00024 3.66602 9.00024H1C0.447816 9.00024 0.00016261 8.55239 0 8.00024C0 7.44796 0.447715 7.00024 1 7.00024H3.66602Z" fill="#FF7427" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div> */}
                                    </div>
                        }
                    </div>
                </div>
            </div>
        </section>
    )
}