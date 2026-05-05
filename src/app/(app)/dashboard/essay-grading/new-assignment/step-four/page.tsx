"use client"

import { useRouter } from "next/navigation"

export default function Page() {
    const router = useRouter()
    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><a href="essay-grading.html">Essay Grading</a></li>
                                        <li className="breadcrumb-item text-capitalize">Grade Assignment</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Grading Assignment.....</h1>
                                    </div>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <a href="#!" className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-arrow-left-02" /> Back to Assignment Overview</a>
                                <button className="for_btn_icon bg_primary_outline_btn" data-bs-toggle="modal" data-bs-target="#createLibrary"><i className="hgi hgi-stroke hgi-book-02" /> View Rubric</button>
                                <button className="for_btn_icon primary-btn" data-bs-toggle="modal" data-bs-target="#addNewAttempt" onClick={(e) => {
                                    e.preventDefault()

                                }}><i className="hgi hgi-stroke hgi-plus-sign" /> New Attempt</button>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row g-2 g-sm-4">
                                <div className="col-sm-9">
                                    <div className="common-outer-card">
                                        <div className="common_heading_flex">
                                            <div className="w-100">
                                                <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Our AI is carefully grading your assignment... This could take a minute.</h2>
                                            </div>
                                        </div>
                                        <div className="assignments_wrapper">
                                            <div className="material_card_wrapper mt-4">
                                                <div className="common_lgt_primary_card material_card mw-100 p-3">
                                                    <div className="w-100">
                                                        <h3 className="fs-6 fw-semibold text-start text-clr mb-0">Step 1: <span className="heading-clr">Uploading Files</span></h3>
                                                    </div>
                                                    <div className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3 ms-auto" style={{ maxWidth: '100%' }}>
                                                        <div className="ai_progress_blk w-100 hstack gap-2">
                                                            <div className="ai_progress w-100 position-relative">
                                                                <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                    <div className="progress-bar" style={{ width: '52%' }} />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <span className="percentage_counter position-static text-primary">52%</span>
                                                    </div>
                                                    <p className="w-100 text-clr fw-medium mb-0">Securely uploading your files to our servers</p>
                                                </div>
                                                <div className="common_lgt_primary_card material_card mw-100 p-3">
                                                    <div className="w-100">
                                                        <h3 className="fs-6 fw-semibold text-start text-clr mb-0">Step 2: <span className="heading-clr">Processing Files</span></h3>
                                                    </div>
                                                    <div className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3 ms-auto" style={{ maxWidth: '100%' }}>
                                                        <div className="ai_progress_blk w-100 hstack gap-2">
                                                            <div className="ai_progress w-100 position-relative">
                                                                <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                    <div className="progress-bar" style={{ width: '30%' }} />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <span className="percentage_counter position-static text-primary">30%</span>
                                                    </div>
                                                    <p className="w-100 text-clr fw-medium mb-0">Securely uploading your files to our servers</p>
                                                </div>
                                                <div className="common_lgt_primary_card material_card mw-100 p-3">
                                                    <div className="w-100">
                                                        <h3 className="fs-6 fw-semibold text-start text-clr mb-0">Step 3: <span className="heading-clr">Preparing your files for grading</span></h3>
                                                    </div>
                                                    <div className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3 ms-auto" style={{ maxWidth: '100%' }}>
                                                        <div className="ai_progress_blk w-100 hstack gap-2">
                                                            <div className="ai_progress w-100 position-relative">
                                                                <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                    <div className="progress-bar" style={{ width: '100%' }} />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <span className="percentage_counter position-static text-primary">Done</span>
                                                    </div>
                                                    <p className="w-100 text-clr fw-medium mb-0">Securely uploading your files to our servers</p>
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
        </section>

    )
}