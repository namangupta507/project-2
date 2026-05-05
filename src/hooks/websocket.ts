"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { parseCustomDate } from "../lib/constants";
const webSocketUrl = process.env.NEXT_PUBLIC_ENVIROMENT === 'dev' ? process.env.NEXT_PUBLIC_WEBSOCKET_DEV_URL : process.env.NEXT_PUBLIC_WEBSOCKET_PROD_URL

type SendPayload = {
    query?: string;
    image_base64?: string | null;
    session_id?: string | null;

    web_search?: boolean;
    template_id?: string | number | null;
};


const normalizeTimestamp = (timestamp: string | undefined | null) => {
    if (!timestamp) return new Date().toISOString();

    // ✅ Case 1: Already ISO (contains 'T')
    if (timestamp.includes("T")) {
        const isoDate = new Date(timestamp);
        return isNaN(isoDate.getTime())
            ? new Date().toISOString()
            : isoDate.toISOString();
    }

    // ✅ Case 2: "25/02/2026, 13:16:42"
    if (timestamp.includes("/")) {
        const [datePart, timePart] = timestamp.split(", ");
        if (!datePart || !timePart) return new Date().toISOString();

        const [day, month, year] = datePart.split("/");

        const isoString = `${year}-${month}-${day}T${timePart}`;
        const parsed = new Date(isoString);

        return isNaN(parsed.getTime())
            ? new Date().toISOString()
            : parsed.toISOString();
    }

    // fallback
    return new Date().toISOString();
};

export const useChatWebSocket = (patientId?: string, repeatSession?: boolean) => {
    const wsRef = useRef<WebSocket | null>(null);
    const [connected, setConnected] = useState(false)
    const [sessionId, setSessionId] = useState<string | null>(null);

    console.log(sessionId, "sessionid")
    type ChatMessage = {
        text?: string; // optional because image might not have text
        image?: string | null; // base64 or URL
        type: "sent" | "receive" | "loading";
        timestamp: string;
    }

    const [messages, setMessages] = useState<ChatMessage[]>([]);

    const connect = useCallback(() => {
        if (!patientId) return; // wait until id exists

        const token = localStorage.getItem("authToken");
        if (!token) return;

        let wsUrl = `${webSocketUrl}/patient-chat/${patientId}/?token=${token}`;

        if (repeatSession && sessionId) {
            wsUrl += `&session_id=${sessionId}`;
        }

        const ws = new WebSocket(wsUrl);
        console.log(ws, "ws")
        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Chat WebSocket connected");
            setConnected(true);



            // 👇 ADD loading placeholder immediately
            // setMessages([
            //     {
            //         text: "",
            //         type: "loading",
            //         timestamp: new Date().toISOString(),
            //     },
            // ]);
            setMessages(prev => [
                ...prev,
                {
                    text: "",
                    type: "loading",
                    timestamp: new Date().toISOString(),
                },
            ]);
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.session_id) setSessionId(data.session_id);

            const createMessage = (answer: string, image?: string | null, timestamp?: string): ChatMessage => ({
                text: answer,
                image: image ?? null,
                type: "receive",
                timestamp: timestamp ?? new Date().toISOString()
            });

            if (data.type === "welcome_message" || data.answer) {
                setMessages(prev => {
                    const updated = [...prev];
                    // const loadingIndex = updated.findIndex(m => m.type === "loading");
                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const message = createMessage(data.answer, data.image_base64 ?? null, data.timestamp);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = message;
                    } else {
                        updated.push(message);
                    }
                    return updated;
                });
                return;
            }

            // if (data.type === "history" && Array.isArray(data.messages)) {
            //     setMessages(
            //         data.messages.map((msg: { role: "user" | "assistant"; message: string; image_base64?: string; created_at: string }) => ({
            //             text: msg.message,
            //             image: msg.image_base64 ?? null,
            //             type: msg.role === "user" ? "sent" : "receive",
            //             timestamp: normalizeTimestamp(msg.created_at)
            //         }))
            //     );
            //     return;
            // }

            if (data.type === "history" && Array.isArray(data.messages)) {
                const historyMessages = data.messages.map(
                    (msg: { role: "user" | "assistant"; message: string; image_base64?: string; created_at: string }) => ({
                        text: msg.message,
                        image: msg.image_base64 ?? null,
                        type: msg.role === "user" ? "sent" : "receive",
                        timestamp: normalizeTimestamp(msg.created_at)
                    })
                );

                // Replace entire message list (no loaders)
                setMessages(historyMessages);
                return;
            }
        };

        ws.onerror = (err) => console.log("WebSocket error", err);
        ws.onclose = () => {
            console.log("Chat WebSocket disconnected");
            setConnected(false)
        };

        return () => {
            ws.close();
            wsRef.current = null;
            setConnected(false)
        };
    }, [patientId, sessionId, repeatSession]); // reconnect when patientId changes

    // const sendMessage = (message: string) => {
    //     if (wsRef.current?.readyState === WebSocket.OPEN) {
    //         // Add user message
    //         const now = new Date().toISOString();
    //         setMessages(prev => [...prev, { text: message, type: "sent", timestamp: now }]);

    //         // Add loading placeholder for AI
    //         setMessages(prev => [...prev, { text: "", type: "loading", timestamp: now }]);

    //         // Send to backend
    //         wsRef.current.send(JSON.stringify({ query: message }));
    //     }
    // };

    const sendMessage = (payload: SendPayload) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const now = new Date().toISOString();

            // Add user message with image
            // setMessages(prev => [
            //     ...prev,
            //     { text: payload.query, image: payload.image_base64 ?? null, type: "sent", timestamp: now },
            //     { text: "", type: "loading", timestamp: now } // AI placeholder
            // ]);

            // 1️⃣ Add user message
            setMessages(prev => [
                ...prev,
                { text: payload.query, image: payload.image_base64 ?? null, type: "sent", timestamp: now }
            ]);

            // 2️⃣ Add loader separately
            setMessages(prev => [
                ...prev,
                { text: "", type: "loading", timestamp: new Date().toISOString() }
            ]);


            wsRef.current.send(JSON.stringify({
                query: payload.query,
                image_base64: payload.image_base64 ?? null,
                session_id: payload.session_id ?? null
            }));
        }
    };
    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setConnected(false)
            console.log("Chat WebSocket manually disconnected");
        }
    }, []);

    const resetMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId, setSessionId };
};


export const useMaterialDetailChatWebSocket = (materialId?: string) => {
    const wsRef = useRef<WebSocket | null>(null);
    const [connected, setConnected] = useState(false)

    type ChatMessage = {
        text?: string; // optional because image might not have text
        image?: string | null; // base64 or URL
        type: "sent" | "receive" | "loading";
        timestamp: string;
    }

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const connect = useCallback(() => {

        const token = localStorage.getItem("authToken");
        if (!token) return;

        const ws = new WebSocket(
            `${webSocketUrl}/material-chat/${materialId}/?token=${token}`
        );

        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Chat WebSocket connected");
            setConnected(true);

        };


        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.session_id) setSessionId(data.session_id);

            const createMessage = (answer: string, image?: string | null, timestamp?: string): ChatMessage => ({
                text: answer,
                image: image ?? null,
                type: "receive",
                timestamp: timestamp ?? new Date().toISOString()
            });

            if (data.type === "welcome_message" || data.answer) {
                setMessages(prev => {
                    const updated = [...prev];
                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const message = createMessage(data.answer, data.image_base64 ?? null, data.timestamp);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = message;
                    } else {
                        updated.push(message);
                    }
                    return updated;
                });
                return;
            }

            if (data.type === "history" && Array.isArray(data.messages)) {
                const historyMessages = data.messages.map(
                    (msg: { role: "user" | "assistant"; message: string; image_base64?: string; created_at: string }) => ({
                        text: msg.message,
                        image: msg.image_base64 ?? null,
                        type: msg.role === "user" ? "sent" : "receive",
                        timestamp: normalizeTimestamp(msg.created_at)
                    })
                );

                // Replace entire message list (no loaders)
                setMessages(historyMessages);
                return;
            }
        };


        ws.onerror = (err) => console.log("WebSocket error", err);
        ws.onclose = () => {
            console.log("Chat WebSocket disconnected");
            setConnected(false)

        };

        return () => {
            ws.close();
            wsRef.current = null;
            setConnected(false)
        };
    }, []); // reconnect when patientId changes


    const sendMessage = (payload: SendPayload) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const now = new Date().toISOString();

            // Add user message with image
            setMessages(prev => [
                ...prev,
                { text: payload.query, image: payload.image_base64 ?? null, type: "sent", timestamp: now },
                { text: "", type: "loading", timestamp: now } // AI placeholder
            ]);

            wsRef.current.send(JSON.stringify({
                query: payload.query,
                image_base64: payload.image_base64 ?? null,
                session_id: payload.session_id ?? null
            }));
        }
    };
    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setConnected(false)
            console.log("Chat WebSocket manually disconnected");
        }
    }, []);

    const resetMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId };
};

export const useChatBotWebSocket = (materialId?: string) => {
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeout = useRef<any>(null);
    const [connected, setConnected] = useState(false)

    type ChatMessage = {
        text?: string; // optional because image might not have text
        image?: string | null; // base64 or URL
        type: "sent" | "receive" | "loading";
        timestamp: string;
        character?: any;
        fileType?: "image" | "pdf" | "doc" | "ppt" | undefined;
    }

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [sessionId, setSessionId] = useState<string | null>(null);

    // const [character, setCharacter] = useState<any>(null);
    const connect = useCallback((session?: string) => {
        console.log(sessionId, "session of chat")
        const token = localStorage.getItem("authToken");
        if (!token) return;

        const ws = new WebSocket(
            `${webSocketUrl}/chat/?token=${token}&session_id=${session}`,
        );


        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Chat WebSocket connected");
            setConnected(true);

            // clear retry
            if (reconnectTimeout.current) {
                clearTimeout(reconnectTimeout.current);
            }


        };


        ws.onmessage = (event) => {
            console.log(event, "event")
            const data = JSON.parse(event.data);

            console.log(data, "data")
            if (data.session_id) setSessionId(data.session_id);

            const createMessage = (answer: string, image?: string | null, timestamp?: string, character?: any): ChatMessage => ({
                text: answer,
                image: image ?? null,
                type: "receive",
                timestamp: timestamp ?? new Date().toISOString(),
                character: character ?? null
            });

            if (data.type === "welcome_message") {

                // ✅ store character if present
                setMessages(prev => {
                    const updated = [...prev];
                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const message = createMessage(data.answer, data.image_base64 ?? null, data.timestamp, data.character);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = message;
                    } else {
                        updated.push(message);
                    }
                    return updated;
                });
                return;
            }

            // ✅ STREAM START
            // if (data.type === "stream_start") {
            //     setMessages(prev => {
            //         const updated = [...prev];

            //         const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");

            //         if (loadingIndex !== -1) {
            //             updated[loadingIndex] = {
            //                 text: "",
            //                 type: "receive",
            //                 timestamp: data.timestamp
            //             };
            //         } else {
            //             updated.push({
            //                 text: "",
            //                 type: "receive",
            //                 timestamp: data.timestamp
            //             });
            //         }

            //         return updated;
            //     });

            //     return;
            // }
            if (data.type === "stream_start") {
                // ✅ Do nothing — keep loader visible
                console.log("started")
                return;
            }

            // ✅ STREAM CHUNK
            if (data.type === "stream_chunk") {
                setMessages(prev => {
                    const updated = [...prev];

                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");

                    // ✅ First chunk → replace loader
                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = {
                            text: data.delta,
                            type: "receive",
                            timestamp: new Date().toISOString(),
                            character: data.character || null
                        };
                    } else {
                        // ✅ Next chunks → append
                        const lastIndex = updated.length - 1;
                        if (lastIndex >= 0) {
                            updated[lastIndex].text =
                                (updated[lastIndex].text || "") + data.delta;
                        }
                    }

                    return updated;
                });

                return;
            }

            // ✅ STREAM END
            // if (data.type === "stream_end") {
            //     setMessages(prev => {
            //         const updated = [...prev];
            //         const lastIndex = updated.length - 1;

            //         if (lastIndex >= 0) {
            //             updated[lastIndex] = {
            //                 ...updated[lastIndex],
            //                 // ✅ only fallback if text is empty
            //                 text: updated[lastIndex].text || data.answer,
            //                 timestamp: data.timestamp,
            //                 character: updated[lastIndex].character || data.character
            //             };
            //         }

            //         return updated;
            //     });

            //     return;
            // }

            if (data.type === "stream_end") {
                setMessages(prev => {
                    const updated = [...prev];

                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const lastIndex = updated.length - 1;

                    // 🔥 HANDLE ERROR CASE
                    if (data.error) {
                        const errorMessage =
                            data.error === "Streaming failed"
                                ? "⚠️ Something went wrong. Please try again."
                                : `⚠️ ${data.error}`;

                        if (loadingIndex !== -1) {
                            // replace loader
                            updated[loadingIndex] = {
                                text: errorMessage,
                                type: "receive",
                                timestamp: data.timestamp,
                            };
                        } else if (lastIndex >= 0) {
                            // replace last message
                            updated[lastIndex] = {
                                ...updated[lastIndex],
                                text: errorMessage,
                                timestamp: data.timestamp,
                            };
                        }

                        return updated;
                    }

                    // ✅ SUCCESS CASE
                    if (lastIndex >= 0) {
                        updated[lastIndex] = {
                            ...updated[lastIndex],
                            text: updated[lastIndex].text || data.answer,
                            timestamp: data.timestamp,
                            character:
                                updated[lastIndex].character || data.character,
                        };
                    }

                    return updated;
                });

                return;
            }

            if (data.type === "history" && Array.isArray(data.messages)) {
                const historyMessages = data.messages.map(
                    (msg: {
                        role: "user" | "assistant"; message: string; image_base64?: string; created_at: string, character?: any
                    }) => ({
                        text: msg.message,
                        image: msg.image_base64 ?? null,
                        type: msg.role === "user" ? "sent" : "receive",
                        timestamp: normalizeTimestamp(msg.created_at),
                        character: msg.role === "assistant" ? msg.character || null : null
                    })
                );

                // Replace entire message list (no loaders)
                setMessages(historyMessages);
                return;
            }
        };


        ws.onerror = (err: any) => {
            console.log("WebSocket error", err);

            const now = new Date().toISOString();

            setMessages(prev =>
                prev.map(msg =>
                    msg.type === "loading"
                        ? {
                            ...msg,
                            type: "receive",
                            text: "⚠️ File too large. Please upload a smaller file (Max limit exceeded).",
                            timestamp: now
                        }
                        : msg
                )
            );
            ws.close();
        };
        ws.onclose = () => {
            console.log("Chat WebSocket disconnected");
            setConnected(false)
            const now = new Date().toISOString();

            // 🔁 AUTO RECONNECT AFTER 2 SEC
            reconnectTimeout.current = setTimeout(() => {
                console.log("🔁 Reconnecting...");
                connect(sessionId || session);
            }, 2000);

            setMessages(prev =>
                prev.map(msg =>
                    msg.type === "loading"
                        ? {
                            ...msg,
                            type: "receive",
                            text: "⚠️ Upload failed. File may be too large.",
                            timestamp: now
                        }
                        : msg
                )
            );
        };

        return () => {
            ws.close();
            wsRef.current = null;
            setConnected(false)
        };
    }, []); // reconnect when patientId changes

    const sendMessage = (payload: SendPayload) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const now = new Date().toISOString();
            console.log(payload, "payload")

            let fileType: "image" | "pdf" | "doc" | "ppt" | undefined;

            if (payload.image_base64) {
                if (payload.image_base64.startsWith("data:image")) {
                    fileType = "image";
                }
                else if (payload.image_base64.startsWith("data:application/pdf")) {
                    fileType = "pdf";
                }
                // 📊 PPT / PPTX ✅ (ADD THIS)
                else if (
                    payload.image_base64.includes("presentation") || // pptx
                    payload.image_base64.includes("powerpoint")      // ppt
                ) {
                    fileType = "ppt";
                }
                // 📝 DOC / DOCX
                else if (
                    payload.image_base64.includes("word") ||
                    payload.image_base64.includes("officedocument")
                ) {
                    fileType = "doc";
                }
            }
            // Add user message with image
            setMessages(prev => [
                ...prev,
                { text: payload.query, image: payload.image_base64 ?? null, fileType, type: "sent", timestamp: now },
                { text: payload.web_search ? 'Searching from web...' : '🤖 Thinking...', type: "loading", timestamp: now } // AI placeholder
            ]);

            wsRef.current.send(JSON.stringify({
                query: payload.query,
                image_base64: payload.image_base64 ?? null,
                session_id: payload.session_id ?? null,

                // ✅ NEW FIELDS
                web_search: payload.web_search ?? false,
                template_id: payload.template_id ?? null,
            }));
        }
    };
    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setConnected(false)
            console.log("Chat WebSocket manually disconnected");
        }
    }, []);

    const resetMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId, setSessionId };
};

export const useTestAndQuizesWebSocket = (materialId?: string) => {
    const wsRef = useRef<WebSocket | null>(null);
    const [connected, setConnected] = useState(false)

    type ChatMessage = {
        text?: string; // optional because image might not have text
        image?: string | null; // base64 or URL
        type: "sent" | "receive" | "loading";
        timestamp: string;
    }

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const connect = useCallback(() => {

        const token = localStorage.getItem("authToken");
        if (!token) return;

        const ws = new WebSocket(
            `${webSocketUrl}/quiz-chat/${materialId}/?token=${token}`
        );

        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Chat WebSocket connected");
            setConnected(true);

        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.session_id) setSessionId(data.session_id);

            const createMessage = (answer: string, image?: string | null, timestamp?: string): ChatMessage => ({
                text: answer,
                image: image ?? null,
                type: "receive",
                timestamp: timestamp ?? new Date().toISOString()
            });

            if (data.type === "welcome_message" || data.answer) {
                setMessages(prev => {
                    const updated = [...prev];
                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const message = createMessage(data.answer, data.image_base64 ?? null, data.timestamp);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = message;
                    } else {
                        updated.push(message);
                    }
                    return updated;
                });
                return;
            }

            if (data.type === "history" && Array.isArray(data.messages)) {
                const historyMessages = data.messages.map(
                    (msg: { role: "user" | "assistant"; message: string; image_base64?: string; created_at: string }) => ({
                        text: msg.message,
                        image: msg.image_base64 ?? null,
                        type: msg.role === "user" ? "sent" : "receive",
                        timestamp: normalizeTimestamp(msg.created_at)
                    })
                );

                // Replace entire message list (no loaders)
                setMessages(historyMessages);
                return;
            }
        };


        ws.onerror = (err) => console.log("WebSocket error", err);
        ws.onclose = () => {
            console.log("Chat WebSocket disconnected");
            setConnected(false)
            // setMessages(prev =>
            //     prev.map(msg =>
            //         msg.type === "loading"
            //             ? { ...msg, type: "receive", text: "⚠️ Connection lost. Please retry." }
            //             : msg
            //     )
            // );
        };

        return () => {
            ws.close();
            wsRef.current = null;
            setConnected(false)
        };
    }, []); // reconnect when patientId changes

    // const sendMessage = (message: string) => {
    //     if (wsRef.current?.readyState === WebSocket.OPEN) {
    //         // Add user message
    //         const now = new Date().toISOString();
    //         setMessages(prev => [
    //             ...prev,
    //             { text: message, type: "sent", timestamp: now },
    //             { text: "", type: "loading", timestamp: now }
    //         ]);

    //         // Send to backend
    //         wsRef.current.send(JSON.stringify({ query: message }));
    //     }
    // };
    const sendMessage = (payload: SendPayload) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const now = new Date().toISOString();

            // Add user message with image
            setMessages(prev => [
                ...prev,
                { text: payload.query, image: payload.image_base64 ?? null, type: "sent", timestamp: now },
                { text: "", type: "loading", timestamp: now } // AI placeholder
            ]);

            wsRef.current.send(JSON.stringify({
                query: payload.query,
                image_base64: payload.image_base64 ?? null,
                session_id: payload.session_id ?? null
            }));
        }
    };
    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setConnected(false)
            console.log("Chat WebSocket manually disconnected");
        }
    }, []);

    const resetMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId };
};


export const useFlashCardSetDetailChatWebSocket = (setId?: string) => {
    const wsRef = useRef<WebSocket | null>(null);
    const [connected, setConnected] = useState(false)

    type ChatMessage = {
        text?: string; // optional because image might not have text
        image?: string | null; // base64 or URL
        type: "sent" | "receive" | "loading";
        timestamp: string;
    }
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);

    const connect = useCallback(() => {

        const token = localStorage.getItem("authToken");
        if (!token) return;

        const ws = new WebSocket(
            `${webSocketUrl}/flashcard-chat/${setId}/?token=${token}`
        );

        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Chat WebSocket connected");
            setConnected(true);

        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.session_id) setSessionId(data.session_id);

            const createMessage = (answer: string, image?: string | null, timestamp?: string): ChatMessage => ({
                text: answer,
                image: image ?? null,
                type: "receive",
                timestamp: timestamp ?? new Date().toISOString()
            });

            if (data.type === "welcome_message" || data.answer) {
                setMessages(prev => {
                    const updated = [...prev];
                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const message = createMessage(data.answer, data.image_base64 ?? null, data.timestamp);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = message;
                    } else {
                        updated.push(message);
                    }
                    return updated;
                });
                return;
            }

            if (data.type === "history" && Array.isArray(data.messages)) {
                const historyMessages = data.messages.map(
                    (msg: { role: "user" | "assistant"; message: string; image_base64?: string; created_at: string }) => ({
                        text: msg.message,
                        image: msg.image_base64 ?? null,
                        type: msg.role === "user" ? "sent" : "receive",
                        timestamp: normalizeTimestamp(msg.created_at)
                    })
                );

                // Replace entire message list (no loaders)
                setMessages(historyMessages);
                return;
            }
        };


        ws.onerror = (err) => console.log("WebSocket error", err);
        ws.onclose = () => {
            console.log("Chat WebSocket disconnected");
            setConnected(false)
            // setMessages(prev =>
            //     prev.map(msg =>
            //         msg.type === "loading"
            //             ? { ...msg, type: "receive", text: "⚠️ Connection lost. Please retry." }
            //             : msg
            //     )
            // );
        };

        return () => {
            ws.close();
            wsRef.current = null;
            setConnected(false)
        };
    }, []); // reconnect when patientId changes

    // const sendMessage = (message: string) => {
    //     if (wsRef.current?.readyState === WebSocket.OPEN) {
    //         // Add user message
    //         const now = new Date().toISOString();
    //         setMessages(prev => [
    //             ...prev,
    //             { text: message, type: "sent", timestamp: now },
    //             { text: "", type: "loading", timestamp: now }
    //         ]);

    //         // Send to backend
    //         wsRef.current.send(JSON.stringify({ query: message }));
    //     }
    // };

    const sendMessage = (payload: SendPayload) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const now = new Date().toISOString();

            // Add user message with image
            setMessages(prev => [
                ...prev,
                { text: payload.query, image: payload.image_base64 ?? null, type: "sent", timestamp: now },
                { text: "", type: "loading", timestamp: now } // AI placeholder
            ]);

            wsRef.current.send(JSON.stringify({
                query: payload.query,
                image_base64: payload.image_base64 ?? null,
                session_id: payload.session_id ?? null
            }));
        }
    };

    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setConnected(false)
            console.log("Chat WebSocket manually disconnected");
        }
    }, []);

    const resetMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId };
};

export const useLiveLectureChatWebSocket = (lectureId?: string) => {
    const wsRef = useRef<WebSocket | null>(null);
    const [connected, setConnected] = useState(false);
    console.log(lectureId, "<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<")
    type ChatMessage = {
        text?: string; // optional because image might not have text
        image?: string | null; // base64 or URL
        type: "sent" | "receive" | "loading";
        timestamp: string;
    }

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [sessionId, setSessionId] = useState<string | null>(null);

    const connect = useCallback(() => {
        // if (!lectureId) {
        //     console.log("No lectureId provided, cannot connect");
        //     return;
        // }

        const token = localStorage.getItem("authToken");
        if (!token) {
            console.log("No auth token found");
            return;
        }

        // const ws = new WebSocket(
        //     `${webSocketUrl}/record-lecture-chat/${lectureId}/?token=${token}`
        // );


        // build url based on lectureId
        const wsUrl = lectureId
            ? `${webSocketUrl}/record-lecture-chat/${lectureId}/?token=${token}`
            : `${webSocketUrl}/record-lecture-chat/?token=${token}`;

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Chat WebSocket connected");
            setConnected(true);
        };


        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.session_id) setSessionId(data.session_id);

            const createMessage = (answer: string, image?: string | null, timestamp?: string): ChatMessage => ({
                text: answer,
                image: image ?? null,
                type: "receive",
                timestamp: timestamp ?? new Date().toISOString()
            });

            if (data.type === "welcome_message" || data.answer) {
                setMessages(prev => {
                    const updated = [...prev];
                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const message = createMessage(data.answer, data.image_base64 ?? null, data.timestamp);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = message;
                    } else {
                        updated.push(message);
                    }
                    return updated;
                });
                return;
            }

            if (data.type === "history" && Array.isArray(data.messages)) {
                setMessages(prev => {
                    const historyMessages = data.messages.map((msg: any) => ({
                        text: msg.message,
                        image: msg.image_base64 ?? null,
                        type: msg.role === "user" ? "sent" : "receive",
                        timestamp: normalizeTimestamp(msg.created_at)
                    }));

                    const loader = prev.find(m => m.type === "loading");

                    return loader ? [...historyMessages, loader] : historyMessages;
                });

                return;
            }
        };

        ws.onerror = (err) => console.log("WebSocket error", err);
        ws.onclose = () => {
            console.log("Chat WebSocket disconnected");
            setConnected(false);
        };
    }, [lectureId, webSocketUrl]); // Add lectureId to dependency array


    useEffect(() => {
        connect();

        return () => {
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
                setConnected(false);
            }
        };
    }, [lectureId, connect]);


    // const sendMessage = (message: string) => {
    //     if (wsRef.current?.readyState === WebSocket.OPEN) {
    //         const now = new Date().toISOString();
    //         setMessages(prev => [
    //             ...prev,
    //             { text: message, type: "sent", timestamp: now },
    //             { text: "", type: "loading", timestamp: now }
    //         ]);

    //         wsRef.current.send(JSON.stringify({ query: message }));
    //     } else {
    //         console.log("WebSocket not connected");
    //     }
    // };

    const sendMessage = (payload: SendPayload) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const now = new Date().toISOString();

            // Add user message with image
            setMessages(prev => [
                ...prev,
                { text: payload.query, image: payload.image_base64 ?? null, type: "sent", timestamp: now },
                { text: "", type: "loading", timestamp: now } // AI placeholder
            ]);

            wsRef.current.send(JSON.stringify({
                query: payload.query,
                image_base64: payload.image_base64 ?? null,
                session_id: payload.session_id ?? null
            }));
        }
    };
    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setConnected(false);
            console.log("Chat WebSocket manually disconnected");
        }
    }, []);

    const resetMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId };
};

export const useCalendarChatWebSocket = (materialId?: string) => {
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeout = useRef<any>(null);
    const [connected, setConnected] = useState(false)

    type ChatMessage = {
        text?: string; // optional because image might not have text
        image?: string | null; // base64 or URL
        type: "sent" | "receive" | "loading";
        timestamp: string;
        character?: any;
        fileType?: "image" | "pdf" | "doc" | "ppt" | undefined;
    }

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [sessionId, setSessionId] = useState<string | null>(null);

    // const [character, setCharacter] = useState<any>(null);
    const connect = useCallback((session?: string) => {
        console.log(sessionId, "session of chat")
        const token = localStorage.getItem("authToken");
        if (!token) return;

        const ws = new WebSocket(
            `${webSocketUrl}/calendar-chat/?token=${token}`
        );

        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Chat WebSocket connected");
            setConnected(true);

            // // clear retry
            // if (reconnectTimeout.current) {
            //     clearTimeout(reconnectTimeout.current);
            // }


        };


        ws.onmessage = (event) => {
            console.log(event, "event")
            const data = JSON.parse(event.data);

            console.log(data, "data")
            if (data.session_id) setSessionId(data.session_id);

            const createMessage = (answer: string, image?: string | null, timestamp?: string, character?: any): ChatMessage => ({
                text: answer,
                image: image ?? null,
                type: "receive",
                timestamp: timestamp ?? new Date().toISOString(),
                character: character ?? null
            });

            if (data.type === "welcome_message") {

                // ✅ store character if present
                setMessages(prev => {
                    const updated = [...prev];
                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const message = createMessage(data.answer, data.image_base64 ?? null, data.timestamp, data.character);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = message;
                    } else {
                        updated.push(message);
                    }
                    return updated;
                });
                return;
            }

            // ✅ STREAM START
            // if (data.type === "stream_start") {
            //     setMessages(prev => {
            //         const updated = [...prev];

            //         const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");

            //         if (loadingIndex !== -1) {
            //             updated[loadingIndex] = {
            //                 text: "",
            //                 type: "receive",
            //                 timestamp: data.timestamp
            //             };
            //         } else {
            //             updated.push({
            //                 text: "",
            //                 type: "receive",
            //                 timestamp: data.timestamp
            //             });
            //         }

            //         return updated;
            //     });

            //     return;
            // }
            if (data.type === "stream_start") {
                // ✅ Do nothing — keep loader visible
                console.log("started")
                return;
            }

            // ✅ STREAM CHUNK
            if (data.type === "stream_chunk") {
                setMessages(prev => {
                    const updated = [...prev];

                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");

                    // ✅ First chunk → replace loader
                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = {
                            text: data.delta,
                            type: "receive",
                            timestamp: new Date().toISOString(),
                            character: data.character || null
                        };
                    } else {
                        // ✅ Next chunks → append
                        const lastIndex = updated.length - 1;
                        if (lastIndex >= 0) {
                            updated[lastIndex].text =
                                (updated[lastIndex].text || "") + data.delta;
                        }
                    }

                    return updated;
                });

                return;
            }

            // ✅ STREAM END
            if (data.type === "stream_end") {
                setMessages(prev => {
                    const updated = [...prev];
                    const lastIndex = updated.length - 1;

                    if (lastIndex >= 0) {
                        updated[lastIndex] = {
                            ...updated[lastIndex],
                            // ✅ only fallback if text is empty
                            text: updated[lastIndex].text || data.answer,
                            timestamp: data.timestamp,
                            character: updated[lastIndex].character || data.character
                        };
                    }

                    return updated;
                });

                return;
            }

            if (data.type === "history" && Array.isArray(data.messages)) {
                const historyMessages = data.messages.map(
                    (msg: {
                        role: "user" | "assistant"; message: string; image_base64?: string; created_at: string, character?: any
                    }) => ({
                        text: msg.message,
                        image: msg.image_base64 ?? null,
                        type: msg.role === "user" ? "sent" : "receive",
                        timestamp: normalizeTimestamp(msg.created_at),
                        character: msg.role === "assistant" ? msg.character || null : null
                    })
                );

                // Replace entire message list (no loaders)
                setMessages(historyMessages);
                return;
            }
        };


        ws.onerror = (err: any) => {
            console.log("WebSocket error", err);

            const now = new Date().toISOString();

            setMessages(prev =>
                prev.map(msg =>
                    msg.type === "loading"
                        ? {
                            ...msg,
                            type: "receive",
                            text: "⚠️ File too large. Please upload a smaller file (Max limit exceeded).",
                            timestamp: now
                        }
                        : msg
                )
            );
            ws.close();
        };
        ws.onclose = () => {
            console.log("Chat WebSocket disconnected");
            setConnected(false)
            const now = new Date().toISOString();

            // // 🔁 AUTO RECONNECT AFTER 2 SEC
            // reconnectTimeout.current = setTimeout(() => {
            //     console.log("🔁 Reconnecting...");
            //     connect(sessionId || session);
            // }, 2000);

            setMessages(prev =>
                prev.map(msg =>
                    msg.type === "loading"
                        ? {
                            ...msg,
                            type: "receive",
                            text: "⚠️ Upload failed. File may be too large.",
                            timestamp: now
                        }
                        : msg
                )
            );
        };

        return () => {
            ws.close();
            wsRef.current = null;
            setConnected(false)
        };
    }, []); // reconnect when patientId changes

    const sendMessage = (payload: SendPayload) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const now = new Date().toISOString();
            console.log(payload, "payload")

            let fileType: "image" | "pdf" | "doc" | "ppt" | undefined;

            if (payload.image_base64) {
                if (payload.image_base64.startsWith("data:image")) {
                    fileType = "image";
                }
                else if (payload.image_base64.startsWith("data:application/pdf")) {
                    fileType = "pdf";
                }
                // 📊 PPT / PPTX ✅ (ADD THIS)
                else if (
                    payload.image_base64.includes("presentation") || // pptx
                    payload.image_base64.includes("powerpoint")      // ppt
                ) {
                    fileType = "ppt";
                }
                // 📝 DOC / DOCX
                else if (
                    payload.image_base64.includes("word") ||
                    payload.image_base64.includes("officedocument")
                ) {
                    fileType = "doc";
                }
            }
            // Add user message with image
            setMessages(prev => [
                ...prev,
                { text: payload.query, image: payload.image_base64 ?? null, fileType, type: "sent", timestamp: now },
                { text: payload.web_search ? 'Searching from web...' : '🤖 Thinking...', type: "loading", timestamp: now } // AI placeholder
            ]);

            wsRef.current.send(JSON.stringify({
                query: payload.query,
                image_base64: payload.image_base64 ?? null,
                session_id: payload.session_id ?? null,

                // ✅ NEW FIELDS
                web_search: payload.web_search ?? false,
                template_id: payload.template_id ?? null,
            }));
        }
    };
    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setConnected(false)
            console.log("Chat WebSocket manually disconnected");
        }
    }, []);

    const resetMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId, setSessionId };
};

export const useTutorMeChatWebSocket = (setId?: string) => {
    const wsRef = useRef<WebSocket | null>(null);
    const [connected, setConnected] = useState(false)

    type ChatMessage = {
        text?: string; // optional because image might not have text
        image?: string | null; // base64 or URL
        type: "sent" | "receive" | "loading";
        timestamp: string;
    }
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);

    const connect = useCallback(() => {

        const token = localStorage.getItem("authToken");
        if (!token) return;

        const ws = new WebSocket(
            `${webSocketUrl}/tutor-chat/${setId}/?token=${token}&&chatbot_session_id=${sessionId}`
        );

        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Chat WebSocket connected");
            setConnected(true);

        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.session_id) setSessionId(data.session_id);

            const createMessage = (answer: string, image?: string | null, timestamp?: string): ChatMessage => ({
                text: answer,
                image: image ?? null,
                type: "receive",
                timestamp: timestamp ?? new Date().toISOString()
            });

            if (data.type === "welcome_message" || data.answer) {
                setMessages(prev => {
                    const updated = [...prev];
                    const loadingIndex = updated.map(m => m.type).lastIndexOf("loading");
                    const message = createMessage(data.answer, data.image_base64 ?? null, data.timestamp);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = message;
                    } else {
                        updated.push(message);
                    }
                    return updated;
                });
                return;
            }

            if (data.type === "history" && Array.isArray(data.messages)) {
                const historyMessages = data.messages.map(
                    (msg: { role: "user" | "assistant"; message: string; image_base64?: string; created_at: string }) => ({
                        text: msg.message,
                        image: msg.image_base64 ?? null,
                        type: msg.role === "user" ? "sent" : "receive",
                        timestamp: normalizeTimestamp(msg.created_at)
                    })
                );

                // Replace entire message list (no loaders)
                setMessages(historyMessages);
                return;
            }
        };


        ws.onerror = (err) => console.log("WebSocket error", err);
        ws.onclose = () => {
            console.log("Chat WebSocket disconnected");
            setConnected(false)
            // setMessages(prev =>
            //     prev.map(msg =>
            //         msg.type === "loading"
            //             ? { ...msg, type: "receive", text: "⚠️ Connection lost. Please retry." }
            //             : msg
            //     )
            // );
        };

        return () => {
            ws.close();
            wsRef.current = null;
            setConnected(false)
        };
    }, []); // reconnect when patientId changes

    // const sendMessage = (message: string) => {
    //     if (wsRef.current?.readyState === WebSocket.OPEN) {
    //         // Add user message
    //         const now = new Date().toISOString();
    //         setMessages(prev => [
    //             ...prev,
    //             { text: message, type: "sent", timestamp: now },
    //             { text: "", type: "loading", timestamp: now }
    //         ]);

    //         // Send to backend
    //         wsRef.current.send(JSON.stringify({ query: message }));
    //     }
    // };

    const sendMessage = (payload: SendPayload) => {
        console.log("reaching")
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const now = new Date().toISOString();

            // Add user message with image
            setMessages(prev => [
                ...prev,
                { text: payload.query, image: payload.image_base64 ?? null, type: "sent", timestamp: now },
                { text: "", type: "loading", timestamp: now } // AI placeholder
            ]);

            wsRef.current.send(JSON.stringify({
                query: payload.query,
                image_base64: payload.image_base64 ?? null,
                session_id: payload.session_id ?? null
            }));
        }
    };

    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setConnected(false)
            console.log("Chat WebSocket manually disconnected");
        }
    }, []);

    const resetMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId };
};