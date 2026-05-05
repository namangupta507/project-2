"use client"

import ViewRubricModal from "@/src/components/modals/ViewRubricModal";
import { GetEssayGradingByIdApi } from "@/src/redux/actions/essay-grading/GetEssayGradingByIdAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useAssignmentStore } from "@/src/zustand/useAssignmentStore";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Page() {
    const router = useRouter()
    const dispatch = useDispatch<AppDispatch>()
    const { id } = useParams();
    const assignmentId = Array.isArray(id) ? id[0] : id;

    const { setGradeId } = useAssignmentStore()
    const { response, error, loading } = useSelector((state: RootState) => state.getEssayGradingById)

    useEffect(() => {
        if (assignmentId) {

            dispatch(GetEssayGradingByIdApi(assignmentId || ''))
        }
    }, [assignmentId])

    // 1. Find the entire Attempt object that has the highest score
    const highestAttempt = useMemo(() => {
        const attempts = response?.data?.attempts;
        if (!attempts || attempts.length === 0) return null;

        // Use reduce to find the attempt with the maximum percentage
        return attempts.reduce((prev: any, current: any) => {
            return (prev.total_score_percentage > current.total_score_percentage) ? prev : current;
        });
    }, [response]);


    console.log(highestAttempt, "hihest")
    // 2. Extract the numeric score for the UI card
    const highestScore = highestAttempt?.total_score_percentage || 0;
    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/essay-grading">Essay Grading</Link></li>
                                        <li className="breadcrumb-item text-capitalize">View</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>{response?.data?.essay_title}</h1>
                                    </div>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <button className="for_btn_icon bg_primary_outline_btn" data-bs-toggle="modal" data-bs-target="#assignmentRubric"><i className="hgi hgi-stroke hgi-book-02" /> View Rubric</button>
                                <button className="for_btn_icon primary-btn" onClick={(e) => {
                                    e.preventDefault()
                                    router.push('/dashboard/essay-grading/new-assignment');
                                    setGradeId(assignmentId || '')
                                }}><i className="hgi hgi-stroke hgi-plus-sign" /> New Attempt</button>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row">
                                <div className="col-sm-11 col-lg-11 col-xxl-9">
                                    <div className="row g-2 g-sm-4">
                                        <div className="col-sm-4">
                                            <div className="common-outer-card">
                                                <div className="common_heading_flex">
                                                    <div className="w-100">
                                                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Best Attempt</h2>
                                                    </div>
                                                </div>
                                                <div className="attempt_percentage_blk vstack align-items-center gap-3 spacer-y">
                                                    <span className="common_icon_box primary-lgt-bg fw-semibold text-primary">{highestScore}%</span>
                                                    <p className="heading-clr text-center">You averaged 100% among 10 grading categories Outstanding work!</p>
                                                    <div className="main_action_blk hstack justify-content-center mt-0">
                                                        <Link href={`/dashboard/essay-grading/details/${assignmentId}/full-report/${highestAttempt?.id}`} className="primary-btn fw-medium px-md-4">View Full Report</Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-sm-8">
                                            <div className="common-outer-card">
                                                <div className="common_heading_flex">
                                                    <div className="w-100">
                                                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">All Attempts</h2>
                                                    </div>
                                                </div>
                                                <div className="assignments_wrapper">
                                                    <div className="material_card_wrapper mt-12">
                                                        {
                                                            response?.data?.attempts && response?.data?.attempts?.length > 0 ? response?.data?.attempts?.map((attempt: any, index: number) => {
                                                                return (
                                                                    <div className="common_lgt_primary_card material_card flex-row mw-100 p-3" key={index}>
                                                                        <div>
                                                                            <h3 className="fs-6 fw-medium heading-clr mb-1">{attempt?.title_name}</h3>
                                                                            <p className="text-clr mb-0 fs-14">{attempt?.date}</p>
                                                                        </div>
                                                                        <div className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3 ms-auto" style={{ maxWidth: 278 }}>
                                                                            <div className="ai_progress_blk w-100 hstack gap-2">
                                                                                <div className="ai_progress w-100 position-relative">
                                                                                    <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                                        <div className="progress-bar" style={{ width: `${attempt?.total_score_percentage || 0}%` }} />
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            <span className="percentage_counter position-static text-primary">{attempt?.total_score_percentage || 0}%</span>
                                                                        </div>
                                                                        <div className="hstack justify-content-end gap-3 ms-4">
                                                                            <Link href={`/dashboard/essay-grading/details/${assignmentId}/full-report/${attempt?.id}`} className="primary-btn px-md-4">View</Link>
                                                                        </div>
                                                                    </div>
                                                                )
                                                            }) : (
                                                                <p className="text-clr fw-medium">No attempts found for this assignment.</p>
                                                            )
                                                        }

                                                    </div>
                                                    <div className="mt-2">
                                                        <button className="primary-text-tsp-btn" data-bs-target="#addNewAttempt" data-bs-toggle="modal" onClick={(e) => {
                                                            e.preventDefault()
                                                            router.push('/dashboard/essay-grading/new-assignment');
                                                            setGradeId(assignmentId || '')
                                                        }}><i className="hgi hgi-stroke hgi-plus-sign" /> New Attempt</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {highestAttempt ? (
                <ViewRubricModal
                    rubricData={highestAttempt}
                    assignmentId={assignmentId!}
                    attemptId={highestAttempt?.id}
                />
            ) : null}

        </section>

    )
}