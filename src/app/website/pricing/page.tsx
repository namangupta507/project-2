"use client"

export default function Page() {
    return (
        <>
            <div>
                <section className="plan_section mt-5">
                    <div className="container-fluid">
                        <div className="row">
                            <div className="col-12">
                                <div className="sub_heading vstack align-items-center">
                                    <h2 className="os_font fw-medium text-center heading_clr w-100">Simple, Transparent Pricing</h2>
                                    <p className="it_font fw-medium text-center text_clr mb-0 w-100" style={{ maxWidth: 542 }}>All plans include full access to every feature. No hidden upgrades or paywalls.</p>
                                </div>
                                <div className="plans_wrapper hstack justify-content-center flex-wrap row-gap-5">
                                    <div className="plan_card normal_plan">
                                        <h3 className="fs-4 fw-semibold it_font">Monthly Fees</h3>
                                        <p className="fs-14 fw-medium it_font mb-0">Perfect for short-term needs. Pause anytime during breaks.</p>
                                        <div className="plan_amount_blk">
                                            <h4 className="it_font mb-0">$20.0 <span>per month</span></h4>
                                        </div>
                                        <ul className="list-unstyled mb-0">
                                            <li>AI flashcard generator from any content</li>
                                            <li>Instant quiz maker from notes</li>
                                            <li>Live lecture transcription &amp; summaries</li>
                                            <li>24/7 AI tutor for any question</li>
                                            <li>Clinical charting practice with AI feedback</li>
                                            <li>Educational video generator</li>
                                            <li>Audio Recap &amp; peer network</li>
                                            <li>Lower upfront cost &amp; flexibility</li>
                                        </ul>
                                    </div>
                                    <div className="plan_card popular_plan">
                                        <span className="popular_badge">Most Popular</span>
                                        <h3 className="fs-4 fw-semibold it_font">Yearly Fees</h3>
                                        <p className="fs-14 fw-medium it_font mb-0">Best value for serious students. Less than $16.60/month.</p>
                                        <div className="plan_amount_blk">
                                            <h4 className="it_font mb-0">$199.0 <span>per month</span></h4>
                                        </div>
                                        <ul className="list-unstyled mb-0">
                                            <li>AI flashcard generator from any content</li>
                                            <li>Instant quiz maker from notes</li>
                                            <li>Live lecture transcription &amp; summaries</li>
                                            <li>24/7 AI tutor for any question</li>
                                            <li>Clinical charting practice with AI feedback</li>
                                            <li>Educational video generator</li>
                                            <li>Priority support &amp; faster processing</li>
                                            <li>Save $41 vs monthly billing</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="ns_hard_section">
                    <div className="container">
                        <div className="row gy-3">
                            <div className="col-12 mb-4 mb-sm-5">
                                <div className="sub_heading">
                                    <h2 className="os_font fw-medium heading_clr w-100 mx-auto text-center" style={{ maxWidth: 670 }}>What's Included in Every Plan</h2>
                                    <p className="it_font fw-medium text_clr mb-0 w-100 mx-auto text-center" style={{ maxWidth: 598 }}>Unlike other platforms, we don't gate features behind expensive tiers. Every plan gives you full access to our complete AI suite.</p>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="ns_info_card">
                                    <span className="ns_info_icon">
                                        <i className="hgi hgi-stroke hgi-google-doc fs-2 text-white" />
                                    </span>
                                    <div className="ns_info_detail mt-3">
                                        <h3 className="it_font fw-medium heading_clr">Notes AI</h3>
                                        <ul className="mb-0">
                                            <li>Live lecture transcription &amp; summarization</li>
                                            <li>Smart PDF &amp; textbook processing</li>
                                            <li>Auto-generated flashcards &amp; quizzes</li>
                                            <li>Handwritten note digitization</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="ns_info_card blur_layer">
                                    <span className="ns_info_icon">
                                        <i className="hgi hgi-stroke hgi-calendar-02 fs-2 text-white" />
                                    </span>
                                    <div className="ns_info_detail mt-3">
                                        <h3 className="it_font fw-medium heading_clr">Calendar AI</h3>
                                        <ul className="mb-0">
                                            <li>Personalized study plans</li>
                                            <li>Adaptive learning algorithms</li>
                                            <li>Progress tracking &amp; analytics</li>
                                            <li>Exam preparation strategies</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="ns_info_card">
                                    <span className="ns_info_icon">
                                        <i className="hgi hgi-stroke hgi-doctor-01 fs-2 text-white" />
                                    </span>
                                    <div className="ns_info_detail mt-3">
                                        <h3 className="it_font fw-medium heading_clr">Clinical AI</h3>
                                        <ul className="mb-0">
                                            <li>Interactive patient case studies</li>
                                            <li>SOAP note practice &amp; feedback</li>
                                            <li>NCLEX-style question drills</li>
                                            <li>Clinical reasoning development</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="ns_info_card">
                                    <span className="ns_info_icon">
                                        <i className="hgi hgi-stroke hgi-teacher fs-2 text-white" />
                                    </span>
                                    <div className="ns_info_detail mt-3">
                                        <h3 className="it_font fw-medium heading_clr">Tutor AI</h3>
                                        <ul className="mb-0">
                                            <li>24/7 conversational AI tutor</li>
                                            <li>Detailed explanations &amp; feedback</li>
                                            <li>Communication skill development</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="ns_info_card blur_layer">
                                    <span className="ns_info_icon">
                                        <i className="hgi hgi-stroke hgi-ai-user fs-2 text-white" />
                                    </span>
                                    <div className="ns_info_detail mt-3">
                                        <h3 className="it_font fw-medium heading_clr">Connect AI</h3>
                                        <ul className="mb-0">
                                            <li>Ask doubts</li>
                                            <li>Peer study</li>
                                            <li>Share Knowledge</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="ns_info_card">
                                    <span className="ns_info_icon">
                                        <i className="hgi hgi-stroke hgi-customer-support fs-2 text-white" />
                                    </span>
                                    <div className="ns_info_detail mt-3">
                                        <h3 className="it_font fw-medium heading_clr">Premium Support</h3>
                                        <ul className="mb-0">
                                            <li>Priority email support</li>
                                            <li>Video tutorials &amp; guides</li>
                                            <li>Regular content updates</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="faqs_section">
                    <div className="container-fluid">
                        <div className="row">
                            <div className="col-12">
                                <div className="sub_heading vstack align-items-center">
                                    <h2 className="os_font fw-medium text-center heading_clr w-100">Pricing Questions &amp; Answers</h2>
                                </div>
                                <div className="faqs_wrapper">
                                    <div className="row g-4">
                                        <div className="col-md-12">
                                            <div className="accordion" id="pricefaqsAccordion">
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="false" aria-controls="collapseOne">
                                                            What happens after my free trial ends?
                                                        </button>
                                                    </h2>
                                                    <div id="collapseOne" className="accordion-collapse collapse" data-bs-parent="#pricefaqsAccordion">
                                                        <div className="accordion-body">
                                                            <p>After your 7-day free trial, you'll be automatically enrolled in the monthly plan ($20/month) unless you cancel. You can cancel anytime during the trial period and won't be charged.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
                                                            Can I pause my subscription during breaks?
                                                        </button>
                                                    </h2>
                                                    <div id="collapseTwo" className="accordion-collapse collapse" data-bs-parent="#pricefaqsAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! We understand nursing school has breaks between semesters. You can pause your subscription for up to 3 months without losing your data or study progress. Just contact our support team when you're ready to pause or resume.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseThree" aria-expanded="false" aria-controls="collapseThree">
                                                            Are there any usage limits or restrictions?
                                                        </button>
                                                    </h2>
                                                    <div id="collapseThree" className="accordion-collapse collapse" data-bs-parent="#pricefaqsAccordion">
                                                        <div className="accordion-body">
                                                            <p>No! Unlike many AI tools, we don't impose limits on how much you can use Nursify. Generate unlimited study materials, ask unlimited questions, and access all features without restrictions. We built Nursify to support your learning, not limit it.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseFour" aria-expanded="false" aria-controls="collapseFour">
                                                            Do you offer student discounts?
                                                        </button>
                                                    </h2>
                                                    <div id="collapseFour" className="accordion-collapse collapse" data-bs-parent="#pricefaqsAccordion">
                                                        <div className="accordion-body">
                                                            <p>Our pricing is already designed specifically for students! At $20/month (or $16.58/month annually), we've kept costs lower than a single nursing textbook. We occasionally offer special promotions - follow us on social media for updates.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseFive" aria-expanded="false" aria-controls="collapseFive">
                                                            What payment methods do you accept?
                                                        </button>
                                                    </h2>
                                                    <div id="collapseFive" className="accordion-collapse collapse" data-bs-parent="#pricefaqsAccordion">
                                                        <div className="accordion-body">
                                                            <p>We accept all major credit cards (Visa, Mastercard, American Express, Discover) and many others. All payments are processed securely through Stripe, and we never store your payment information on our servers.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseSix" aria-expanded="false" aria-controls="collapseSix">
                                                            Can I upgrade or downgrade my plan anytime?
                                                        </button>
                                                    </h2>
                                                    <div id="collapseSix" className="accordion-collapse collapse" data-bs-parent="#pricefaqsAccordion">
                                                        <div className="accordion-body">
                                                            <p>Absolutely! You can switch between monthly and yearly plans at any time. When upgrading to yearly, you'll receive a prorated discount. When switching to monthly, the change takes effect at your next billing cycle.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseSeven" aria-expanded="false" aria-controls="collapseSeven">
                                                            Is there a money-back guarantee?
                                                        </button>
                                                    </h2>
                                                    <div id="collapseSeven" className="accordion-collapse collapse" data-bs-parent="#pricefaqsAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! We offer a 30-day money-back guarantee on all paid plans. If you're not satisfied within 30 days of your first payment, contact our support team and we'll provide a full refund, no questions asked.</p>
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
                <section className="join_section">
                    <div className="container">
                        <div className="row gy-3">
                            <div className="col-12 mb-4 mb-sm-5">
                                <div className="sub_heading">
                                    <h2 className="os_font fw-medium heading_clr w-100 mx-auto text-center">Join 24,000+ Successful Nursing Students</h2>
                                    <p className="it_font fw-medium text_clr mb-0 w-100 mx-auto text-center" style={{ maxWidth: 698 }}>Students from leading nursing programs trust Nursify to accelerate their learning and boost their confidence.</p>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="text-center">
                                    <h3 className="fs-1 text-primary os_font fw-bold">97%</h3>
                                    <p className="fs-5 it_font fw-medium mb-0">Report improved study efficiency</p>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="text-center">
                                    <h3 className="fs-1 text-primary os_font fw-bold">15hrs</h3>
                                    <p className="fs-5 it_font fw-medium mb-0">Average time saved per week</p>
                                </div>
                            </div>
                            <div className="col-md-4 col-lg-4 col-xl-4">
                                <div className="text-center">
                                    <h3 className="fs-1 text-primary os_font fw-bold">89%</h3>
                                    <p className="fs-5 it_font fw-medium mb-0">See grade improvements within 30 days</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="cta_section">
                    <div className="container">
                        <div className="row gy-4">
                            <div className="col-lg-6">
                                <div className="sub_heading pt-md-5">
                                    <h2 className="os_font fw-medium heading_clr w-100" style={{ maxWidth: 470 }}>Ready to Transform Your Nursing School Experience?</h2>
                                    <p className="it_font fw-medium text_clr mb-0 w-100" style={{ maxWidth: 477 }}>Join 24,000+ nursing students who are studying smarter, not harder. Your 7-day free trial gives you full access to every feature.</p>
                                </div>
                                <div className="hstack justify-content-center justify-content-lg-start gap-2 mt-4">
                                    <button className="primary_btn fw-semibold">Start Your Free Trial Today</button>
                                </div>
                            </div>
                            <div className="col-lg-6">
                                <div className="cta_img">
                                    <img src="/assets2/images/cta-img-frame.png" alt="CTA" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

        </>
    )
}