"use client"

import Link from "next/link"

export default function Page() {
    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/flash-cards">Flashcard</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Create Flashcard Set</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Create Flashcard Set</h1>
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
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">2</span> of 2</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">Import from Quizlet</h2>
                                                <p className="text-clr fw-medium mb-0 mt-1">Enter the url of the Quizlet set you want to import</p>
                                            </div>
                                            <div>
                                                <div className="form_field">
                                                    <label htmlFor="name">Quizlet Set URL</label>
                                                    <div className="input_field">
                                                        <input type="url" className="form-control" name="Quizlet Set URL" placeholder="Set URL" />
                                                    </div>
                                                    <span className="text-clr fs-14 fw-medium d-block mt-2">Example: https://quizlet.com/123456789/spanish-vocabulary-flash-cards/</span>
                                                    <span className="error d-none">This is required field</span>
                                                </div>
                                                <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3">
                                                    <div className="calc_div w-100">
                                                        <h3 className="fs-6 fw-medium heading-clr mb-0"><strong>Note:</strong> Quizlet import will create flashcards with basic (Term &amp; Definition) format.You can edit and enhance them after import.</h3>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <a href="#!" className="bg_primary_outline_btn fw-medium px-md-4">Back</a>
                                            <a href="#!" className="primary-btn fw-medium px-md-4">Import</a>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="create_flashcard_img_blk vstack justify-content-center">
                                            <h2 className="fs-28 fw-semibold heading-clr mb-2 w-100 text-center">Create Flashcards</h2>
                                            <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Transform your materials into interactive flashcards</h3>
                                            <div className="flashcard_img hstack justify-content-center">
                                                <img src="assets/images/flashcard.svg" alt="Flashcard" />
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