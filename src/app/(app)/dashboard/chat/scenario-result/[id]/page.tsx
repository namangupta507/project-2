"use client"

import { GetChatHistoryApi } from "@/src/redux/actions/chat/GetChatHistoryAction"
import { GetScenarioResultApi } from "@/src/redux/actions/chat/GetResultAction"
import { AppDispatch, RootState } from "@/src/redux/store"
import { useFlashcardStore } from "@/src/zustand/flashCardStore"
import { useLibraryStore } from "@/src/zustand/libraryStore"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { PulseLoader } from "react-spinners"


export default function Page() {
    const { id } = useParams<{ id: string }>();
    const { selectedLibraryTitle } = useLibraryStore()

    const router = useRouter()
    const dispatch = useDispatch<AppDispatch>()

    const { session_id, setSessionId } = useFlashcardStore()

    const { response: chatHistoryResponse, loading: chatHistoryLoading, error: chatHistoryError } = useSelector((state: RootState) => state.getChatHistory);
    const { response: scenarioResultResponse, loading: scenarioResultLoading, error: scenarioResultError } = useSelector((state: RootState) => state.getScenarioResult);

    useEffect(() => {
        dispatch(GetChatHistoryApi())
    }, [])

    useEffect(() => {
        if (id) {
            dispatch(GetScenarioResultApi(id))
            setSessionId(session_id);
        }
    }, [id])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <div className="top_nav">
                                    <ul className="top_nav_ul list-unstyled hstack gap-3 mb-0">
                                        <li className="top_nav_item"><Link href="/dashboard/tutor-ai">{selectedLibraryTitle}</Link></li>
                                        {/* <li className="top_nav_item">
                                            <button className="for_btn_icon grey_text_btn fw-semibold"><img src="/assets/images/grey-chat-icon.svg" alt="chat" /> New Chat</button>
                                        </li> */}
                                        {/* <li className="top_nav_item">
                                            <div className="custom_dropdown">
                                                <div className="dropdown">
                                                    <button type="button" className="for_btn_icon primary-btn fw-medium fs-14 turn_intro" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10"><i className="hgi hgi-stroke hgi-refresh-03" />Turn Into</button>
                                                    <div className="custom_drop_menu dropdown-menu dropdown-menu-start p-4">
                                                        <h3 className="fs-14 fw-medium text-clr mb-3">Learn this another way...</h3>
                                                        <div className="drop_action_blk">
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-cards-02" /> Flashcards</button>
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-task-01" /> Practice Test</button>
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-task-01" /> QuizFetch</button>
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-teaching" /> Tutor Me</button>
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-audio-wave-01" /> Audio Recap</button>
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-youtube" /> Explainer Video</button>
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-game-controller-03" /> Arcade</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </li> */}
                                        {/* <li className="top_nav_item">
                                            <div className="custom_dropdown">
                                                <div className="dropdown">
                                                    <button type="button" className="for_btn_icon grey_text_btn fw-semibold dropdown-toggle selected_sets" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10"><img src="/assets/images/grey-chat-icon.svg" alt="chat" /> Physics study guide</button>
                                                    <div className="custom_drop_menu dropdown-menu dropdown-menu-start p-4">
                                                        <h3 className="fs-14 fw-semibold text-clr d-flex align-items-center gap-2 mb-3 primary-lgt-bg py-3 px-3 rounded-3"><i className="hgi hgi-stroke hgi-message-01 text-primary fw-medium fs-5" /> Physics study guide</h3>
                                                        <div className="drop_action_blk">
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-edit-03" /> Rename</button>
                                                            <button className="drop_action_icon_btn"><i className="hgi hgi-stroke hgi-share-08" /> Share</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </li> */}
                                        <li className="top_nav_item">
                                            <div className="custom_dropdown">
                                                <div className="dropdown">
                                                    <button type="button" className="for_btn_icon grey_text_btn fw-semibold history_chat" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10"><img src="/assets/images/grey-history-icon.svg" alt="History" />History</button>
                                                    <div className="custom_drop_menu dropdown-menu dropdown-menu-start p-4">
                                                        <h3 className="fs-14 fw-medium text-clr mb-3">Chat History</h3>
                                                        <div className="drop_action_blk">
                                                            {chatHistoryLoading ? (
                                                                <p>Loading...</p>
                                                            ) : chatHistoryError ? (
                                                                <p>Something went wrong...</p>
                                                            ) : (chatHistoryResponse?.data ?? []).length > 0 ? (
                                                                (chatHistoryResponse?.data ?? []).map((chat: any) => (
                                                                    <button
                                                                        key={chat.id}
                                                                        className="drop_action_icon_btn"
                                                                        onClick={() => router.push(`/dashboard/tutor-ai/new-chat/${chat.id}`)}
                                                                    >
                                                                        <img src="/assets/images/primary-chat-icon.svg" alt="chat" />
                                                                        {chat.title || chat.query || "Untitled Chat"}
                                                                    </button>
                                                                ))
                                                            ) : (
                                                                <p>No chat history found</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li className="top_nav_item">
                                            <button className="for_btn_icon grey_text_btn text-primary fw-semibold" onClick={() => router.push('/dashboard/tutor-ai')}><i className="hgi hgi-stroke hgi-plus-sign-circle fw-medium" /> New</button>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div className="chat_flex_wrapper hstack align-items-start">
                            <div className="chat_page_wrapper">
                                {
                                    scenarioResultLoading ?
                                        <PulseLoader color="#ff7427" size={15} />
                                        :
                                        scenarioResultError ? <p className="text-danger">Something wen wrong</p>
                                            :
                                            <div className="ai_wrapper" style={{ maxWidth: 1190 }}>
                                                <div className="scenario_completed_wrapper">
                                                    <div className="chat_profile_header">
                                                        <div className="common-inner-card w-100 hstack gap-2chat_profile_header">
                                                            {/* <span className="common_icon_box bg-white rounded-50">
                                                                <img src="/assets/images/doctor-img-1.png" alt="Doctor" />
                                                            </span> */}
                                                            <div className="calc_div">
                                                                <h3 className="fs-6 heading-clr fw-semibold mb-0">Scenario Completed!</h3>
                                                                <div className="hstack gap-2">
                                                                    <p className="fs-14 text-clr fw-medium mb-0">{scenarioResultResponse?.data?.scenario_name}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="score_box bg-transparent rounded-0 w-auto h-auto">
                                                            <span className="fs-3 fw-semibold text-primary">{scenarioResultResponse?.data?.overall_score}%</span>
                                                            {scenarioResultResponse?.data?.overall_score < 50 &&
                                                                <span className="text-clr fw-medium fs-14 text-nowrap">Try Again</span>
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className="scenario_completed_content mt-4">
                                                        <div className="common-heading-flex">
                                                            <h3 className="fs-5 heading-clr fw-semibold hstack mb-0"><span className="info_tool_icon"><img src="/assets/images/info.svg" alt="info" /></span> Criteria Assessment <span className="text-clr">(Overall: {scenarioResultResponse?.data?.overall_score}%)</span></h3>
                                                        </div>
                                                        <div className="scenario_completed_content_card">
                                                            {
                                                                scenarioResultResponse?.data?.criteria_results && scenarioResultResponse?.data?.criteria_results?.length > 0 &&
                                                                scenarioResultResponse?.data?.criteria_results?.map((r: any) => {
                                                                    return (
                                                                        <div className="common-inner-card p-3" key={r?.criterion_id}>
                                                                            <div className="hstack justify-content-between gap-3 flex-wrap mb-2">
                                                                                <h4 className="fs-6 heading-clr fw-medium mb-0">{r?.criterion_name} (overall: {r?.score}%)</h4>
                                                                                <div className="hstack gap-2">
                                                                                    <p className="fs-14 text-primary fw-medium mb-0">{r?.score}%</p>
                                                                                    <span className="dot d-block primary-lgt-bg" />
                                                                                    <p className="fs-14 text-primary fw-medium mb-0">Weight {r?.weight}</p>
                                                                                </div>
                                                                            </div>
                                                                            <p className="fs-14 text-clr mb-0">{r?.feedback}</p>
                                                                            <span className="fs-12 text-clr d-block mt-12">Contributes {r?.weighted_contribution}% to overall score</span>
                                                                        </div>
                                                                    )
                                                                })
                                                            }


                                                        </div>
                                                    </div>
                                                    <div className="scenario_completed_content mt-4">
                                                        <div className="common-heading-flex">
                                                            <h3 className="fs-5 heading-clr fw-semibold hstack mb-0"><span className="info_tool_icon"><img src="/assets/images/info.svg" alt="info" /></span> Overall Feedback</h3>
                                                        </div>
                                                        <div className="scenario_completed_content_card">
                                                            <div className="common-inner-card primary-lgt-bg p-3">
                                                                <p className="fs-6 text-green fw-medium mb-0">{scenarioResultResponse?.data?.overall_feedback}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="scenario_completed_content mt-4">
                                                        <div className="common-heading-flex">
                                                            <h3 className="fs-5 heading-clr fw-semibold hstack mb-0">Strengths</h3>
                                                        </div>
                                                        <div className="scenario_completed_content_card">
                                                            <div>
                                                                {
                                                                    scenarioResultResponse?.data?.strengths && scenarioResultResponse?.data?.strengths?.length > 0 && scenarioResultResponse?.data?.strengths?.map((s: any, index: number) => {
                                                                        return (
                                                                            <p className="fs-14 text-clr mb-0" key={index}>{s}</p>
                                                                        )
                                                                    })
                                                                }

                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="scenario_completed_content mt-4">
                                                        <div className="common-heading-flex">
                                                            <h3 className="fs-5 heading-clr fw-semibold hstack mb-0"><span className="info_tool_icon"><img src="/assets/images/info.svg" alt="info" /></span> Areas for Growth</h3>
                                                        </div>
                                                        <div className="scenario_completed_content_card">

                                                            <div>
                                                                <ul className="mb-0">
                                                                    {
                                                                        scenarioResultResponse?.data?.areas_for_growth && scenarioResultResponse?.data?.areas_for_growth?.lnegth > 0 &&
                                                                        scenarioResultResponse?.data?.areas_for_growth?.map((g: any, index: any) => {
                                                                            return (
                                                                                <li className="fs-14 text-clr mb-0" key={index}>{g}</li>
                                                                            )
                                                                        })
                                                                    }

                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="hstack justify-content-center gap-14 flex-wrap mt-5">
                                                        <button className="primary-btn fs-6" onClick={() => router.push(`/dashboard/tutor-ai/session/${scenarioResultResponse?.data?.scenario_id}`)}>Try Again</button>
                                                        <button className="bg_primary_outline_btn fs-6" onClick={() => router.push(`/dashboard/tutor-ai/session/${scenarioResultResponse?.data?.scenario_id}`)}>View Conversation</button>
                                                        <button className="bg_primary_outline_btn fs-6" onClick={() => { router.push('/dashboard/tutor-ai') }}>Exit Scenario</button>
                                                    </div>
                                                </div>
                                            </div>

                                }

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}