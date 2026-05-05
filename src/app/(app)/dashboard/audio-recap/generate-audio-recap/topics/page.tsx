"use client"

import { useMaterialStore } from "@/src/zustand/store";
import Link from "next/link"
import { useState } from "react"

export default function Page() {
    const { setAudioTheme, theme: storeTheme, audio_topic, webSearch: storeWebSearch, setAudioTopic, setAudioWebSearch, setFromPath } = useMaterialStore()
    const [audioRecapTopic, setAudioRecapTopic] = useState(audio_topic ?? '');
    const [theme, setTheme] = useState(storeTheme ?? '');
    const [webSearch, setWebSearch] = useState(!!storeWebSearch);

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/audio-recap">Audio Recap</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Generate Audio Recap</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Generate Audio Recap</h1>
                                    </div>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <Link href="/dashboard/audio-recap" className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-cancel-circle" /> Exit</Link>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-md-2 g-2 g-sm-4">
                                <div className="col">
                                    <div className="common-outer-card position-relative p-0 vstack justify-content-between h-100">
                                        <div className="steps_box">
                                            <div className="mb-20">
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">2</span> of 3</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-1">What should this Audio Recap cover?</h2>
                                            </div>
                                            <div className="common_card_wrapper">
                                                <div className=''>
                                                    <div className="form_field">
                                                        <label htmlFor="name">What units/topic are you looking to learn?</label>
                                                        <div className="input_field">
                                                            <input type="text" className="form-control" name="units topic" placeholder="e.g.,Blood pressure" value={audioRecapTopic} onChange={(e) => {
                                                                const value = e.target.value;
                                                                if (value.length === 1 && value === ' ') return;
                                                                setAudioRecapTopic(value);
                                                                setAudioTopic(value)
                                                                // if (validationErrors.title) {
                                                                //     setValidationErrors(prev => ({ ...prev, title: undefined }));
                                                                // }
                                                            }} />
                                                        </div>
                                                        <span className="error d-none">This is required field</span>
                                                    </div>
                                                    <div className="form_field">
                                                        <div className="d-inline-flex align-items-center justify-content-between gap-4">
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0 hstack gap-2"><i className="hgi hgi-stroke hgi-internet fs-4" /> Web Search</h3>
                                                            <div className="common_toggle_box">
                                                                <input type="checkbox" className="d-none" id="webSearch" checked={webSearch} // bind state
                                                                    onChange={() => {
                                                                        setWebSearch(prev => !prev);
                                                                        setAudioWebSearch(!webSearch)
                                                                    }} />
                                                                <label htmlFor="webSearch" className="mb-0" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="form_field">
                                                        <label htmlFor="name">Theme (Optional)</label>
                                                        <div className="input_field">
                                                            <input type="text" className="form-control" name="Theme" placeholder="Enter the theme to generate the audio recap about" value={theme} onChange={(e) => {
                                                                const value = e.target.value;
                                                                if (value.length === 1 && value === ' ') return;
                                                                setTheme(value)
                                                                setAudioTheme(value)
                                                            }}
                                                            />
                                                        </div>
                                                        <span className="error d-none">This is required field</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href="/dashboard/audio-recap" className="bg_primary_outline_btn fw-medium px-md-4">Back</Link>
                                            <Link href="/dashboard/audio-recap/generate-audio-recap/step-two" className="primary-btn fw-medium px-md-4" onClick={() => setFromPath('topics')}>Continue</Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="gir_ka_van">
                                            <div className="sheron_ka_illaka position-relative">
                                                <div className="sher_ki_gufa gufa_1">
                                                    <img src="/assets/images/tiger-01.png" alt="tiger" />
                                                </div>
                                                <div className="sher_ki_gufa gufa_2">
                                                    <img src="/assets/images/tiger-02.png" alt="tiger" />
                                                </div>
                                                <div className="sher_ki_gufa gufa_3">
                                                    <img src="/assets/images/tiger-03.png" alt="tiger" />
                                                </div>
                                            </div>
                                            <h3 className="fs-5 fw-semibold text-clr mb-0 w-100 text-center">Select study material to create your own Audio Recap</h3>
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