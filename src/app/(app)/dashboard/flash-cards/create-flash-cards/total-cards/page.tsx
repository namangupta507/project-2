"use client"

import { useRouteTracker } from "@/src/hooks/custom";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import RouteTracker from "@/src/zustand/routeTrackerStore";
import { useMaterialStore } from "@/src/zustand/store";
import Link from "next/link"
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function Page() {
    const router = useRouter()
    // const { previousPath } = useRouteTracker();
    // const { fromPath, topic } = useFlashcardStore();
    const {
        termDefinition,
        audio,
        multipleChoice,
        fillBlank,
        cloze,
        fromPath, topic,
        setCount, reset, resetCounts
    } = useFlashcardStore();

    const totalFlashcards =
        termDefinition +
        audio +
        multipleChoice +
        fillBlank +
        cloze

    console.log(topic, "gggg")

    const handleNext = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();

        if (fromPath === 'topics') {
            if (termDefinition === 0 && audio === 0 && multipleChoice === 0 && fillBlank === 0 && cloze === 0) {
                toast.error('Please add count for atleast one of the categories')
                return;
            } else {
                router.push("/dashboard/flash-cards/create-flash-cards/additional-settings");
            }
        } else {
            if (termDefinition === 0 && audio === 0 && multipleChoice === 0 && fillBlank === 0 && cloze === 0) {
                toast.error('Please add count for atleast one of the categories')
                return;
            } else {
                router.push("/dashboard/flash-cards/create-flash-cards/additional-settings");
            }
        }
    }
    // useEffect(() => {
    //     if (previousPath !== '/dashboard/flash-cards/create-flash-cards/total-cards' && previousPath !== '/dashboard/flash-cards/create-flash-cards/additional-settings') {
    //         reset()

    //     }
    // }, [previousPath])
    useEffect(() => {
        const previousPath = localStorage.getItem("previousPath") || ''
        const allowedPaths = [
            '/dashboard/flash-cards/create-flash-cards/create-from-topics',
            '/dashboard/flash-cards/create-flash-cards/create-from-material'
        ]

        if (previousPath && allowedPaths.includes(previousPath)) {
            resetCounts()
        }

    }, [])

    // const totalFlashcards =
    //     termDefinition + audio + multipleChoice + fillBlank + cloze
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
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">3</span> of 4</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">How many flashcards of each type?</h2>
                                                <p className="text-clr fw-medium mb-0 mt-1">Select the types and quantities for your flashcard set</p>
                                            </div>
                                            <div>
                                                <div className="common-inner-card p-3">
                                                    <div className="hstack justify-content-between gap-2">
                                                        <h3 className="fs-6 fw-medium text-clr mb-0">Total Flashcards</h3>
                                                        <span className="fs-5 fw-semibold heading-clr">{totalFlashcards}/250</span>
                                                    </div>
                                                </div>
                                                <div className="material_card_wrapper">
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-filter-mail-square text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div_with_counter">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Term &amp; Definition</h3>
                                                                <p className="fs-14 text-clr mb-0">Classic flashcard with a term on front and definition on back</p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setCount("termDefinition", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={termDefinition}
                                                                        readOnly />
                                                                    <span className="input-number-increment" onClick={() => setCount("termDefinition", 1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100 d-none">
                                                            <button className="counter_btns fs-6 fw-medium text-primary">-1</button>
                                                            <button className="counter_btns fs-6 fw-medium text-primary">+1</button>
                                                        </div>
                                                    </div>
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-audio-wave-01 text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div_with_counter">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Audio</h3>
                                                                <p className="fs-14 text-clr mb-0">Listen to the term audio and recall the definition</p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setCount("audio", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={audio} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setCount("audio", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100 d-none">
                                                            <button className="counter_btns fs-6 fw-medium text-primary">-1</button>
                                                            <button className="counter_btns fs-6 fw-medium text-primary">+1</button>
                                                        </div>
                                                    </div>
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-left-to-right-list-bullet text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div_with_counter">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Multiple Choice</h3>
                                                                <p className="fs-14 text-clr mb-0">Select the correct definition from multiple options</p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setCount("multipleChoice", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={multipleChoice} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setCount("multipleChoice", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100">
                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setCount("multipleChoice", -10)}
                                                            >
                                                                -10
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setCount("multipleChoice", -5)}
                                                            >
                                                                -5
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setCount("multipleChoice", -1)}
                                                            >
                                                                -1
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setCount("multipleChoice", 1)}
                                                            >
                                                                +1
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setCount("multipleChoice", 5)}
                                                            >
                                                                +5
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="counter_btns fs-6 fw-medium text-primary"
                                                                onClick={() => setCount("multipleChoice", 10)}
                                                            >
                                                                +10
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-dashed-line-01 text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div_with_counter">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Fill In the Blank</h3>
                                                                <p className="fs-14 text-clr mb-0">Complete the definition with missing words</p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setCount("fillBlank", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={fillBlank} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setCount("fillBlank", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100 d-none">
                                                            <button className="counter_btns fs-6 fw-medium text-primary">-1</button>
                                                            <button className="counter_btns fs-6 fw-medium text-primary">+1</button>
                                                        </div>
                                                    </div>
                                                    <div className="common_lgt_primary_card material_card vstack flex-column mw-100 p-3">
                                                        <div className="hstack align-items-center w-100 gap-2 flex-wrap">
                                                            <span className="common_icon_box bg-white">
                                                                <i className="hgi hgi-stroke hgi-delete-03 text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div_with_counter">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Cloze Deletion</h3>
                                                                <p className="fs-14 text-clr mb-0">Fill in blanks within context for better retention</p>
                                                            </div>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <div className="quantity-box hstack justify-content-end gap-2">
                                                                    <span className="input-number-decrement" onClick={() => setCount("cloze", -1)}>–</span>
                                                                    <input className="input-number" type="text" value={cloze} readOnly />
                                                                    <span className="input-number-increment" onClick={() => setCount("cloze", +1)}>+</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="counter_btns_blk hstack justify-content-end flex-wrap gap-2 w-100 d-none">
                                                            <button className="counter_btns fs-6 fw-medium text-primary">-1</button>
                                                            <button className="counter_btns fs-6 fw-medium text-primary">+1</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href={fromPath === 'topics' ? "/dashboard/flash-cards/create-flash-cards/create-from-topics" : "/dashboard/flash-cards/create-flash-cards/create-from-material"} className="bg_primary_outline_btn fw-medium px-md-4">Back</Link>
                                            <Link href="/dashboard/flash-cards/create-flash-cards/additional-settings" onClick={handleNext} className="primary-btn fw-medium px-md-4">Next</Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="create_flashcard_img_blk vstack justify-content-center">
                                            <h2 className="fs-28 fw-semibold heading-clr mb-2 w-100 text-center">Create Flashcards</h2>
                                            <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Transform your materials into interactive flashcards</h3>
                                            <div className="flashcard_img hstack justify-content-center">
                                                <img src="/assets/images/flashcard.svg" alt="Flashcard" />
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