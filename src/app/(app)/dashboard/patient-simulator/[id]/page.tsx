"use client"

import { useChatWebSocket } from "@/src/hooks/websocket";
import { CompleteSessionAPI } from "@/src/redux/actions/pateint-simulator/CompleteSessionAction";
import { GetPatientDetailApi } from "@/src/redux/actions/pateint-simulator/PatientDetailAction";
import { RepeatSessionAPI } from "@/src/redux/actions/pateint-simulator/RepeatSessionAction";
import { completeSessionStateReset } from "@/src/redux/slices/patient-simulator/CompleteSessionSlice";
import { repeatSessionStateReset } from "@/src/redux/slices/patient-simulator/RepeatSessionSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

export default function DetailPage() {
    const { id } = useParams();
    const chatEndRef = useRef<HTMLDivElement | null>(null);
    const patientId = Array.isArray(id) ? id[0] : id;
    const [repeatSession, setRepeatSession] = useState(false);
    const [startSession, setStartSession] = useState(false);
    // const [sessionIdToSend, setSessionIdToSend] = useState(false)
    const { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId, setSessionId } = useChatWebSocket(patientId, repeatSession);

    const [messageInput, setMessageInput] = useState("");
    const [sessionImage, setSessionImage] = useState<File | null>(null);
    const [sessionPreview, setSessionPreview] = useState<string | null>(null);

    const dispatch = useDispatch<AppDispatch>();
    const { response, loading, error } = useSelector((state: RootState) => state.patientDetail)
    const { response: repeatSessionResponse, loading: repeatSessionLoading, error: repeatSessionError } = useSelector((state: RootState) => state.repeatSession)
    const { response: completeSessionResponse, loading: completeSessionLoading, error: completeSessionError } = useSelector((state: RootState) => state.completeSession)

    const handleSend = () => {
        if (!messageInput.trim()) return;
        sendMessage({ query: messageInput }); // ✅ wrap in object
        setMessageInput("");
    };

    const getLastSessionId = () => {
        const sessions = response?.results?.sessions;

        if (!sessions || sessions.length === 0) return null;

        const latestSession = [...sessions].sort((a, b) => {
            const dateA = new Date(a.created_at.replace(',', ''));
            const dateB = new Date(b.created_at.replace(',', ''));
            return dateB.getTime() - dateA.getTime();
        })[0];

        return latestSession?.id;
    };
    const handleConnectChat = () => {
        setStartSession(true);
        // resetMessages();
        if (!connected) {
            connect()
        }
    }

    const handleSessionImage = (file: File) => {

        if (!file.type.startsWith("image/")) {
            toast.error("Only images allowed");
            return;
        }

        setSessionImage(file);
        setSessionPreview(URL.createObjectURL(file));
    };

    const handleSessionFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {

        const file = e.target.files?.[0];

        if (!file) return;

        handleSessionImage(file);
    };

    const removeSessionImage = () => {
        setSessionImage(null);
        setSessionPreview(null);
    };

    const handleSessionDrop = (e: React.DragEvent) => {
        e.preventDefault();

        const file = e.dataTransfer.files?.[0];
        if (!file) return;

        handleSessionImage(file);
    };

    const handleSessionDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleRepeatSessionToggle = async () => {
        try {
            const newState = !repeatSession;
            setRepeatSession(newState);

            // Call the API to update repeat session
            await dispatch(RepeatSessionAPI({ patient_id: patientId, repeat_session: newState }));

        } catch (err: any) {
            console.error(err);
            toast.error("Failed to update repeat session");
        }
    };

    const handleCompleteSession = async () => {
        try {
            await dispatch(CompleteSessionAPI({ patient_id: patientId, session_id: sessionId }))
        } catch (error: any) {
            toast.error(error?.detail)
        }
    }

    useEffect(() => {

        const handlePaste = (e: ClipboardEvent) => {

            const items = e.clipboardData?.items;
            if (!items) return;

            for (let item of items) {

                if (item.type.startsWith("image")) {

                    const file = item.getAsFile();
                    if (file) handleSessionImage(file);
                }
            }
        };

        window.addEventListener("paste", handlePaste);

        return () => window.removeEventListener("paste", handlePaste);

    }, []);

    useEffect(() => {
        if (repeatSessionResponse) {
            dispatch(repeatSessionStateReset());
            const lastSessionId = getLastSessionId();
            setSessionId(lastSessionId)
        }
    }, [repeatSessionResponse])

    useEffect(() => {
        if (repeatSessionError) {
            toast.error(error?.data)
            dispatch(repeatSessionStateReset());
            setRepeatSession(prev => !prev);
        }
    }, [repeatSessionError])

    useEffect(() => {
        if (!patientId) return; // safety check

        // Hit API whenever repeatSession changes (true → false or false → true)
        dispatch(GetPatientDetailApi(patientId));

        if (repeatSession) {
            handleConnectChat();
            setStartSession(true);
        } else {
            // When repeatSession is false, stop session
            setStartSession(false);
        }
    }, [repeatSession, completeSessionResponse, patientId]);

    useEffect(() => {
        if (!response) return;

        setRepeatSession(response?.results?.repeat_session ?? false);

        if (repeatSession) {
            const lastSessionId = getLastSessionId();
            if (lastSessionId) {
                setSessionId(lastSessionId);
            }
        }
    }, [response]);

    useEffect(() => {
        if (completeSessionResponse) {
            toast?.success(completeSessionResponse?.detail)
            dispatch(completeSessionStateReset());
            setStartSession(false);
            disconnect();
            resetMessages()
        }
    }, [completeSessionResponse])

    useEffect(() => {
        if (completeSessionError) {
            toast.error(error?.data)
            dispatch(completeSessionStateReset());
        }
    }, [completeSessionError])

    // useEffect(() => {
    //     connect();
    // }, [])
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);
    console.log(messages, "messages")

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/patient-simulator">Patient Simulator</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Patient Details</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>{response?.results?.patient?.name || 'Patient'} Details</h1>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {
                            loading
                                ? (
                                    // Show loading spinner while data is being fetched
                                    <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                        <PulseLoader size={25} color="#ff7427" />
                                    </div >
                                ) : error ? (
                                    // Display error message if there is an issue fetching data
                                    <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center'>
                                        <p className='text-danger'>Something went wrong</p>
                                    </div>
                                )
                                    : (
                                        <div className="common_card_wrapper">
                                            <div className="row g-3 g-sm-3 g-md-4">
                                                <div className="col-12">
                                                    <div className="gen_patient_card common-outer-card d-block p-3 m-0">
                                                        <div className="gen_patient_header hstack align-items-start gap-2 mb-12">
                                                            <div className="gen_patient_info">
                                                                <h3 className="fs-5 fw-medium heading-clr mb-1">{response?.results?.patient?.name}</h3>
                                                                <p className="hstack align-items-center flex-wrap gap-2 text-clr fs-6 mb-0">{response?.results?.patient?.age} years <span className="span_dot" /> Female <span className="span_dot" /> <span className="patient_cause">{response?.results?.category}</span></p>
                                                            </div>
                                                            <div className="hstack justify-content-end align-items-start gap-3 ms-auto">
                                                                <span className="custom_badge yellow_st">{response?.results?.level}</span>
                                                            </div>
                                                        </div>
                                                        <p className="text-clr mb-0">{response?.results?.case_info?.short_case_summary}</p>
                                                    </div>
                                                </div>
                                                <div className="col-md-4 col-lg-3">
                                                    <div className="patient_detail_blk">
                                                        <div className="patient_detail_list common-outer-card p-3">
                                                            <button className="collapse_btn position-relative w-100 hstack border-0 bg-transparent fs-5 fw-semibold heading-clr" type="button" data-bs-toggle="collapse" data-bs-target="#multiCollapse_1" aria-expanded="false" aria-controls="multiCollapse_1">Vital Signs</button>
                                                            <div className="collapse multi-collapse" id="multiCollapse_1">
                                                                <div className="collapse_content_blk mt-10">
                                                                    <div className="patient_health_measurement vstack flex-wrap row-gap-2 column-gap-sm-3 column-gap-md-4 mt-10">
                                                                        {response?.results?.vital_signs ?
                                                                            Object.entries(response?.results.vital_signs).map(([key, value]) => (
                                                                                <p className="hstack justify-content-between gap-2 mb-0" key={key}>
                                                                                    <span className="text-clr text-uppercase">{key}</span>
                                                                                    <span className="heading-clr">{String(value)}</span>
                                                                                </p>
                                                                            )) :
                                                                            <p className="hstack justify-content-between gap-2 mb-0">
                                                                                <span>No vital signs</span>
                                                                            </p>
                                                                        }
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="patient_detail_list common-outer-card p-3">
                                                            <button className="collapse_btn position-relative w-100 hstack border-0 bg-transparent fs-5 fw-semibold heading-clr" type="button" data-bs-toggle="collapse" data-bs-target="#multiCollapse_2" aria-expanded="false" aria-controls="multiCollapse_2">Medical History</button>
                                                            <div className="collapse multi-collapse" id="multiCollapse_2">
                                                                <div className="collapse_content_blk mt-10">
                                                                    <p className="text-clr mb-0">{response?.results?.case_info?.medical_history
                                                                        || 'No medical history'}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="patient_detail_list common-outer-card p-3">
                                                            <button className="collapse_btn position-relative w-100 hstack border-0 bg-transparent fs-5 fw-semibold heading-clr" type="button" data-bs-toggle="collapse" data-bs-target="#multiCollapse_3" aria-expanded="false" aria-controls="multiCollapse_3">Symptoms</button>
                                                            <div className="collapse multi-collapse" id="multiCollapse_3">
                                                                <div className="collapse_content_blk mt-10">
                                                                    <div className="patient_health_symptom hstack flex-wrap mt-10">
                                                                        {(response?.results?.symptoms && response?.results?.symptoms?.length > 0) ? response?.results?.symptoms?.map((symptom: string, index: number) => (
                                                                            <span
                                                                                key={index}
                                                                                className={`custom_badge ${index % 2 === 0 ? "light_orange" : "light_navy"
                                                                                    }`}
                                                                            >
                                                                                {symptom}
                                                                            </span>
                                                                        )) :
                                                                            <span>No Symptoms</span>
                                                                        }
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="patient_detail_list common-outer-card p-3">
                                                            <button className="collapse_btn position-relative w-100 hstack border-0 bg-transparent fs-5 fw-semibold heading-clr" type="button" data-bs-toggle="collapse" data-bs-target="#multiCollapse_4" aria-expanded="false" aria-controls="multiCollapse_4">Medications</button>
                                                            <div className="collapse multi-collapse" id="multiCollapse_4">
                                                                <div className="collapse_content_blk mt-10">
                                                                    <ul className="mb-0 ps-4">
                                                                        {(response?.results?.case_info?.medication && response?.results?.case_info?.medication?.length > 0) ? response?.results?.case_info?.medication?.map((m, index) => {
                                                                            return (

                                                                                <li className="fs-14 text-clr" key={index}>{m}</li>
                                                                            )
                                                                        })
                                                                            :
                                                                            <li>No medications</li>
                                                                        }

                                                                    </ul>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {response?.results?.sessions && response?.results?.sessions?.length > 0 &&
                                                            <div className="patient_detail_list common-outer-card hstack justify-content-between gap-2 p-3">
                                                                <h3 className="fs-5 fw-semibold heading-clr mb-0">Repeat Session</h3>
                                                                <div className="common_toggle_box">
                                                                    <input type="checkbox" className="d-none" id="repeatSession" checked={repeatSession} onChange={handleRepeatSessionToggle} />
                                                                    <label htmlFor="repeatSession" />
                                                                </div>
                                                            </div>
                                                        }
                                                    </div>
                                                </div>
                                                <div className="col-md-8 col-lg-9">
                                                    <div className={`patient_sessions_wrapper ${startSession ? 'd-none' : 'd-block'}`}>
                                                        <div className="common-outer-card vstack align-items-center gap-2 px-3 py-5">
                                                            <span className="common_icon_box primary-lgt-bg w-100" style={{ maxWidth: 64, height: 64 }}>
                                                                <img src="/assets/images/teacher.svg" alt="Study" />
                                                            </span>
                                                            <h2 className="fs-5 fw-medium heading-clr mb-0">Ready to Meet Your Patient?</h2>
                                                            <p className="text-clr text-center w-100" style={{ maxWidth: 452 }}>Start an interactive clinical session with Emily Carter. Practice your communication, assessment, and intervention skills in a safe environment.</p>
                                                            <div className="main_action_blk hstack justify-content-center mt-0">
                                                                <button className="primary-btn fw-medium px-md-4" id="startInteraction" onClick={() => handleConnectChat()}>Start Patient Interaction</button>
                                                            </div>
                                                        </div>
                                                        <div className="patient_detail_list common-outer-card p-3">
                                                            <h3 className="fs-5 fw-semibold heading-clr mb-0">Previous Sessions</h3>
                                                            <div className="patient_sessions_info vstack flex-wrap row-gap-1 column-gap-sm-2 mt-10">
                                                                {(response?.results?.sessions?.length && response?.results?.sessions?.length > 0) ? response?.results?.sessions?.map((s, index) => {
                                                                    return (
                                                                        <p className="hstack justify-content-between gap-2 mb-0" key={index}>

                                                                            <span className="text-clr">{s?.created_at.split(',').slice(0, 2).join(',')}</span>
                                                                            <span className="heading-clr">Score: {s?.score}</span>
                                                                        </p>
                                                                    )
                                                                })
                                                                    :
                                                                    <p className="hstack justify-content-between gap-2 mb-0">
                                                                        <span>No sessions</span>
                                                                    </p>
                                                                }

                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className={`patient_sessions_chat_wrapper ${startSession ? 'd-block' : 'd-none'} `} onDrop={handleSessionDrop}
                                                        onDragOver={handleSessionDragOver}>
                                                        <div className="chat_header hstack flex-wrap justify-content-between gap-2">
                                                            <div className="chat_header_info hstack gap-2">
                                                                <span className="common_icon_box primary-lgt-bg">
                                                                    <img src="/assets/images/chat-icon.svg" alt="Chat" />
                                                                </span>
                                                                <div className="active_calc_div">
                                                                    <h3 className="fs-5 heading-clr mb-0">Active Session</h3>
                                                                    <p className="fs-14 text-clr mb-0">{response?.results?.patient?.name}</p>
                                                                </div>
                                                            </div>
                                                            <button className={`complete_session_btn fs-14 fw-medium border-0 ${messages?.length > 0 ? 'session_active' : ''}`} id="completeSession" onClick={handleCompleteSession} disabled={!(messages?.length > 0)}>{completeSessionLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Complete Session'}</button>
                                                        </div>
                                                        {sessionPreview && (
                                                            <div className="attached_preview">
                                                                <img src={sessionPreview} alt="preview" />

                                                                <button onClick={removeSessionImage}>
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        )}
                                                        <div className="chat_box">
                                                            {
                                                                <>
                                                                    {messages.map((msg, idx) => {
                                                                        { console.log(msg.timestamp, "timetat") }
                                                                        return (
                                                                            <div key={idx} className={
                                                                                msg.type === "sent" ? "sent_msg_box" : msg.type === "receive" ? "receive_msg_box" : "receive_msg_box loading"
                                                                            }>
                                                                                <div className={msg.type === "sent" ? "sent_msg_type" : "receive_msg_type"}>
                                                                                    {msg.type === "loading" ? (
                                                                                        <PulseLoader size={6} color="#FF7427" />
                                                                                    ) : (
                                                                                        <p>{msg.text}</p>
                                                                                    )}
                                                                                </div>
                                                                                {msg.type !== "loading" && (
                                                                                    <span className="msg_time">

                                                                                        {new Date(msg.timestamp).toLocaleTimeString([], {
                                                                                            hour: "2-digit",
                                                                                            minute: "2-digit",
                                                                                        })}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        )
                                                                    })}
                                                                </>
                                                            }
                                                            <div ref={chatEndRef}></div>
                                                        </div>
                                                        <div className="session_chat_action_blk">
                                                            {/* <div className="session_chat_type hstack">
                                                                <button className="primary-lgt-btn"><img src="/assets/images/message-fill.svg" alt="Talk" /> Talk</button>
                                                                <button className="primary-lgt-btn"><img src="/assets/images/note-favorite-fill.svg" alt="Assess" /> Assess</button>
                                                                <button className="primary-lgt-btn"><img src="/assets/images/search-normal-fill.png" alt="Treat" /> Treat</button>
                                                                <button className="primary-lgt-btn"><img src="/assets/images/document-fill.svg" alt="Document" /> Document</button>
                                                            </div> */}
                                                            <div className="ai_chat_fields">
                                                                <div className="ai_chat_input">
                                                                    <input type="text" name="aiChat" placeholder="Ask your AI tutor anything..." value={messageInput} onChange={(e) => { setMessageInput(e.target.value); handleSessionFileInput(e); }} onKeyDown={(e) => {
                                                                        if (e.key === "Enter" && !e.shiftKey) {
                                                                            e.preventDefault(); // stop newline
                                                                            handleSend();
                                                                        }
                                                                    }} />
                                                                </div>
                                                                <button className="ai_chat_send_btn" onClick={handleSend}>
                                                                    <svg width={28} height={22} viewBox="0 0 28 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                        <path d="M6.61816 4.47192C5.40917 1.75275 8.27438 -0.983604 10.9375 0.346924L25.9121 7.82935C28.2512 8.99822 28.251 12.3341 25.9121 13.5032L10.9375 20.9866C8.27432 22.317 5.40888 19.5798 6.61816 16.8606L8.7998 11.9543C8.84183 11.8598 8.8788 11.7635 8.91113 11.6663H14.333C14.8853 11.6663 15.333 11.2185 15.333 10.6663C15.3328 10.1141 14.8852 9.66626 14.333 9.66626H8.91113C8.87879 9.56904 8.84183 9.47267 8.7998 9.37817L6.61816 4.47192ZM3.66602 12.3333C4.21829 12.3333 4.666 12.781 4.66602 13.3333C4.66602 13.8855 4.2183 14.3333 3.66602 14.3333H1C0.447715 14.3333 0 13.8855 0 13.3333C1.44517e-05 12.781 0.447724 12.3333 1 12.3333H3.66602ZM3.66602 7.00024C4.2183 7.00024 4.66602 7.44796 4.66602 8.00024C4.66585 8.55239 4.2182 9.00024 3.66602 9.00024H1C0.447816 9.00024 0.00016261 8.55239 0 8.00024C0 7.44796 0.447715 7.00024 1 7.00024H3.66602Z" fill="#FF7427" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                    </div>
                </div>
            </div>
        </section>
    )
}