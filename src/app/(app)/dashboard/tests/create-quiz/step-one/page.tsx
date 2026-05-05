"use client"

import { ColorFolderModalValidationErrors } from "@/src/app/interfaces/Interfaces";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useEditor } from "@tiptap/react";
import Link from "next/link"
import { useEffect, useState } from "react";

export default function Page() {
    const { setSelectedFolder } = useLibraryStore()

    useEffect(() => {
        setSelectedFolder(null)
    }, [])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/tests">Quiz &amp; Tests</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Create New Quiz</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Create New Quiz</h1>
                                    </div>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <Link href="/dashboard/tests" className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-cancel-circle" /> Exit</Link>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-sm-2 g-2 g-sm-4">
                                <div className="col">
                                    <div className="common-outer-card position-relative h-100">
                                        <div className="mb-20">
                                            <p className="text-clr fw-medium mb-12">Step <span className="text-primary">1</span> of 3</p>
                                            <h2 className="fs-5 fw-semibold heading-clr mb-0">How would you like to create your quiz?</h2>
                                        </div>
                                        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-2 g-2 g-sm-4">
                                            <div className="col">
                                                <Link href="/dashboard/tests/create-quiz/select-material" className="grid_card common-outer-card position-relative h-100">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-task-01 text-primary" />
                                                    </span>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-1 text-truncate" style={{ maxWidth: '100%' }}>Create from Materials</h3>
                                                    <p className="fs-14 fw-medium text-center text-clr mb-0">Generate from study materials</p>
                                                </Link>
                                            </div>
                                            <div className="col">
                                                <Link href="/dashboard/tests/create-quiz/select-flash-card" className="grid_card common-outer-card position-relative h-100">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-cards-02 text-primary" />
                                                    </span>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-1 text-truncate" style={{ maxWidth: '100%' }}>Create from Flashcards</h3>
                                                    <p className="fs-14 fw-medium text-center text-clr mb-0">Use existing flashcards</p>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="create_flashcard_img_blk vstack justify-content-center">
                                            <h2 className="fs-28 fw-semibold heading-clr mb-2 w-100 text-center">Create a Quiz</h2>
                                            <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Generate practice questions from your study materials</h3>
                                            <div className="flashcard_img hstack justify-content-center">
                                                <img src="/assets/images/noun-quiz-icon.svg" alt="Icon" />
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