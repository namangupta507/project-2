"use client"

import { GetTutorMeDetailApi } from "@/src/redux/actions/tutor-me/GetParticularSessionAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";

export default function Page() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useDispatch<AppDispatch>()
    const { response, loading, error } = useSelector((state: RootState) => state.getTutorMeDetail)

    useEffect(() => {
        if (id) {
            dispatch(GetTutorMeDetailApi(id))
        }
    }, [id])

    const session = response?.data

    const fileName = session?.file_url
        ? session.file_url.split('/').filter(Boolean).slice(-2).join('/')
        : ""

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
                                                    <li className="breadcrumb-item text-capitalize">{response?.data?.learning_goal}</li>
                                                </ul>
                                            </nav>
                                            <div className="hstack gap-5 flex-wrap">
                                                <div>
                                                    <h1 className="text-capitalize">{response?.data?.learning_goal}</h1>
                                                </div>
                                                <div className="hstack gap-3 flex-wrap">
                                                    <div className="hstack gap-2">
                                                        <span className="dot d-block" style={{ width: 12, height: 12, background: 'var(--text-clr)' }} />
                                                        <span className="text-clr fw-semibold">{response?.data?.learning_mode}</span>
                                                    </div>
                                                    {/* <div className="custom_dropdown">
                                                        <div className="dropdown">
                                                            <button type="button" className="for_btn_icon bg_primary_outline_btn fw-medium fs-14 turn_intro" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10"><i className="hgi hgi-stroke hgi-refresh-03" />Turn Into</button>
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
                                                    </div> */}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="common_card_wrapper">
                                        <div className="row row-cols-1 row-cols-sm-2 g-2 g-sm-4">
                                            <div className="col">
                                                <div className="common-outer-card position-relative p-0 vstack justify-content-between h-100">
                                                    <div className="steps_box">
                                                        <div className="mb-20">
                                                            <div className="mb-12 hstack gap-1">
                                                                <span className="d-inline-flex"><img src="/assets/images/flat-color-icons_idea.png" alt="idea" /></span>
                                                                <p className="text-clr fw-medium" />Help me learn about the key terms and concepts in this document.<p />
                                                            </div>
                                                            {/* <div className="hstack justify-content-start align-items-center flex-wrap flex-lg-nowrap gap-3 ms-auto my-3">
                                                                <div className="ai_progress_blk w-100 hstack gap-2">
                                                                    <div className="ai_progress w-100 position-relative">
                                                                        <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 12 }}>
                                                                            <div className="progress-bar" style={{ width: '20%' }} />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <span className="percentage_counter position-static text-primary fs-14 fw-medium">20%</span>
                                                            </div> */}
                                                            <h2 className="fs-5 fw-semibold heading-clr mb-0">Lesson Plans</h2>
                                                        </div>
                                                        <div>
                                                            <div className="material_card_wrapper">
                                                                {response?.data?.lessons ? response?.data?.lessons?.map((lesson: any) => {
                                                                    return (
                                                                        <div className="common_lgt_primary_card material_card flex-row mw-100 p-3" key={lesson?.id}>
                                                                            <div className="w-100">
                                                                                <h3 className="fs-6 fw-medium heading-clr mb-1">{lesson?.lesson_title}</h3>
                                                                                <p className="fs-14 fw-medium text-clr mb-0">{lesson?.description}</p>
                                                                            </div>
                                                                        </div>
                                                                    )
                                                                }) :
                                                                    <p>No lessons</p>
                                                                }


                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                                    <div className="create_flashcard_img_blk ready_to_learn_mxw vstack justify-content-center">
                                                        <h2 className="fs-28 fw-semibold heading-clr mb-3 w-100 text-center">Ready to Learn</h2>
                                                        <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Your personalized learning session is ready. Let's begin your journey through 9 topics</h3>
                                                        <div className="common-inner-card primary-lgt-bg p-3 vstack flex-wrap row-gap-2 column-gap-sm-3 column-gap-md-4 mt-10">
                                                            <p className="hstack justify-content-between gap-2 mb-0">
                                                                <span className="text-clr">Total Topics</span>
                                                                <span className="heading-clr">{response?.data?.lessons?.length}</span>
                                                            </p>
                                                            {/* <p className="hstack justify-content-between gap-2 mb-0">
                                                                <span className="text-clr">Completed</span>
                                                                <span className="heading-clr">0</span>
                                                            </p>
                                                            <p className="hstack justify-content-between gap-2 mb-0">
                                                                <span className="text-clr">Remaining</span>
                                                                <span className="heading-clr">9</span>
                                                            </p> */}
                                                        </div>
                                                        <div className="vstack justify-content-between gap-14 mt-20">
                                                            <Link href={`/dashboard/tutor-me/session/${id}`} className="primary-btn fw-medium px-md-4">Start Session</Link>
                                                            <Link href="/dashboard/tutor-me" className="bg_primary_outline_btn fw-medium px-md-4">Exist Session</Link>
                                                        </div>
                                                        <p className="fs-14 fw-medium text-clr mb-0 w-100 text-center mt-3">Your progress is automatically saved</p>
                                                    </div>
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