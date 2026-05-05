"use client"

import { formatTime } from "@/src/lib/constants";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { PulseLoader } from "react-spinners";
import remarkGfm from "remark-gfm";
interface Props {
    messages: any[]
    sendMessage: (payload: {
        query: string;
        image_base64: string | null;
        session_id: string | null;
    }) => void,
    sessionId: string | null,
    type?: string | null,
    onClose?: () => void;
}

export default function AiChatWrapper({ messages, sendMessage, sessionId, type, onClose }: Props) {
    console.log(messages, sendMessage, sessionId, type, "<<<<<<<<<<<<<<")

    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [input, setInput] = useState("");

    const chatContainerRef = useRef<HTMLDivElement | null>(null);

    const messageMap: Record<string, string[]> = {
        flashcards: [
            "Make me a visualization to help understand this card",
            "Explain the concept in more detail",
            "How is this related to other topics?"
        ],
        notes: [
            "Explain the difficult part of this",
            "Memory techniques for this content"
        ],
        tests: [
            "Make me a visualization to help understand this card",
            "Give me background information",
            "Give me a hint"
        ],
        calendar: [
            "Create a new event for tomorrow",
            "Show me my upcoming events",
            "Schedule a study session"
        ]
    };

    const customMessagesToShow = (type?: string | null) => {
        if (!type) return [];
        return messageMap[type] || [];
    };

    // const handleSend = (customMessage?: string) => {
    //     const messageToSend = customMessage || input;

    //     if (!messageToSend.trim()) return;

    //     sendMessage(messageToSend);
    //     setInput("");
    // };

    const handleSend = async (customMessage?: string) => {
        const messageToSend = customMessage || input;

        if (!messageToSend.trim() && !image) return;

        let imageBase64: string | null = null;

        if (image) {
            imageBase64 = await fileToBase64(image);
        }

        const payload = {
            query: messageToSend,
            image_base64: imageBase64,
            session_id: sessionId ?? null
        };


        console.log(payload, "payload of chat")

        sendMessage(payload);

        setInput("");
        setImage(null);
        setPreview(null);
    };

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);

            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    };

    const handleImageChange = (file: File) => {
        if (!file.type.startsWith("image/")) {
            alert("Only images allowed");
            return;
        }

        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        handleImageChange(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();

        const file = e.dataTransfer.files?.[0];
        if (!file) return;

        handleImageChange(file);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const removeImage = () => {
        setImage(null);
        setPreview(null);
    };

    useEffect(() => {
        const handlePaste = (e: ClipboardEvent) => {
            const items = e.clipboardData?.items;
            if (!items) return;

            for (let item of items) {
                if (item.type.startsWith("image")) {
                    const file = item.getAsFile();
                    if (file) handleImageChange(file);
                }
            }
        };

        window.addEventListener("paste", handlePaste);

        return () => window.removeEventListener("paste", handlePaste);
    }, []);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop =
                chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    console.log(messages, "meessagee")
    return (
        <div className="ai_wrapper">
            {
                type === 'calendar' &&
                <button className="close_ai_bot" onClick={onClose}><i className="hgi hgi-stroke hgi-cancel-01 text-clr" /></button>
            }
            {messages?.length === 0 &&
                <div className="ai_top_blk">
                    <div className="common_heading_flex mb-0">
                        <div className="w-100">
                            <h2 className="fs-5 heading-clr fw-semibold mb-0">Chat</h2>
                        </div>
                    </div>
                    <div className="ai_bot">
                        <img src="/assets/images/cute-tiger.gif" alt="AI" />
                    </div>
                    <h2 className="ai_welcome_quote heading-clr fw-semibold text-center mb-0">Hello, I’m  AI Assistant</h2>
                    {/* <div className="ai_welcome_action_blk mt-4">
                        <button className="common_lgt_primary_card material_card mw-100" onClick={() => handleSend("Create a new event for tomorrow")}>
                            <span className="common_icon_box w-auto h-auto">
                                <i className="hgi hgi-stroke hgi-magic-wand-01 text-primary fs-4" />
                            </span>
                            <div>
                                <p className="fs-14 text-clr fw-medium mb-0">Create a new event for tomorrow</p>
                            </div>
                        </button>
                        <button className="common_lgt_primary_card material_card mw-100" onClick={() => handleSend("Show me my upcoming events")}>
                            <span className="common_icon_box w-auto h-auto">
                                <i className="hgi hgi-stroke hgi-task-01 text-primary fs-4" />
                            </span>
                            <div>
                                <p className="fs-14 text-clr fw-medium mb-0">Show me my upcoming events</p>
                            </div>
                        </button>
                        <button className="common_lgt_primary_card material_card mw-100" onClick={() => handleSend("Schedule a study session")}>
                            <span className="common_icon_box w-auto h-auto">
                                <i className="hgi hgi-stroke hgi-brain-03 text-primary fs-4" />
                            </span>
                            <div>
                                <p className="fs-14 text-clr fw-medium mb-0">Schedule a study session</p>
                            </div>
                        </button>
                    </div> */}
                    <div className="ai_welcome_action_blk mt-4">
                        {customMessagesToShow(type)?.map((msg: any, index: number) => (
                            <button
                                key={index}
                                className="common_lgt_primary_card material_card mw-100"
                                onClick={() => handleSend(msg)}
                            >
                                <span className="common_icon_box w-auto h-auto">
                                    <i className="hgi hgi-stroke hgi-magic-wand-01 text-primary fs-4" />
                                </span>

                                <div>
                                    <p className="fs-14 text-clr fw-medium mb-0">
                                        {msg}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                    {/* <div className="hstack justify-content-center gap-2 mt-3">
                        <button className="for_btn_icon primary-btn">View More</button>
                    </div>
                    <div className="hstack justify-content-center gap-2 mt-3">
                        <button className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-magic-wand-01 text-primary fs-4" /> Personalities &amp; Skillsets</button>
                    </div> */}
                </div>}

            <div className="ai_chat_history mt-3" style={{ maxHeight: "300px", overflowY: "auto" }} ref={chatContainerRef}>
                {
                    <>
                        {messages.map((msg, idx) => (
                            <div key={idx} className={
                                msg.type === "sent" ? "sent_msg_box" : msg.type === "receive" ? "receive_msg_box" : "receive_msg_box loading"
                            }>
                                <div className={msg.type === "sent" ? "sent_msg_type" : "receive_msg_type"}>
                                    {msg.type === "loading" ? (
                                        <PulseLoader size={6} color="#FF7427" />
                                    ) : (
                                        <>
                                            {
                                                type === "calendar" ? msg.text && (
                                                    <div className="markdown-body">
                                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                            {msg.text}
                                                        </ReactMarkdown>
                                                    </div>
                                                ) : msg.text && <p className="mb-2">{msg.text}</p>

                                            }
                                            {/* {msg.text && <p className="mb-2">{msg.text}</p>} */}
                                            {msg.image && <img src={msg.image} alt="chat image" className="chat_image_preview" />}
                                        </>
                                    )}
                                </div>
                                {msg.type !== "loading" && (
                                    <span className="msg_time">
                                        {formatTime(msg.timestamp)}
                                    </span>
                                )}
                            </div>
                        ))}
                    </>
                }

            </div>
            {preview && (
                <div className="attached_preview">
                    <img src={preview} alt="preview" />

                    <button onClick={removeImage}>
                        ✕
                    </button>
                </div>
            )}
            <div className="ai_chat_action_blk">
                <div className="ai_chat_fields align-items-baseline" onDrop={handleDrop}
                    onDragOver={handleDragOver}>
                    {
                        (type !== 'tests' && type !== 'calendar') &&
                        <div className="attach_file_blk" >

                            {/* <input type="file" name="" id="attachFileToAI" className="d-none" /> */}
                            <input
                                type="file"
                                id="attachFileToAI"
                                className="d-none"
                                accept="image/*"
                                onChange={onFileInput}
                            />
                            <label htmlFor="attachFileToAI">
                                <i className="hgi hgi-stroke hgi-attachment fs-4" />
                            </label>
                        </div>
                    }

                    <div className="ai_chat_input">
                        {/* <input type="text" name="aiChat" id="" placeholder="Ask your AI tutor anything..." value={input}
                            onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} /> */}
                        <textarea name="aiChat" id="" placeholder="Ask your AI tutor anything..." value={input}
                            onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault(); // stop newline
                                    handleSend();
                                }
                            }} onInput={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                                e.target.style.height = "auto";
                                e.target.style.height = e.target.scrollHeight + "px";
                            }}></textarea>
                    </div>
                    <button className="ai_chat_send_btn" onClick={() => handleSend()}>
                        <svg width={28} height={22} viewBox="0 0 28 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6.61816 4.47192C5.40917 1.75275 8.27438 -0.983604 10.9375 0.346924L25.9121 7.82935C28.2512 8.99822 28.251 12.3341 25.9121 13.5032L10.9375 20.9866C8.27432 22.317 5.40888 19.5798 6.61816 16.8606L8.7998 11.9543C8.84183 11.8598 8.8788 11.7635 8.91113 11.6663H14.333C14.8853 11.6663 15.333 11.2185 15.333 10.6663C15.3328 10.1141 14.8852 9.66626 14.333 9.66626H8.91113C8.87879 9.56904 8.84183 9.47267 8.7998 9.37817L6.61816 4.47192ZM3.66602 12.3333C4.21829 12.3333 4.666 12.781 4.66602 13.3333C4.66602 13.8855 4.2183 14.3333 3.66602 14.3333H1C0.447715 14.3333 0 13.8855 0 13.3333C1.44517e-05 12.781 0.447724 12.3333 1 12.3333H3.66602ZM3.66602 7.00024C4.2183 7.00024 4.66602 7.44796 4.66602 8.00024C4.66585 8.55239 4.2182 9.00024 3.66602 9.00024H1C0.447816 9.00024 0.00016261 8.55239 0 8.00024C0 7.44796 0.447715 7.00024 1 7.00024H3.66602Z" fill="#FF7427" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    )
}