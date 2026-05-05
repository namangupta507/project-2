"use client"

import { UnderDevelopment } from "@/src/components/common/UnderDevelopment";
import { GetChatHistoryApi } from "@/src/redux/actions/chat/GetChatHistoryAction";
import { GetChatTemplatesApi } from "@/src/redux/actions/chat/GetTemplatesAction";
import { GetScenarioDetailApi } from "@/src/redux/actions/chat/ScenarioDetailAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function ChatPage() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter()

    const { selectedLibraryTitle, selectedLibraryId } = useLibraryStore()
    const { response, loading, error } = useSelector((state: RootState) => state.getScenarioDetail)
    const { response: chatHistoryResponse, loading: chatHistoryLoading, error: chatHistoryError } = useSelector((state: RootState) => state.getChatHistory);

    useEffect(() => {
        if (id) {
            dispatch(GetScenarioDetailApi(id))
        }
    }, [id])


    useEffect(() => {
        dispatch(GetChatHistoryApi())
    }, [])

    console.log(response, "response")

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
                                        <li className="top_nav_item">
                                            <button className="for_btn_icon grey_text_btn fw-semibold" disabled><img src="/assets/images/grey-chat-icon.svg" alt="chat" /> New Chat</button>
                                        </li>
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
                                        {/* <li className="top_nav_item">
                      <button className="for_btn_icon grey_text_btn text-primary fw-semibold"><i className="hgi hgi-stroke hgi-plus-sign-circle fw-medium" /> New</button>
                    </li> */}
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div className="chat_page_wrapper">
                            <div className="ai_wrapper" style={{ maxWidth: 1190 }}>


                                <div className="scenario_setup_blk">
                                    <div className="ai_bot">
                                        <img src="/assets/images/cute-tiger.gif" alt="AI" />
                                    </div>
                                    <h2 className="ai_welcome_quote heading-clr fw-semibold text-center mb-0">{response?.data?.name}</h2>
                                    <div className="scenario_setup_content mt-4">
                                        <h3>Scenario Description</h3>
                                        <p>{response?.data?.description}</p>
                                        <h3>Your Goal</h3>
                                        <p>{response?.data?.goal_objective}</p>
                                        <div className="character_card_wrapper">
                                            <h3>Characters</h3>
                                            <div className="hstack gap-4 my-12">
                                                {response?.data?.characters && response?.data?.characters?.length > 0 ? response?.data?.characters?.map((c: any) => {
                                                    return (
                                                        <div className="common-inner-card primary-lgt-bg w-100 hstack align-items-start gap-2 p-3" key={c?.id}>
                                                            <span className="common_icon_box bg-white rounded-50">
                                                                <img src={c?.avatar || '/assets/images/dashed-user-icon.png'} alt="Doctor" />
                                                            </span>
                                                            <div className="calc_div">
                                                                <h3 className="fs-6 heading-clr fw-semibold mb-0">{c?.name}</h3>
                                                                {/* <p className="fs-14 text-clr fw-medium mb-0">{c?.description}</p> */}
                                                                <p className="fs-14 text-primary fw-medium mb-0">{c?.role}</p>
                                                            </div>
                                                        </div>
                                                    )
                                                })
                                                    :
                                                    <p>No characters</p>
                                                }


                                            </div>
                                        </div>
                                        <div className="tools_card_wrapper mt-20">
                                            <h3>Available Tools</h3>
                                            <div className="hstack gap-4 my-12">
                                                {response?.data?.tools && response?.data?.tools?.length > 0 ? response?.data?.tools?.map((t: any) => {
                                                    return (
                                                        <div className="common-inner-card primary-lgt-bg w-100 hstack gap-2 p-3" key={t?.id}>
                                                            <span className="common_icon_box bg-white rounded-50">
                                                                <i className="hgi hgi-stroke hgi-heart-add text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div">
                                                                <h3 className="fs-6 heading-clr fw-semibold mb-0">{t?.name}</h3>
                                                                <p className="fs-14 text-clr fw-medium mb-0">{t?.tool_type}</p>
                                                            </div>
                                                        </div>
                                                    )
                                                })
                                                    :
                                                    <p>No tools</p>
                                                }

                                            </div>
                                        </div>
                                        <div className="hstack justify-content-center gap-2 mt-5">
                                            <button className="for_btn_icon bg_primary_outline_btn" onClick={() => { router.push(`/dashboard/tutor-ai`) }}>Exit Scenario</button>
                                            <button className="for_btn_icon primary-btn" onClick={() => { router.push(`/dashboard/tutor-ai/session/${id}`) }}>Start Scenario</button>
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
