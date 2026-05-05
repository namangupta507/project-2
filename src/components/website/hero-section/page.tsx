"use client"

import { useRouter } from "next/navigation"

export default function WebsiteHeroSection() {
    const router = useRouter()
    return (
        <section className="hero_section">
            <div className="container">
                <div className="row">
                    <div className="col-12">
                        <div className="hero_wrapper">
                            <span className="wl_note fw-medium it_font">FROM OVERWHELMED TO CONFIDENT</span>
                            <h1 className="fw-medium text-center os_font">Your AI Study Partner For Nursing Success</h1>
                            <p className="fw-medium text-center it_font mb-0">Nursify AI transforms how nursing students learn – turning dense textbooks into clear concepts, lectures into actionable notes, and confusion into clinical confidence.</p>
                            <div className="hstack justify-content-center gap-2 mt-4">
                                <button className="primary_btn fw-semibold" onClick={() => { router.push('/login') }}>Start 7-Day Free Trial Now</button>
                            </div>
                            {/* <div className="hero_upld_action_wrapper">
                                <div className="hero_upld_header hstack">
                                    <span className="hero_upld_icon_box">
                                        <img src="/assets2/images/nursify-fav.svg" alt="icon" />
                                        <span className="fw-medium it_font">v2</span>
                                    </span>
                                    <p className="fw-medium it_font mb-0">Upload Your Pdf Here...</p>
                                </div>
                                <div className="hero_upld_body">
                                    <div className="folder-icon">
                                        <img src="/assets2/images/folder-icon.png" alt="folder" />
                                    </div>
                                </div>
                                <div className="hero_upld_footer hstack">
                                    <label htmlFor="attachFile" className="f5_bg_btn">
                                        <input type="file" id="attachFile" className="d-none" />
                                        <img src="/assets2/images/attach-pin-icon.svg" alt="Attach" /> <span>Attach File</span>
                                    </label>
                                    <button className="f5_bg_btn"><img src="/assets2/images/mic-icon.svg" alt="mic" /> <span>Voice Record</span></button>
                                    <button className="f5_bg_btn filter_btn ms-auto"><img src="/assets2/images/filter-icon.svg" alt="filter" /></button>
                                    <button className="dark_primary_btn send_btn"><img src="/assets2/images/send-icon.svg" alt="send" /></button>
                                </div>
                            </div> */}
                            {/* <div className="hero_upld_more_opt hstack justify-content-center flex-wrap">
                                <button className="white_bg_btn"><img src="/assets2/images/blank-note-icon.svg" alt="Note" /> Blank Note</button>
                                <button className="white_bg_btn"><img src="/assets2/images/from-text-icon.svg" alt="Text" /> From Text</button>
                                <button className="white_bg_btn"><img src="/assets2/images/from-file-icon.svg" alt="File" /> From File</button>
                                <button className="white_bg_btn"><img src="/assets2/images/from-link-icon.svg" alt="Url" /> From Url</button>
                            </div> */}
                        </div>
                    </div>
                </div>
            </div>
        </section>


    )
}