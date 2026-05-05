"use client"

import AiChatWrapper from "@/src/components/ai-assistant/AiChatWrapper"
import ContentEditor from "@/src/components/ContentEditor"
import { useMaterialDetailChatWebSocket } from "@/src/hooks/websocket"
import { IMAGE_URL } from "@/src/lib/api"
import { GetMaterialsDetailApi } from "@/src/redux/actions/notes/GetMaterialDetailAction"
import { AppDispatch, RootState } from "@/src/redux/store"
import { useMaterialViewStore } from "@/src/zustand/materialViewStore"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import ReactMarkdown from "react-markdown";

export default function Page() {
    const { id } = useParams<{ id: string }>();

    const { activeView, source, setSource } = useMaterialViewStore();
    const [content, setContent] = useState("")
    const [collaborate, setCollaborate] = useState(true);
    const { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId } = useMaterialDetailChatWebSocket(id);
    const dispatch = useDispatch<AppDispatch>()
    const [chat_wrapper, setChat_wrapper] = useState(false)
    const { response, error, loading } = useSelector((state: RootState) => state.getMaterialDetail)
    const getAudioType = (url: string) => {
        if (!url) return "audio/mpeg";
        if (url.endsWith(".ogg")) return "audio/ogg";
        if (url.endsWith(".wav")) return "audio/wav";
        if (url.endsWith(".mp3")) return "audio/mpeg";
        return "audio/mpeg";
    };
    useEffect(() => {
        if (id) {
            dispatch(GetMaterialsDetailApi(id))
        }
    }, [id])

    useEffect(() => {
        if (chat_wrapper && id && !connected) {
            connect()
        }

        if (!chat_wrapper && connected) {
            disconnect()
        }
    }, [chat_wrapper, id, connected])

    useEffect(() => {
        if (response?.data) {
            setSource(response?.data?.file?.file_type)
            if (response?.data?.text) {
                setContent(response?.data?.text)
            }
        }
    }, [response])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <div className="hstack justify-content-between gap-2">
                                    <h1>Material Detail</h1>
                                </div>
                            </div>
                        </div>
                        <div className="collapsible_wrapper">
                            <div className="collapsible_div">
                                <div className="row g-2 g-sm-4">
                                    <div
                                        className={`
    ${activeView === "notes" ? "d-none" : ""}
    col-${activeView === "pdf" ? "lg-12" : "lg-4"}
  `}
                                    >
                                        <div className="common-outer-card position-relative">
                                            <div className="common_heading_flex">
                                                <h2 className="fs-5 heading-clr fw-semibold mb-0">{response?.data?.library?.title}</h2>
                                                {/* <div className="dropdown">
                                                    <button className="dropdown-toggle border-0 m-0 px-2 py-0 bg-transparent" type="button" data-bs-toggle="dropdown" aria-expanded="false" />
                                                    <ul className="dropdown-menu dropdown-menu-end py-1" style={{ minWidth: 100 }}>
                                                        <li><a className="dropdown-item fs-12 fw-medium" href="#">Edit</a></li>
                                                        <li><a className="dropdown-item fs-12 fw-medium" href="#">Rename</a></li>
                                                    </ul>
                                                </div> */}
                                            </div>
                                            {collaborate &&
                                                <div className="common_lgt_primary_card align-items-start position-relative mw-100 py-4">
                                                    {/* <button className="btn-close position-absolute shadow-none" onClick={() => setCollaborate(prev => !prev)} style={{ top: 12, right: 12, width: '0.5em', height: '0.5em' }} /> */}
                                                    <div>
                                                        <h3 className="hstack align-items-start fs-6 fw-semibold heading-clr mb-0 pe-5"><span className="text-primary">Tip:</span> <span className="ms-2">Collaborate with Your Study Group</span></h3>
                                                        <p className="fw-medium text-clr mb-0">Share your study set and work together in real-time</p>
                                                        {/* <div className="mt-12">
                                                            <button className="primary-btn">Invite Classmates</button>
                                                        </div> */}
                                                    </div>
                                                </div>
                                            }
                                            {response?.data?.file?.file &&
                                                <div className="split_screen_preview_wrapper mt-3">

                                                    {(response?.data?.file?.file_type === 'pdf') &&

                                                        // <object
                                                        //     data={response?.data?.file?.file}
                                                        //     type="application/pdf"
                                                        //     width="100%"
                                                        //     height="600px" // Fixed height is often better for layout consistency
                                                        // />
                                                        <iframe
                                                            src={response?.data?.file?.file}
                                                            width="100%"
                                                            height="600"
                                                            style={{ border: "none" }}
                                                        />

                                                    }

                                                    {(response?.data?.file?.file_type === 'presentation' || response?.data?.file?.file_type === 'document') &&

                                                        <iframe
                                                            src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(response?.data?.file?.file)}`}
                                                            width="100%"
                                                            height="600px"
                                                        />

                                                    }
                                                    {/* {
                                                        response?.data?.file?.file_type === 'pdf' &&
                                                        < object data={response?.data?.file?.file} type="application/pdf" width="100%" height="100%" />
                                                    }
                                                    {
                                                        response?.data?.file?.file_type === 'presentation' &&
                                                        <iframe
                                                            src={`https://docs.google.com/gview?url=${encodeURIComponent(response?.data?.file?.file)}&embedded=true`}
                                                            width="100%"
                                                            height="600px"
                                                        />
                                                    } */}
                                                    {response?.data?.file?.file_type === 'audio' &&
                                                        <audio style={{ width: "100%" }} controls>
                                                            <source
                                                                src={response?.data?.file?.file}
                                                                type={getAudioType(response?.data?.file?.file)}
                                                            />
                                                        </audio>
                                                    }
                                                    {response?.data?.file?.file_type === "video" && (
                                                        <video
                                                            key={response?.data?.file?.file}
                                                            style={{ width: "100%" }}
                                                            height={240}
                                                            controls
                                                        >
                                                            <source
                                                                src={response?.data?.file?.file}
                                                                type={`video/${response?.data?.file?.file?.split(".").pop()}`}
                                                            />
                                                            Your browser does not support the video tag.
                                                        </video>
                                                    )}
                                                </div>
                                            }
                                        </div>
                                    </div>
                                    <div className={`
    ${activeView === "pdf" ? "d-none" : ""}
    col-${activeView === "notes" ? "lg-12" : "lg-8"}
  `}>
                                        <div className="common-outer-card position-relative">
                                            {/* <div className="form-control summernote" id="lessonSummary" /> */}
                                            {/* <ContentEditor value={content} onChange={setContent} /> */}
                                            <div className="markdown-content p-3">
                                                <ReactMarkdown>
                                                    {content}
                                                </ReactMarkdown>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {chat_wrapper && (
                                <AiChatWrapper
                                    sessionId={sessionId}
                                    messages={messages}
                                    sendMessage={sendMessage}
                                    type={'notes'}
                                />
                            )}
                            {
                                !chat_wrapper &&
                                <button className="ai_bot_click" onClick={() => setChat_wrapper(prev => !prev)}><img src="/assets/images/cute-tiger.gif" alt="AI" /></button>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </section >
    )
}