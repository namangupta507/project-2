"use client"

export default function WebsiteHardSection() {
    return (
        <section className="ns_hard_section">
            <div className="container">
                <div className="row gy-3">
                    <div className="col-12 mb-4 mb-sm-5">
                        <div className="sub_heading hstack justify-content-between">
                            <h2 className="os_font fw-medium heading_clr mb-0 w-100" style={{ maxWidth: 470 }}>Nursing School Shouldn't Be This Hard</h2>
                            <p className="it_font fw-medium text_clr mb-0 w-100" style={{ maxWidth: 398 }}>You're drowning in textbooks, struggling to keep up with lectures, and still questioning if you're studying the right material for exams.</p>
                        </div>
                    </div>
                    <div className="col-md-4 col-lg-4 col-xl-4">
                        <div className="ns_info_card">
                            <span className="ns_info_icon">
                                <img src="/assets2/images/white-clock-icon.svg" alt="Time" />
                            </span>
                            <div className="ns_info_detail">
                                <h3 className="it_font fw-medium heading_clr">Never Enough Time</h3>
                                <p className="it_font fw-medium mb-0">Balancing clinicals, lectures, and actually understanding complex concepts feels impossible. There's just not enough hours in the day.</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4 col-lg-4 col-xl-4">
                        <div className="ns_info_card blur_layer">
                            <span className="ns_info_icon">
                                <img src="/assets2/images/white-file-icon.svg" alt="Information" />
                            </span>
                            <div className="ns_info_detail">
                                <h3 className="it_font fw-medium heading_clr">Information Overload</h3>
                                <p className="it_font fw-medium mb-0">Textbooks are dense, lectures move fast, and you're expected to absorb everything. Your notes are a mess and you're not sure what's important.</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4 col-lg-4 col-xl-4">
                        <div className="ns_info_card">
                            <span className="ns_info_icon">
                                <img src="/assets2/images/white-exclamation-icon.svg" alt="Crisis" />
                            </span>
                            <div className="ns_info_detail">
                                <h3 className="it_font fw-medium heading_clr">Clinical Confidence Crisis</h3>
                                <p className="it_font fw-medium mb-0">You question every decision in clinicals because you're not sure if you truly understand the material or just memorizeit for tests.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}