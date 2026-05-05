"use client"

import { useRouter } from "next/navigation"

export default function WebsiteCtaSection() {
    const router = useRouter()
    return (
        <section className="cta_section">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-lg-6">
                        <div className="sub_heading pt-md-5">
                            <h2 className="os_font fw-medium heading_clr w-100" style={{ maxWidth: 470 }}>Ready to Transform Your Nursing School Experience?</h2>
                            <p className="it_font fw-medium text_clr mb-0 w-100" style={{ maxWidth: 477 }}>Join 24,000+ nursing students who are studying smarter, not harder. Your 7-day free trial gives you full access to every feature.</p>
                        </div>
                        {/* <div className="hstack justify-content-center justify-content-lg-start gap-2 mt-4">
                            <button className="primary_btn fw-semibold" onClick={() => router.push('/login')}>Start Your Free Trial Today</button>
                        </div> */}
                    </div>
                    <div className="col-lg-6">
                        <div className="cta_img">
                            <img src="/assets2/images/cta-img-frame.png" alt="CTA" />
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}