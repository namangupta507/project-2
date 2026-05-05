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
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">Import from Anki</h2>
                                                <p className="text-clr fw-medium mb-0 mt-1">Upload your Anki deck file (.apkg)</p>
                                            </div>
                                            <div>
                                                <div className="common-inner-card export_from_anki p-3">
                                                    <h3 className="fs-5 fw-semibold heading-clr mb-0">How to export from Anki:</h3>
                                                    <ul className="mb-0 vstack gap-2 mt-10 ps-4">
                                                        <li>
                                                            <p className="text-clr fw-medium mb-0 mb-0">Open Anki Desktop and select the deck you want to export</p>
                                                        </li>
                                                        <li>
                                                            <p className="text-clr fw-medium mb-0 mb-0">Go to File → Export</p>
                                                        </li>
                                                        <li>
                                                            <p className="text-clr fw-medium mb-0 mb-0">Choose "Anki Deck Package (*.apkg)" as the export format</p>
                                                        </li>
                                                        <li>
                                                            <p className="text-clr fw-medium mb-0 mb-0">Save the file and upload it below</p>
                                                        </li>
                                                    </ul>
                                                </div>
                                                <div className="form_field mt-4">
                                                    <div className="main_upload_file">
                                                        <input type="file" className="d-none" id="dragDropFile" />
                                                        <label htmlFor="dragDropFile" className="py-5" style={{ borderColor: '#B5AEAE' }}>
                                                            <span className="vstack align-items-center gap-1">
                                                                <span style={{ width: 52, height: 52 }}>
                                                                    <img src="assets/images/upload-icon-with-bg.png" width="100%" height="100%" />
                                                                </span>
                                                                <span className="fs-5 heading-clr fw-medium">Click to upload or drag and drop</span>
                                                                <span className="fs-6 text-clr">.apkg or .anki2 files (max 50 MB)</span>
                                                            </span>
                                                        </label>
                                                    </div>
                                                    <span className="text-clr fs-14 fw-medium d-block mt-2"><strong className="heading-clr">Note:</strong> Anki import will preserve your card formatting and fields.Complex card types will be converted to our supported formats.</span>
                                                    <span className="error d-none">This is required field</span>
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