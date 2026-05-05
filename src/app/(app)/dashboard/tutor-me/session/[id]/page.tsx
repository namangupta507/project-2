"use client"
declare var Swiper: any;
import AiChatWrapper from "@/src/components/ai-assistant/AiChatWrapper";
import { useTutorMeChatWebSocket } from "@/src/hooks/websocket";
import { GetTutorMeDetailApi } from "@/src/redux/actions/tutor-me/GetParticularSessionAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link"
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";

export default function Page() {

    const { id } = useParams<{ id: string }>();
    const dispatch = useDispatch<AppDispatch>()
    const { response, loading, error } = useSelector((state: RootState) => state.getTutorMeDetail)
    const [openChat, setOpenChat] = useState(false);
    const [openPlans, setOpenPlans] = useState(false);
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const {
        messages,
        sendMessage,
        connect,
        disconnect,
        connected,
        sessionId
    } = useTutorMeChatWebSocket(id);

    const swiperRef = useRef<any>(null);

    const slides = response?.data?.slides || [];
    const lessons = response?.data?.lessons || [];

    // sort lessons (1 → 10)
    const sortedLessons = [...lessons].sort(
        (a, b) => a.lesson_number - b.lesson_number
    );

    // current slide
    const currentSlide = slides[currentSlideIndex];

    // find connected lesson
    const lessonNumber = currentSlide?.lessons_connected?.[0];

    const currentLesson = sortedLessons.find(
        (l) => l.lesson_number === lessonNumber
    );

    console.log(currentLesson, "currentLesson")

    const buildPayload = (overrides?: any) => {
        return {
            query: currentLesson?.lesson_title || "General query",
            lesson_id: currentLesson?.id || null,
            ppt_id: 1,
            lesson_shifted: false,
            slide_shifted: false,
            chatbot_session_id: response?.data?.chatbot_session_id,
            ...overrides
        };
    };

    useEffect(() => {
        if (id) {
            dispatch(GetTutorMeDetailApi(id))
        }
    }, [id])

    useEffect(() => {
        if (!response?.data) return;

        if (swiperRef.current) return;

        swiperRef.current = new Swiper(".session-slider", {
            slidesPerView: 1,
            spaceBetween: 20,

            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
            },

            pagination: {
                el: ".swiper-pagination-fraction",
                type: "fraction",
            },

            on: {
                slideChange: function (this: any) {
                    setCurrentSlideIndex(this.activeIndex);
                }
            }
        });
    }, [response]);

    const prevSlideRef = useRef(0);

    useEffect(() => {
        if (!response?.data) return;

        if (currentSlideIndex !== prevSlideRef.current) {

            // 🔥 CLOSE CHAT ON SLIDE CHANGE
            setOpenChat(false);

            const payload = buildPayload({
                slide_shifted: true
            });

            console.log("SLIDE CHANGE:", payload);

            // sendMessage(payload);

            prevSlideRef.current = currentSlideIndex;
        }
    }, [currentSlideIndex]);

    useEffect(() => {
        return () => {
            if (swiperRef.current) {
                swiperRef.current.destroy(true, true);
                swiperRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        connect();
        return () => {
            disconnect()
        }
    }, [])

    // useEffect(() => {

    // }, [])
    return (
        <>
            {
                loading ? <div className="d-flex justify-content-center">
                    <PulseLoader color="#ff7427" size={15} />
                </div> : error ? <p className="text-danger">Something went wrong</p> :
                    <section className="main-section spacer-t-10 spacer-b">
                        <div className="container">
                            <div className="row gy-4">
                                <div className="col-xl-12">
                                    <div className="common_main_heading_wrapper">
                                        <div className="vstack">
                                            <nav className="breadcrumb_nav">
                                                <ul className="breadcrumb mb-0">
                                                    <li className="breadcrumb-item"><Link href="/dashboard/tutor-me">Tutor Me</Link></li>
                                                    {/* <li className="breadcrumb-item text-capitalize"> Create from material</li> */}
                                                </ul>
                                            </nav>
                                            <div className="hstack gap-5 flex-wrap">
                                                <div className="common_heading_flex">
                                                    <h1 className="text-capitalize">{response?.data?.learning_goal}</h1>
                                                    {/* <div className="dropdown">
                                                        <button className="dropdown-toggle border-0 m-0 px-2 py-0 bg-transparent" type="button" data-bs-toggle="dropdown" aria-expanded="false" />
                                                        <ul className="dropdown-menu dropdown-menu-end py-1" style={{ minWidth: 100 }}>
                                                            <li><a className="dropdown-item fs-12 fw-medium" href="#">Edit</a></li>
                                                            <li><a className="dropdown-item fs-12 fw-medium" href="#">Rename</a></li>
                                                        </ul>
                                                    </div> */}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="common_card_wrapper">
                                        <div className="row row-cols-1">
                                            <div className="col">
                                                <div className="collapsible_wrapper">
                                                    <div className={`slider_collapsible_div ${!openChat ? 'w-100' : ''}`}>
                                                        <div className="session_slider_main_wrapper">
                                                            <div className="session_swiper_progress_fraction vstack gap-3 mb-3">
                                                                {/* <div className="session_progress_blk mb-3">
                                                                    <div className="swiper-pagination-progress" />
                                                                </div> */}
                                                                <div className="hstack justify-content-between gap-3">
                                                                    <span>
                                                                        Lesson {lessonNumber || currentSlideIndex + 1} of {lessons.length}
                                                                    </span>
                                                                    <div className="pagination_slider hstack justify-content-between gap-3">
                                                                        <div className="swiper-button-prev" />
                                                                        <div className="swiper-pagination-fraction" />
                                                                        <div className="swiper-button-next" />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="swiper session-slider">
                                                                <div className="swiper-wrapper">
                                                                    {response?.data?.lessons?.map((session: any, index: number) => (
                                                                        <div className="swiper-slide" key={session.id || index}>
                                                                            <div className="session_slide_wrap">
                                                                                <div className="session_video_wrapper">
                                                                                    <video width="100%" height={240} controls>
                                                                                        <source src={session.video_url} type="video/mp4" />
                                                                                    </video>
                                                                                </div>

                                                                                <div className="hstack gap-14 flex-wrap justify-content-between mt-3">
                                                                                    <div className="hstack gap-14 flex-wrap">
                                                                                        <button className="bg_primary_outline_btn fw-medium px-md-4">Play</button>
                                                                                        <button className="primary-btn fw-medium px-md-4">End Session</button>
                                                                                    </div>

                                                                                    <div className="hstack gap-14 flex-wrap">
                                                                                        <button
                                                                                            className="white-outline-btn fw-medium px-md-4"
                                                                                            onClick={() => {
                                                                                                const payload = buildPayload();

                                                                                                console.log("CHAT PAYLOAD:", payload);

                                                                                                // sendMessage(payload);

                                                                                                setOpenChat(prev => !prev);
                                                                                            }}
                                                                                        >
                                                                                            Chat
                                                                                        </button>

                                                                                        <button
                                                                                            className="white-outline-btn fw-medium px-md-4"
                                                                                            onClick={() => setOpenPlans(prev => !prev)}
                                                                                        >
                                                                                            Plan
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {/* AI chat */}

                                                    {openChat &&
                                                        <AiChatWrapper
                                                            messages={messages}
                                                            sendMessage={(payload) => {
                                                                const finalPayload = {
                                                                    ...buildPayload(),
                                                                    query: payload.query, // user typed message
                                                                    chatbot_session_id: sessionId,
                                                                };

                                                                console.log("FINAL CHAT PAYLOAD:", finalPayload);

                                                                sendMessage(finalPayload);
                                                            }}
                                                            sessionId={sessionId}
                                                            type="tutor-me" // or "notes" / "tests" / dynamic if needed
                                                        />
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
            }
        </>
    )
}