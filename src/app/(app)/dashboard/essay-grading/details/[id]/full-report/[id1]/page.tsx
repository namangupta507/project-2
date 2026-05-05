"use client"

import ViewRubricModal from "@/src/components/modals/ViewRubricModal";
import { GetEssayGradingByIdApi } from "@/src/redux/actions/essay-grading/GetEssayGradingByIdAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useAssignmentStore } from "@/src/zustand/useAssignmentStore";
import Link from "next/link"
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Page() {
    const router = useRouter()
    const { id, id1 } = useParams();
    const assignmentId = Array.isArray(id) ? id[0] : id;
    const attemptId = Array.isArray(id1) ? id1[0] : id1;

    const { setGradeId } = useAssignmentStore()

    const dispatch = useDispatch<AppDispatch>()
    const { response, error, loading } = useSelector((state: RootState) => state.getEssayGradingById)

    const getFileType = (url: string | undefined): string | null => {
        if (!url) return null;

        // The 'as keyof typeof map' tells TypeScript the extension will correspond to a map key
        const extension = url.split('.').pop()?.toLowerCase() as string;

        // Define the map with a specific index signature to avoid the 'undefined' error
        const map: { [key: string]: string } = {
            pdf: 'pdf',
            pptx: 'presentation',
            ppt: 'presentation',
            docx: 'document',
            doc: 'document',
            jpg: 'image',
            jpeg: 'image',
            png: 'image',
            webp: 'image'
        };

        return map[extension] || 'unknown';
    };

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

    console.log(selectedAttempt, "selected attempt")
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
                                        <h1>{selectedAttempt?.essay_title || "Assignment Details"}</h1>
                                    </div>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <Link href={`/dashboard/essay-grading/details/${assignmentId}`} className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-arrow-left-02" /> Back to Assignment Overview</Link>
                                <button className="for_btn_icon bg_primary_outline_btn" data-bs-toggle="modal" data-bs-target="#assignmentRubric"><i className="hgi hgi-stroke hgi-book-02" /> View Rubric</button>
                                <button className="for_btn_icon primary-btn" onClick={(e) => {
                                    e.preventDefault()
                                    router.push('/dashboard/essay-grading/new-assignment')
                                    setGradeId(assignmentId || '')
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
                                                        <Link href={`/dashboard/essay-grading/details/${assignmentId}/full-report/${selectedAttempt?.id}/details`} className="primary-btn fw-medium px-md-4">Show Details</Link>
                                                    </div>
                                                </div>
                                                <div className="assignments_wrapper">
                                                    <div className="material_card_wrapper mt-12">
                                                        {selectedAttempt?.marks_detail ? selectedAttempt?.marks_detail?.map((mark: any, index: number) => (
                                                            <div className="common_lgt_primary_card material_card mw-100 p-3" key={index}>
                                                                <div className="w-100">
                                                                    <h3 className="fs-6 fw-medium text-start heading-clr mb-1">{mark?.criterion}</h3>
                                                                </div>
                                                                <div className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3 ms-auto" style={{ maxWidth: '100%' }}>
                                                                    <div className="ai_progress_blk w-100 hstack gap-2">
                                                                        <div className="ai_progress w-100 position-relative">
                                                                            <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                                <div className="progress-bar" style={{ width: `${mark?.percentage}%` }} />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <span className="percentage_counter position-static text-primary">{mark?.percentage}%</span>
                                                                </div>
                                                            </div>
                                                        )) : <p className="text-clr fw-medium mb-0">No rubric criteria found for this assignment.</p>}


                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-sm-8">
                                            <div className="common-outer-card">
                                                <div className="common_heading_flex">
                                                    <div className="w-100">
                                                        {(() => {
                                                            const fileUrl = selectedAttempt?.essay_file;
                                                            const type = getFileType(fileUrl);

                                                            if (type === 'pdf') {
                                                                return (
                                                                    <iframe
                                                                        src={fileUrl}
                                                                        width="100%"
                                                                        height="600"
                                                                        style={{ border: "none" }}
                                                                    />
                                                                );
                                                            }

                                                            if (type === 'presentation' || type === 'document') {
                                                                return (
                                                                    // <iframe
                                                                    //     src={`https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`}
                                                                    //     width="100%"
                                                                    //     height="600px"
                                                                    // />
                                                                    <iframe
                                                                        src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`}
                                                                        width="100%"
                                                                        height="600px"
                                                                    />
                                                                );
                                                            }

                                                            // New Image Handling
                                                            if (type === 'image') {
                                                                return (
                                                                    <div className="common-outer-card p-2 d-flex justify-content-center bg-light">
                                                                        <img
                                                                            src={fileUrl}
                                                                            alt="Assignment Preview"
                                                                            className="img-fluid rounded"
                                                                            style={{ maxHeight: '600px', objectFit: 'contain' }}
                                                                        />
                                                                    </div>
                                                                );
                                                            }

                                                            if (!fileUrl && selectedAttempt?.essay_text) {
                                                                return (
                                                                    <div className="p-3">
                                                                        {selectedAttempt.essay_text}
                                                                    </div>
                                                                );
                                                            }

                                                            return <p className="text-clr text-center p-4">Preview not available for this file type.</p>;
                                                        })()}
                                                        {/* <h2 className="fs-28 heading-clr fw-semibold mb-3">General Pharmacology – Advanced Concepts</h2>
                                                        <p className="text-clr fw-medium">Pharmacology is the scientific discipline dedicated to the study of drugs, encompassing their origin, chemical characteristics, biological effects, and therapeutic applications. Advanced pharmacology delves deeper into the molecular mechanisms underlying drug actions, receptor signaling pathways, and the development of individualized therapeutic strategies.</p>
                                                        <p className="text-clr fw-medium">Drugs interact with biological systems primarily through receptors, enzymes, ion channels, and transport proteins. Drug action is governed by affinity, efficacy, potency, and intrinsic activity</p>
                                                        <p className="text-clr fw-medium">Dose-response relationships are described by graded and quantal dose-response curves. Therapeutic index (TI) and margin of safety are critical in determining clinical usefulness.</p> */}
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

            {selectedAttempt &&
                <ViewRubricModal rubricData={selectedAttempt} assignmentId={assignmentId || ''} attemptId={selectedAttempt?.id || ''} />
            }
        </section>

    )
}