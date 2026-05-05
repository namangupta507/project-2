"use client"

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { UnderDevelopment } from "@/src/components/common/UnderDevelopment";
import { useChatBotWebSocket } from "@/src/hooks/websocket";
import { GetChatHistoryApi } from "@/src/redux/actions/chat/GetChatHistoryAction";
import { GetChatTemplatesApi } from "@/src/redux/actions/chat/GetTemplatesAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";
import { GetScenarioDetailApi } from "@/src/redux/actions/chat/ScenarioDetailAction";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { getFileIcon } from "@/src/lib/constant";

export default function ChatPage() {

    const dispatch = useDispatch<AppDispatch>()
    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const { session_id, setSessionId: setZustandSessionId } = useFlashcardStore()
    // const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const chatBoxRef = useRef<HTMLDivElement | null>(null);
    const shouldStickToBottomRef = useRef(true);
    const recognitionRef = useRef<any>(null);
    const { id } = useParams<{ id: string }>();
    const [isListening, setIsListening] = useState(false);
    const [messageInput, setMessageInput] = useState("");
    const [sessionImage, setSessionImage] = useState<File | null>(null);
    const [sessionPreview, setSessionPreview] = useState<string | null>(null);
    const { selectedLibraryTitle, selectedLibraryId } = useLibraryStore()
    const { response: chatHistoryResponse, loading: chatHistoryLoading, error: chatHistoryError } = useSelector((state: RootState) => state.getChatHistory);
    const { response, loading, error } = useSelector((state: RootState) => state.getScenarioDetail)
    console.log(response, "getscenriodetails response");

    const [webSearch, setWebSearch] = useState(false);
    const { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId, setSessionId } = useChatBotWebSocket();
    console.log(messages, "<<<<<<<<<<messageduplicay data");


    const convertToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.readAsDataURL(file);

            reader.onload = () => {
                resolve(reader.result as string);
            };

            reader.onerror = (error) => {
                reject(error);
            };
        });
    };

    // const scrollToBottom = () => {
    //     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    // };


    // useEffect(() => {
    //     scrollToBottom();
    // }, [messages]);

    useEffect(() => {
        const chatBox = chatBoxRef.current;
        if (!chatBox) return;

        const handleScroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = chatBox;

            console.log("SCROLL WORKING ✅");
            console.log(scrollHeight, "Scrollheight");

            const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
            shouldStickToBottomRef.current = distanceFromBottom < 100;
        };

        chatBox.addEventListener("scroll", handleScroll);

        return () => {
            chatBox.removeEventListener("scroll", handleScroll);
        };
    }, [messages.length]);

    useLayoutEffect(() => {
        const chatBox = chatBoxRef.current;
        if (!chatBox) return;

        if (shouldStickToBottomRef.current) {
            chatBox.scrollTop = chatBox.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {

        if (!messageInput.trim() && !sessionImage) return;

        let base64Image = null;

        if (sessionImage) {
            base64Image = await convertToBase64(sessionImage);
        }

        console.log(base64Image, "base64Image")

        sendMessage({
            query: messageInput,
            image_base64: base64Image,
            web_search: webSearch
        });

        setMessageInput("");
        setSessionImage(null);
        setSessionPreview(null);

        if (fileInputRef.current && base64Image) {
            fileInputRef.current.value = "";
        }
    };

    const handleMicClick = () => {
        if (isListening) {
            // ✅ STOP
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            startListening();
        }
    };

    const startListening = () => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Speech Recognition not supported in this browser");
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition; // ✅ store instance

        recognition.lang = "en-US";
        recognition.interimResults = true;
        recognition.continuous = false;

        let finalTranscript = ""; // ✅ IMPORTANT

        recognition.onstart = () => {
            setIsListening(true);
            setMessageInput("");
        };

        recognition.onresult = (event: any) => {
            let transcript = "";

            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }

            finalTranscript = transcript; // ✅ keep latest
            setMessageInput(transcript);
        };

        recognition.onend = () => {
            setIsListening(false);

            // ✅ USE FINAL VALUE (NOT STATE)
            if (finalTranscript.trim()) {
                handleSend(); // pass value directly
            }
        };

        recognition.onerror = (err: any) => {
            console.log("Speech Error:", err.error);

            if (err.error === "no-speech") {
                toast.info("Didn't catch that, try speaking again");
            } else if (err.error === "not-allowed") {
                toast.error("Microphone permission denied");
            } else if (err.error === "audio-capture") {
                toast.error("No microphone found");
            }

            setIsListening(false);
        };

        recognition.start();
    };

    const latestCharacter =
        [...messages].reverse().find(m => m.character)?.character;

    const handleSessionFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const fileType = file.type;

        // 🎯 Reset first
        setSessionPreview(null);

        // 🖼️ Image
        if (fileType.startsWith("image/")) {
            setSessionImage(file);
            setSessionPreview(URL.createObjectURL(file));
        }

        // 📄 PDF
        else if (fileType === "application/pdf") {
            setSessionImage(file);
        }

        // 📝 Word
        else if (
            fileType === "application/msword" ||
            fileType ===
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
            setSessionImage(file);
        }

        // 📊 PPT / PPTX ✅
        else if (
            fileType === "application/vnd.ms-powerpoint" ||
            fileType ===
            "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        ) {
            setSessionImage(file);
        }

        // ❌ Unsupported
        else {
            alert("Unsupported file type");
            return;
        }
    }


    const handleExitScenario = () => {
        disconnect();
        resetMessages();

        if (response?.data?.grading_criteria?.length > 0) {
            router.push(`/dashboard/tutor-ai/scenario-result/${sessionId}`);
        } else {
            router.push("/dashboard/tutor-ai");
        }

    };

    const handleRestartScenario = () => {
        disconnect();
        resetMessages();

        router.push(`/dashboard/tutor-ai/scenario-summary/${id}`);
    };

    const handleSessionImage = (file: File) => {

        if (!file.type.startsWith("image/")) {
            toast.error("Only images allowed");
            return;
        }

        setSessionImage(file);
        setSessionPreview(URL.createObjectURL(file));
    };

    useEffect(() => {
        dispatch(GetChatHistoryApi())
        dispatch(GetChatTemplatesApi())
        dispatch(GetScenarioDetailApi(id))
    }, [])

    useEffect(() => {

        if (session_id) {
            setSessionId(session_id);
            connect(session_id);
            setZustandSessionId("")
        } else {
            if (id) {
                setSessionId(id)
                connect(id)
            }
        }

    }, [id, session_id])


    useEffect(() => {
        return () => {
            disconnect();
        };
    }, []);

    useEffect(() => {
        const chatBox = chatBoxRef.current;
        if (!chatBox) return;

        const handleScroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = chatBox;

            console.log("SCROLL WORKING ✅");
            console.log(scrollHeight, "Scrollheight");

            const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
            shouldStickToBottomRef.current = distanceFromBottom < 100;
        };

        chatBox.addEventListener("scroll", handleScroll);

        return () => {
            chatBox.removeEventListener("scroll", handleScroll);
        };
    }, [messages.length]);

    useLayoutEffect(() => {
        const chatBox = chatBoxRef.current;
        if (!chatBox) return;

        if (shouldStickToBottomRef.current) {
            chatBox.scrollTop = chatBox.scrollHeight;
        }
    }, [messages]);

    console.log(sessionId, "sessionId")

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
                                                            {/* <button className="drop_action_icon_btn"><img src="/assets/images/primary-chat-icon.svg" alt="chat" /> Chat 1</button>
                                                            <button className="drop_action_icon_btn"><img src="/assets/images/primary-chat-icon.svg" alt="chat" /> Chat 2</button> */}
                                                            {chatHistoryLoading ? (
                                                                <p>Loading...</p>
                                                            ) : (chatHistoryResponse?.data ?? []).length > 0 ? (
                                                                (chatHistoryResponse?.data ?? []).map((chat: any) => (
                                                                    <button
                                                                        key={chat.id}
                                                                        className="drop_action_icon_btn"
                                                                        onClick={() => router.push(`/dashboard/tutor-ai/session/${chat.id}`)}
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

                        <div className="chat_flex_wrapper hstack align-items-start">
                            <div className="chat_page_wrapper">
                                <div className="ai_wrapper" style={{ maxWidth: 1190 }}>
                                    {messages?.length > 0 &&
                                        <div className="common-outer-card primary-lgt-bg position-relative w-100 mt-3">
                                            <div className="hstack justify-content-between gap-2">
                                                <div className="hstack flex-wrap gap-14">
                                                    <span className="white-outline-btn">Active Scenario</span>
                                                    <h2 className="mb-0 fs-6 heading-clr fw-semibold mb-0">{response?.data?.name}</h2>
                                                </div>
                                                <div className="hstack gap-14 flex-wrap">
                                                    {/* <button className="bg_primary_outline_btn fs-6">Edit</button> */}
                                                    {/* <button className="bg_primary_outline_btn fs-6">Restart</button> */}
                                                    {/* <button className="primary-btn fs-6">Exit Scenario</button> */}
                                                    <button
                                                        className="bg_primary_outline_btn fs-6"
                                                        onClick={handleRestartScenario}
                                                    >
                                                        Restart
                                                    </button>
                                                    <button
                                                        className="primary-btn fs-6"
                                                        onClick={handleExitScenario}
                                                    >
                                                        Exit Scenario
                                                    </button>
                                                </div>
                                            </div>
                                        </div>}
                                    {latestCharacter && (
                                        <div className="chat_profile_header">
                                            <div className="common-inner-card w-100 hstack gap-2 chat_profile_header">
                                                <span className="common_icon_box bg-white rounded-50">
                                                    <img
                                                        src={latestCharacter.avatar || "/assets/images/dashed-user-icon.png"}
                                                        alt={latestCharacter.name}
                                                    />
                                                </span>

                                                <div className="calc_div">
                                                    <h3 className="fs-6 heading-clr fw-semibold mb-0">
                                                        {latestCharacter.name}
                                                    </h3>

                                                    <div className="hstack gap-2">
                                                        <p className="fs-14 text-primary fw-medium mb-0">
                                                            {latestCharacter.role}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    {messages?.length > 0 &&
                                        // <div className="chat_box">
                                        //     {messages?.length > 0 && messages.map((msg, idx) => {
                                        //         { console.log(msg.timestamp, "timetat") }
                                        //         return (
                                        //             <div key={idx} ref={messagesEndRef} className={
                                        //                 msg.type === "sent" ? "sent_msg_box" : msg.type === "receive" ? "receive_msg_box" : "receive_msg_box loading"
                                        //             }>
                                        //                 <div className={msg.type === "sent" ? "sent_msg_type" : "receive_msg_type"}>
                                        //                     {msg.type === "loading" ? (
                                        //                         <PulseLoader size={6} color="#FF7427" />
                                        //                     ) : (
                                        //                         <>
                                        //                             {/* ✅ Show text if exists */}
                                        //                             {/* {msg.text && <p>{msg.text}</p>} */}
                                        //                             {msg.text && (
                                        //                                 <div className="markdown-body">
                                        //                                     <ReactMarkdown remarkPlugins={[remarkGfm]} >
                                        //                                         {msg.text}
                                        //                                     </ReactMarkdown>
                                        //                                 </div>
                                        //                             )}

                                        //                             {/* ✅ Show image if exists */}
                                        //                             {msg.image && (
                                        //                                 <img
                                        //                                     src={msg.image}
                                        //                                     alt="chat"
                                        //                                     style={{
                                        //                                         width: 150,
                                        //                                         borderRadius: 8,
                                        //                                         marginTop: 5
                                        //                                     }}
                                        //                                 />
                                        //                             )}
                                        //                         </>
                                        //                     )}
                                        //                 </div>
                                        //                 {msg.type !== "loading" && (
                                        //                     <span className="msg_time">

                                        //                         {new Date(msg.timestamp).toLocaleTimeString([], {
                                        //                             hour: "2-digit",
                                        //                             minute: "2-digit",
                                        //                         })}
                                        //                     </span>
                                        //                 )}
                                        //             </div>
                                        //         )
                                        //     })}
                                        // </div>

                                        <div className="chat_box" ref={chatBoxRef}>

                                            {messages?.length > 0 && messages.map((msg, idx) => {
                                                return (
                                                    <div
                                                        key={idx}
                                                        className={
                                                            msg.type === "sent"
                                                                ? "sent_msg_box"
                                                                : "receive_msg_box"
                                                        }
                                                    >
                                                        {/* ✅ SENT MESSAGE */}
                                                        {msg.type === "sent" && (
                                                            <div className="sent_msg_type">
                                                                {msg.text && <p>{msg.text}</p>}

                                                                {/* ✅ IMAGE */}
                                                                {msg.fileType === "image" && msg.image && (
                                                                    <img
                                                                        src={msg.image}
                                                                        alt="sent"
                                                                        style={{
                                                                            width: 150,
                                                                            borderRadius: 8,
                                                                            marginTop: 5
                                                                        }}
                                                                    />
                                                                )}

                                                                {/* ✅ PDF */}
                                                                {msg.fileType === "pdf" && msg.image && (
                                                                    <iframe
                                                                        src={msg.image}
                                                                        width="200"
                                                                        height="250"
                                                                        style={{
                                                                            width: 150,
                                                                            borderRadius: 8,
                                                                            marginTop: 5
                                                                        }}
                                                                    />
                                                                )}

                                                                {/* ✅ DOC */}
                                                                {msg.fileType === "doc" && msg.image && (
                                                                    <div>📄 Document Sent</div>
                                                                )}

                                                                {/* ✅ PPT */}
                                                                {msg.fileType === "ppt" && msg.image && (
                                                                    <div>📄 PPT Sent</div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* ✅ LOADING */}
                                                        {msg.type === "loading" && (
                                                            // <div className="receive_msg_type loading">
                                                            //     <PulseLoader size={6} color="#FF7427" />
                                                            // </div>
                                                            <>
                                                                {msg.text && (
                                                                    <p className="ai-loading-text">
                                                                        {msg.text}
                                                                        <span className="dots"></span>
                                                                    </p>
                                                                )}
                                                            </>
                                                        )}

                                                        {/* ✅ RECEIVE MESSAGE */}
                                                        {msg.type === "receive" && (
                                                            <>
                                                                {/* ✅ WITH CHARACTER */}
                                                                {msg.character ? (
                                                                    <div className="receive_msg_flex">
                                                                        <div className="receive_msg_avatar">
                                                                            <img
                                                                                src={msg.character.avatar || "/assets/images/dashed-user-icon.png"}
                                                                                alt={msg.character.name}
                                                                            />
                                                                        </div>

                                                                        <div className="receive_msg_content">
                                                                            <div className="receive_msg_type">
                                                                                {msg.text && (
                                                                                    <div className="markdown-body">
                                                                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                                                            {msg.text}
                                                                                        </ReactMarkdown>
                                                                                    </div>
                                                                                )}

                                                                                {msg.image && (
                                                                                    <img
                                                                                        src={msg.image}
                                                                                        alt="chat"
                                                                                        style={{
                                                                                            width: 150,
                                                                                            borderRadius: 8,
                                                                                            marginTop: 5
                                                                                        }}
                                                                                    />
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    /* ✅ WITHOUT CHARACTER */
                                                                    <div className="receive_msg_type">
                                                                        {msg.text && (
                                                                            <div className="markdown-body">
                                                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                                                    {msg.text}
                                                                                </ReactMarkdown>
                                                                            </div>
                                                                        )}

                                                                        {/* ✅ Show image if exists */}
                                                                        {msg.fileType === 'image' && msg.image && (
                                                                            <img
                                                                                src={msg.image}
                                                                                alt="chat"
                                                                                style={{
                                                                                    width: 150,
                                                                                    borderRadius: 8,
                                                                                    marginTop: 5
                                                                                }}
                                                                            />
                                                                        )}

                                                                        {msg.fileType === "pdf" && msg.image && (
                                                                            <iframe
                                                                                src={msg.image}
                                                                                width="200"
                                                                                height="250"
                                                                                style={{
                                                                                    width: 150,
                                                                                    borderRadius: 8,
                                                                                    marginTop: 5
                                                                                }}
                                                                            />
                                                                        )}

                                                                        {msg.fileType === "doc" && msg.image && (
                                                                            <div
                                                                                style={{
                                                                                    width: 180,
                                                                                    borderRadius: 10,
                                                                                    marginTop: 6,
                                                                                    padding: 10,
                                                                                    background: "#fff",
                                                                                    border: "1px solid #e5e5e5",
                                                                                    display: "flex",
                                                                                    alignItems: "center",
                                                                                    gap: 10
                                                                                }}
                                                                            >
                                                                                <div style={{ fontSize: 24 }}>📄</div>

                                                                                <div style={{ flex: 1 }}>
                                                                                    <div style={{ fontSize: 13, fontWeight: 500 }}>Document</div>
                                                                                    <div style={{ fontSize: 11, color: "#888" }}>DOC/DOCX file</div>
                                                                                </div>

                                                                                <button
                                                                                    onClick={() => {
                                                                                        const link = document.createElement("a");
                                                                                        link.href = msg.image!;
                                                                                        link.download = "document.docx";
                                                                                        link.click();
                                                                                    }}
                                                                                    style={{
                                                                                        border: "none",
                                                                                        background: "transparent",
                                                                                        cursor: "pointer"
                                                                                    }}
                                                                                >
                                                                                    ⬇️
                                                                                </button>
                                                                            </div>
                                                                        )}

                                                                        {msg.fileType === "ppt" && msg.image && (
                                                                            <div
                                                                                style={{
                                                                                    width: 180,
                                                                                    borderRadius: 10,
                                                                                    marginTop: 6,
                                                                                    padding: 10,
                                                                                    background: "#fff",
                                                                                    border: "1px solid #e5e5e5",
                                                                                    display: "flex",
                                                                                    alignItems: "center",
                                                                                    gap: 10
                                                                                }}
                                                                            >
                                                                                <div style={{ fontSize: 24 }}>📄</div>

                                                                                <div style={{ flex: 1 }}>
                                                                                    <div style={{ fontSize: 13, fontWeight: 500 }}>PowerPoint</div>
                                                                                    <div style={{ fontSize: 11, color: "#888" }}>PPT file</div>
                                                                                </div>

                                                                                {/* <button
                                                                                    onClick={() => {
                                                                                        const link = document.createElement("a");
                                                                                        link.href = msg.image!;
                                                                                        link.download = "document.docx";
                                                                                        link.click();
                                                                                    }}
                                                                                    style={{
                                                                                        border: "none",
                                                                                        background: "transparent",
                                                                                        cursor: "pointer"
                                                                                    }}
                                                                                >
                                                                                    ⬇️
                                                                                </button> */}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}

                                                        {/* ✅ TIME */}
                                                        {msg.type !== "loading" && (
                                                            <span className="msg_time">
                                                                {new Date(msg.timestamp).toLocaleTimeString([], {
                                                                    hour: "2-digit",
                                                                    minute: "2-digit",
                                                                })}
                                                            </span>
                                                        )}
                                                    </div>
                                                );
                                            })}

                                            {/* <div ref={messagesEndRef} /> */}
                                        </div>
                                    }
                                    {
                                        messages?.length === 0 &&

                                        <div className="ai_top_blk">
                                            <div className="ai_bot">
                                                <img src="/assets/images/cute-tiger.gif" alt="AI" />
                                            </div>
                                            <h2 className="ai_welcome_quote heading-clr fw-semibold text-center mb-0">Hello, I'm  AI Assistant</h2>

                                            <div className="ai_welcome_action_blk mt-4">

                                                <p>Loading Session....</p>

                                            </div>
                                        </div>
                                    }
                                    <div className="ai_chat_action_blk">
                                        <div className="ai_chat_fields">
                                            <div className="chat_img_input_fields">
                                                <div className="chat_multi_img_preview">
                                                    {sessionImage && (
                                                        <div className="chat_preview_image position-relative">
                                                            {/* <img
                                                                                src={sessionPreview}
                                                                                alt="preview"
                                                                                style={{
                                                                                  width: 50,
                                                                                  height: 50,
                                                                                  objectFit: "cover",
                                                                                  borderRadius: 8,
                                                                                }}
                                                                              /> */}
                                                            {/* IMAGE PREVIEW */}
                                                            {sessionImage.type.startsWith("image/") && sessionPreview && (
                                                                <img
                                                                    src={sessionPreview}
                                                                    alt="preview"
                                                                    style={{
                                                                        width: 50,
                                                                        height: 50,
                                                                        objectFit: "cover",
                                                                        borderRadius: 8,
                                                                    }}
                                                                />
                                                            )}

                                                            {/* FILE PREVIEW */}
                                                            {!sessionImage.type.startsWith("image/") && (
                                                                <div className="file-preview">
                                                                    {getFileIcon(sessionImage)} {sessionImage.name}
                                                                </div>
                                                            )}

                                                            <button className="delete_btn"
                                                                onClick={() => {
                                                                    setSessionImage(null);
                                                                    setSessionPreview(null);

                                                                    if (fileInputRef.current) {
                                                                        fileInputRef.current.value = "";
                                                                    }
                                                                }}
                                                                style={{
                                                                    position: "absolute",
                                                                    top: -5,
                                                                    right: -5,
                                                                    background: "var(--primary-lgt-clr)",
                                                                    borderRadius: "50%",
                                                                    border: "none",
                                                                    cursor: "pointer",
                                                                    color: "red",
                                                                }}
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="ai_chat_input">
                                                    {/* <input
                          type="text"
                          name="aiChat"
                          placeholder={isListening ? "Listening..." : "Ask your AI tutor anything..."}
                          value={isListening ? "Listening..." : messageInput}
                          readOnly={isListening} onChange={(e) => { setMessageInput(e.target.value) }} onKeyDown={(e) => e.key === "Enter" && handleSend()}
                          className={isListening && !messageInput ? "listening-input" : ""}
                        /> */}
                                                    <textarea
                                                        name="aiChat"
                                                        placeholder={isListening ? "Listening..." : "Ask your AI tutor anything..."}
                                                        readOnly={isListening} onChange={(e) => { setMessageInput(e.target.value) }} onKeyDown={(e) => {
                                                            if (e.key === "Enter" && !e.shiftKey) {
                                                                e.preventDefault(); // stop newline
                                                                handleSend();
                                                            }
                                                        }}
                                                        className={isListening && !messageInput ? "listening-input" : ""}
                                                        onInput={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                                                            e.target.style.height = "auto";
                                                            e.target.style.height = e.target.scrollHeight + "px";
                                                        }}
                                                        value={isListening ? "Listening..." : messageInput}
                                                    ></textarea>
                                                </div>

                                            </div>
                                            <div className="chat_audio_send_blk">
                                                {isListening && (
                                                    <div className="waveform">
                                                        <span></span>
                                                        <span></span>
                                                        <span></span>
                                                        <span></span>
                                                    </div>
                                                )}
                                                <button className="ai_chat_send_btn" onClick={handleSend}>
                                                    <svg width={28} height={22} viewBox="0 0 28 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M6.61816 4.47192C5.40917 1.75275 8.27438 -0.983604 10.9375 0.346924L25.9121 7.82935C28.2512 8.99822 28.251 12.3341 25.9121 13.5032L10.9375 20.9866C8.27432 22.317 5.40888 19.5798 6.61816 16.8606L8.7998 11.9543C8.84183 11.8598 8.8788 11.7635 8.91113 11.6663H14.333C14.8853 11.6663 15.333 11.2185 15.333 10.6663C15.3328 10.1141 14.8852 9.66626 14.333 9.66626H8.91113C8.87879 9.56904 8.84183 9.47267 8.7998 9.37817L6.61816 4.47192ZM3.66602 12.3333C4.21829 12.3333 4.666 12.781 4.66602 13.3333C4.66602 13.8855 4.2183 14.3333 3.66602 14.3333H1C0.447715 14.3333 0 13.8855 0 13.3333C1.44517e-05 12.781 0.447724 12.3333 1 12.3333H3.66602ZM3.66602 7.00024C4.2183 7.00024 4.66602 7.44796 4.66602 8.00024C4.66585 8.55239 4.2182 9.00024 3.66602 9.00024H1C0.447816 9.00024 0.00016261 8.55239 0 8.00024C0 7.44796 0.447715 7.00024 1 7.00024H3.66602Z" fill="#FF7427" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                        <div className="ai_chat_footer_action_blk hstack justify-content-start gap-2 mt-10">
                                            <div className="attach_file_blk">
                                                <input type="file" id="attachFileToAI" ref={fileInputRef} accept="image/*,.pdf,.doc,.docx" className="d-none" onChange={handleSessionFileInput} />
                                                <label htmlFor="attachFileToAI" className="dots_element_btn" style={{ width: 46, height: 46 }}>
                                                    <i className="hgi hgi-stroke hgi-attachment fs-4" />
                                                </label>
                                            </div>
                                            <button
                                                className={`white-outline-btn dots_element_btn ${isListening ? "listening" : ""}`}
                                                onClick={handleMicClick}
                                            >
                                                <i className="hgi hgi-stroke hgi-mic-01 heading-clr fs-4" />
                                            </button>
                                            <button
                                                className={`white-outline-btn dots_element_btn ${webSearch ? "active-web-search" : ""}`}
                                                onClick={() => setWebSearch(prev => !prev)}
                                            >
                                                <i className="hgi hgi-stroke hgi-internet heading-clr fs-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="character_list_wrapper common-outer-card p-0 mb-0">


                                <>

                                    <div className="common_heading_flex mb-0 p-20 border-0 border-bottom">
                                        <div className="w-100">
                                            <h2 className="fs-5 heading-clr fw-semibold mb-0">Characters</h2>
                                        </div>
                                    </div>

                                    <div>
                                        {loading ? (
                                            <p className="d-flex justify-content-center">Loading Characters And Tools...</p>
                                        ) :
                                            error ? <p className="text-danger d-flex justify-content-center">Something went wrong...</p> :
                                                (
                                                    <div className="scenario_setup_content p-20">
                                                        <div className="character_card_wrapper">
                                                            <h3>Characters</h3>
                                                            {/* <div className="vstack gap-14 my-12">
                                                                <div className="common-inner-card primary-lgt-bg w-100 hstack align-items-start gap-2 p-3">
                                                                    <span className="common_icon_box bg-white rounded-50">
                                                                        <img src="assets/images/doctor-img-1.png" alt="Doctor" />
                                                                    </span>
                                                                    <div className="calc_div">
                                                                        <h3 className="fs-6 heading-clr fw-semibold mb-0">Elena Rodriguez</h3>
                                                                        <p className="fs-14 text-clr fw-medium mb-0">Surgical Floor</p>
                                                                        <p className="fs-14 text-primary fw-medium mb-0">Nurse</p>
                                                                    </div>
                                                                </div>
                                                                <div className="common-inner-card primary-lgt-bg w-100 hstack align-items-start gap-2 p-3">
                                                                    <span className="common_icon_box bg-white rounded-50">
                                                                        <img src="assets/images/doctor-img-2.png" alt="Doctor" />
                                                                    </span>
                                                                    <div className="calc_div">
                                                                        <h3 className="fs-6 heading-clr fw-semibold mb-0">Dr. Marcus Thorne</h3>
                                                                        <p className="fs-14 text-clr fw-medium mb-0">Senior Medical</p>
                                                                        <p className="fs-14 text-primary fw-medium mb-0">Resident</p>
                                                                    </div>
                                                                </div>
                                                            </div> */}
                                                            <div className="vstack gap-14 my-12">
                                                                {(response?.data?.characters ?? []).map((char: any) => (
                                                                    <div
                                                                        key={char.id}
                                                                        className="common-inner-card primary-lgt-bg w-100 hstack align-items-start gap-2 p-3"
                                                                    >
                                                                        <span className="common_icon_box bg-white rounded-50">
                                                                            <img
                                                                                src={char.avatar || "/assets/images/dashed-user-icon.png"}
                                                                                alt={char.name}
                                                                            />
                                                                        </span>

                                                                        <div className="calc_div">
                                                                            <h3 className="fs-6 heading-clr fw-semibold mb-0">
                                                                                {char.name}
                                                                            </h3>

                                                                            {/* <p className="fs-14 text-clr fw-medium mb-0">
                                                                                {char.description}
                                                                                </p> */}

                                                                            <p className="fs-14 text-primary fw-medium mb-0">
                                                                                {char.role}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div className="tools_card_wrapper mt-20">
                                                            <h3>Available Tools</h3>
                                                            {/* <div className="vstack gap-14 my-12">
                                                                <div className="common-inner-card primary-lgt-bg w-100 hstack gap-2 p-3">
                                                                    <span className="common_icon_box bg-white rounded-50">
                                                                        <i className="hgi hgi-stroke hgi-heart-add text-primary fs-4" />
                                                                    </span>
                                                                    <div className="calc_div">
                                                                        <h3 className="fs-6 heading-clr fw-semibold mb-0">Multiparameter Patient Monitor</h3>
                                                                        <p className="fs-14 text-clr fw-medium mb-0">Monitor</p>
                                                                    </div>
                                                                </div>
                                                                <div className="common-inner-card primary-lgt-bg w-100 hstack gap-2 p-3">
                                                                    <span className="common_icon_box bg-white rounded-50">
                                                                        <i className="hgi hgi-stroke hgi-labs text-primary fs-4" />
                                                                    </span>
                                                                    <div className="calc_div">
                                                                        <h3 className="fs-6 heading-clr fw-semibold mb-0">Arterial Blood Gas (ABG) Anal...</h3>
                                                                        <p className="fs-14 text-clr fw-medium mb-0">Lab analyzer</p>
                                                                    </div>
                                                                </div>
                                                            </div> */}
                                                            <div className="vstack gap-14 my-12">
                                                                {(response?.data?.tools ?? []).map((tool: any) => (
                                                                    <div
                                                                        key={tool.id}
                                                                        className="common-inner-card primary-lgt-bg w-100 hstack gap-2 p-3"
                                                                    >
                                                                        <span className="common_icon_box bg-white rounded-50">
                                                                            <i className="hgi hgi-stroke hgi-labs text-primary fs-4" />
                                                                        </span>

                                                                        <div className="calc_div">
                                                                            <h3 className="fs-6 heading-clr fw-semibold mb-0">
                                                                                {tool.name}
                                                                            </h3>

                                                                            <p className="fs-14 text-clr fw-medium mb-0">
                                                                                {tool.tool_type}
                                                                            </p>

                                                                            {/* <p className="fs-14 text-clr fw-medium mb-0">
                                                                            {tool.description}
                                                                            </p> */}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                        }
                                    </div>

                                </>

                            </div>

                        </div>
                    </div>
                </div>
            </div>


        </section>

    );
}
