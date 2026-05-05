"use client"

import ViewRubricModal from "@/src/components/modals/ViewRubricModal";
import { GetEssayGradingByIdApi } from "@/src/redux/actions/essay-grading/GetEssayGradingByIdAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux";

export default function Page() {
    const router = useRouter()
    const { id, id1 } = useParams();
    const assignmentId = Array.isArray(id) ? id[0] : id;
    const attemptId = Array.isArray(id1) ? id1[0] : id1;

    const dispatch = useDispatch<AppDispatch>()
    const { response, error, loading } = useSelector((state: RootState) => state.getEssayGradingById)

    useEffect(() => {
        if (assignmentId) {

            dispatch(GetEssayGradingByIdApi(assignmentId || ''))
        }
    }, [assignmentId])

    const selectedAttempt = useMemo(() => {
        if (!response?.data?.attempts || !attemptId) return null;

        return response.data.attempts.find(
            (attempt: any) => attempt.id === attemptId
        );
    }, [response, attemptId]);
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
                                        <li className="breadcrumb-item"><Link href={`/dashboard/essay-grading/details/${assignmentId}`}>View</Link></li>
                                        <li className="breadcrumb-item text-capitalize">View Full Report</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Advanced Pharmacology Study Guide and Review</h1>
                                    </div>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <Link href={`/dashboard/essay-grading/details/${assignmentId}`} className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-arrow-left-02" /> Back to Assignment Overview</Link>
                                <button className="for_btn_icon bg_primary_outline_btn" data-bs-toggle="modal" data-bs-target="#assignmentRubric"><i className="hgi hgi-stroke hgi-book-02" /> View Rubric</button>
                                <button className="for_btn_icon primary-btn" onClick={(e) => {
                                    e.preventDefault()
                                    router.push('/dashboard/essay-grading/new-assignment')
                                }}><i className="hgi hgi-stroke hgi-plus-sign" /> New Attempt</button>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row">
                                <div className="col-sm-12 col-lg-112 col-xl-12">
                                    <div className="row g-2 g-sm-4">
                                        <div className="col-sm-4">
                                            <div className="common-outer-card">
                                                <div className="common_heading_flex">
                                                    <div className="w-100">
                                                        <h2 className="fs-5 heading-clr fw-semibold mb-0">Best Attempt</h2>
                                                        <p className="text-clr fs-14 fw-medium mb-0 mt-2">{selectedAttempt?.title_name || "title_name"}</p>
                                                    </div>
                                                </div>
                                                <div className="attempt_percentage_blk vstack align-items-center gap-3 spacer-y">
                                                    <span className="common_icon_box primary-lgt-bg fw-semibold text-primary">{selectedAttempt?.total_score_percentage || 0}%</span>
                                                    <div className="main_action_blk hstack justify-content-center mt-0">
                                                        <Link href={`/dashboard/essay-grading/details/${assignmentId}/full-report/${selectedAttempt?.id}`} className="primary-btn fw-medium px-md-4"><i className="hgi hgi-stroke hgi-arrow-left-02 fs-5" /> Back to Overview</Link>
                                                    </div>
                                                </div>
                                                <div className="assignments_wrapper">
                                                    <div className="attempt_detail">
                                                        <p className="fw-medium heading-clr">{selectedAttempt?.overview}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-sm-8">
                                            {selectedAttempt?.marks_detail ? selectedAttempt?.marks_detail?.map((mark: any, index: number) => {
                                                return (
                                                    <div className="common-outer-card" key={index}>
                                                        <div className="common_heading_flex mb-0">
                                                            <div className="w-100">
                                                                <h2 className="fs-28 heading-clr fw-semibold mb-3">{mark?.criterion}</h2>
                                                                <p className="text-clr fw-medium">{mark?.detailed_feedback}</p>
                                                            </div>
                                                        </div>
                                                        <div className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3 ms-auto" style={{ maxWidth: '100%' }}>
                                                            <div className="ai_progress_blk w-100 hstack gap-2">
                                                                <div className="ai_progress w-100 position-relative">
                                                                    <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                        <div className="progress-bar" style={{ width: `${mark?.percentage || 0}%` }} />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <span className="percentage_counter position-static text-nowrap"><span className="text-primary">{mark?.score}/{mark?.max_points}</span> points</span>
                                                        </div>
                                                    </div>
                                                )
                                            }) : (
                                                <p className="text-clr fw-medium">No detailed marks available for this attempt.</p>
                                            )}

                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {selectedAttempt &&
                <ViewRubricModal rubricData={selectedAttempt} assignmentId={assignmentId || ''} attemptId={selectedAttempt?.id || ''} />
            }

        </section>


    )
}