"use client"

export default function Page() {
    return (

        <>
            <div>
                <section className="faqs_section">
                    <div className="container-fluid">
                        <div className="row">
                            <div className="col-12">
                                <div className="sub_heading vstack align-items-center">
                                    <h2 className="os_font fw-medium text-center heading_clr w-100">Frequently Asked Questions</h2>
                                    <p className="it_font fw-medium text-center text_clr mb-0 w-100" style={{ maxWidth: 627 }}>Everything you need to know about Nursify AI, our features, and how we help nursing students succeed.</p>
                                    <div className="hstack justify-content-center gap-3 flex-wrap mt-4">
                                        <a href="#!" className="primary_btn">Still have questions?</a>
                                        <a href="#!" className="outline_btn">Start Free Trial</a>
                                    </div>
                                </div>
                                <div className="sub_heading vstack align-items-center mt-5">
                                    <h2 className="os_font fw-medium text-center heading_clr w-100 mb-2 fs-3">Find Your Answer</h2>
                                    <p className="it_font fw-medium text-center text_clr mb-0 w-100" style={{ maxWidth: 627 }}>Browse by category or use Ctrl+F to search for specific topics.</p>
                                </div>
                                <div className="faqs_wrapper mt-5">
                                    <div className="row gy-5">
                                        <div className="col-md-12">
                                            <div className="hstack gap-3 mb-4">
                                                <i className="hgi hgi-stroke hgi-start-up-02 text-primary fs-2" />
                                                <h3 className="it_font fw-semibold heading_clr mb-0">Getting Started</h3>
                                            </div>
                                            <div className="accordion" id="gettingStartedAccordion">
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#GettingOne" aria-expanded="false" aria-controls="GettingOne">
                                                            How do I get started with Nursify AI?
                                                        </button>
                                                    </h2>
                                                    <div id="GettingOne" className="accordion-collapse collapse" data-bs-parent="#gettingStartedAccordion">
                                                        <div className="accordion-body">
                                                            <p>Getting started is simple! Click "Start Free Trial" and create your account with just your email. Once you’re in, you can immediately start uploading your lecture notes, textbooks, or recordings to begin generating study materials.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#GettingTwo" aria-expanded="false" aria-controls="GettingTwo">
                                                            What do I need to use Nursify AI?
                                                        </button>
                                                    </h2>
                                                    <div id="GettingTwo" className="accordion-collapse collapse" data-bs-parent="#gettingStartedAccordion">
                                                        <div className="accordion-body">
                                                            <p>All you need is an internet connection and a web browser! Nursify works on any device - computer, tablet, or phone. You can upload PDFs, images, audio recordings, or even handwritten notes. No special software or apps required.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#GettingThree" aria-expanded="false" aria-controls="GettingThree">
                                                            Can I use Nursify on my phone or tablet?
                                                        </button>
                                                    </h2>
                                                    <div id="GettingThree" className="accordion-collapse collapse" data-bs-parent="#gettingStartedAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! Nursify AI is fully optimized for mobile devices. You can access all features from your phone or tablet, including recording lectures, asking questions to Tutor AI, and reviewing study materials on the go.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#GettingFour" aria-expanded="false" aria-controls="GettingFour">
                                                            How long does it take to process my materials?
                                                        </button>
                                                    </h2>
                                                    <div id="GettingFour" className="accordion-collapse collapse" data-bs-parent="#gettingStartedAccordion">
                                                        <div className="accordion-body">
                                                            <p>Most materials are processed within 1–3 minutes! Short recordings and PDFs process in under a minute, while longer lectures (60+ minutes) may take 3–5 minutes. You’ll receive a notification when your materials are ready.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-12">
                                            <div className="hstack gap-3 mb-4">
                                                <i className="hgi hgi-stroke hgi-dashboard-circle-settings text-primary fs-2" />
                                                <h3 className="it_font fw-semibold heading_clr mb-0">Features &amp; Functionality</h3>
                                            </div>
                                            <div className="accordion" id="FeatFunAccordion">
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#FeaturesOne" aria-expanded="false" aria-controls="FeaturesOne">
                                                            Is Nursify AI accurate for nursing content?
                                                        </button>
                                                    </h2>
                                                    <div id="FeaturesOne" className="accordion-collapse collapse" data-bs-parent="#FeatFunAccordion">
                                                        <div className="accordion-body">
                                                            <p>Absolutely! Unlike generic AI tools, Nursify was built specifically for nursing education. Our AI models were trained on nursing textbooks, NCLEX materials, and clinical guidelines, then validated by nursing faculty. We’re constantly updating our knowledge base to stay current.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#FeaturesTwo" aria-expanded="false" aria-controls="FeaturesTwo">
                                                            What types of files can I upload?
                                                        </button>
                                                    </h2>
                                                    <div id="FeaturesTwo" className="accordion-collapse collapse" data-bs-parent="#FeatFunAccordion">
                                                        <div className="accordion-body">
                                                            <p>Nursify accepts a wide variety of formats: PDFs, Word documents, PowerPoint presentations, audio recordings (MP3, WAV, M4A), images of handwritten notes (JPG, PNG), and more.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#FeaturesThree" aria-expanded="false" aria-controls="FeaturesThree">
                                                            How does the live lecture transcription work?
                                                        </button>
                                                    </h2>
                                                    <div id="FeaturesThree" className="accordion-collapse collapse" data-bs-parent="#FeatFunAccordion">
                                                        <div className="accordion-body">
                                                            <p>Simply start recording during your lecture using our web interface. Nursify will transcribe the audio in real-time, identify key concepts, and create organized notes automatically.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#FeaturesFour" aria-expanded="false" aria-controls="FeaturesFour">
                                                            Can Nursify help me prepare for the NCLEX?
                                                        </button>
                                                    </h2>
                                                    <div id="FeaturesFour" className="accordion-collapse collapse" data-bs-parent="#FeatFunAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! Clinical AI includes NCLEX-style questions with detailed rationales, and Calendar AI can create personalized study plans. Our AI understands NCLEX question patterns and can generate practice questions from your materials.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#FeaturesFive" aria-expanded="false" aria-controls="FeaturesFive">
                                                            Does Nursify work with my specific nursing program?
                                                        </button>
                                                    </h2>
                                                    <div id="FeaturesFive" className="accordion-collapse collapse" data-bs-parent="#FeatFunAccordion">
                                                        <div className="accordion-body">
                                                            <p>Absolutely! Nursify adapts to any nursing program—ADN, BSN, ABSN, LPN, MSN, and more—by analyzing your uploads and tailoring content.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#FeaturesSix" aria-expanded="false" aria-controls="FeaturesSix">
                                                            Can I study with friends using Nursify?
                                                        </button>
                                                    </h2>
                                                    <div id="FeaturesSix" className="accordion-collapse collapse" data-bs-parent="#FeatFunAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! Connect AI helps you find study partners and collaborate. You can share study materials, ask questions in group chats, and even work together on practice cases.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-12">
                                            <div className="hstack gap-3 mb-4">
                                                <i className="hgi hgi-stroke hgi-students text-primary fs-2" />
                                                <h3 className="it_font fw-semibold heading_clr mb-0">Academic &amp; Ethical Questions</h3>
                                            </div>
                                            <div className="accordion" id="AcademicAccordion">
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#AcademicOne" aria-expanded="false" aria-controls="AcademicOne">
                                                            Is it considered cheating to use Nursify?
                                                        </button>
                                                    </h2>
                                                    <div id="AcademicOne" className="accordion-collapse collapse" data-bs-parent="#AcademicAccordion">
                                                        <div className="accordion-body">
                                                            <p>Not at all! Nursify is a study tool, just like flashcards or textbooks. We don’t do your assignments or provide test answers. Many nursing professors actually recommend it.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#AcademicTwo" aria-expanded="false" aria-controls="AcademicTwo">
                                                            Should I tell my professors I'm using Nursify?
                                                        </button>
                                                    </h2>
                                                    <div id="AcademicTwo" className="accordion-collapse collapse" data-bs-parent="#AcademicAccordion">
                                                        <div className="accordion-body">
                                                            <p>You’re welcome to! Many professors appreciate students who take initiative. Nursify enhances your learning; it doesn’t replace classes or participation.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#AcademicThree" aria-expanded="false" aria-controls="AcademicThree">
                                                            Can I use Nursify-generated content in my assignments?
                                                        </button>
                                                    </h2>
                                                    <div id="AcademicThree" className="accordion-collapse collapse" data-bs-parent="#AcademicAccordion">
                                                        <div className="accordion-body">
                                                            <p>Use Nursify to understand concepts, then write assignments in your own words. Always follow your school’s integrity policies and cite sources appropriately.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#AcademicFour" aria-expanded="false" aria-controls="AcademicFour">
                                                            Does Nursify store my school's copyrighted materials?
                                                        </button>
                                                    </h2>
                                                    <div id="AcademicFour" className="accordion-collapse collapse" data-bs-parent="#AcademicAccordion">
                                                        <div className="accordion-body">
                                                            <p>No, we respect intellectual property. Your uploaded materials remain private to your account and are only used to enhance your learning experience.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-12">
                                            <div className="hstack gap-3 mb-4">
                                                <i className="hgi hgi-stroke hgi-customer-service-01 text-primary fs-2" />
                                                <h3 className="it_font fw-semibold heading_clr mb-0">Technical Support</h3>
                                            </div>
                                            <div className="accordion" id="TechnicalAccordion">
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#TechnicalOne" aria-expanded="false" aria-controls="TechnicalOne">
                                                            What if Nursify AI gives me incorrect information?
                                                        </button>
                                                    </h2>
                                                    <div id="TechnicalOne" className="accordion-collapse collapse" data-bs-parent="#TechnicalAccordion">
                                                        <div className="accordion-body">
                                                            <p>Always verify important info with textbooks or professors. If you see errors, report them—feedback helps improve our AI models.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#TechnicalTwo" aria-expanded="false" aria-controls="TechnicalTwo">
                                                            Why is my content taking longer to process than usual?
                                                        </button>
                                                    </h2>
                                                    <div id="TechnicalTwo" className="accordion-collapse collapse" data-bs-parent="#TechnicalAccordion">
                                                        <div className="accordion-body">
                                                            <p>Large or complex files may take longer. During peak study times, slight delays may occur. If it takes over 10 minutes, refresh or contact support.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#TechnicalThree" aria-expanded="false" aria-controls="TechnicalThree">
                                                            Can I download my study materials?
                                                        </button>
                                                    </h2>
                                                    <div id="TechnicalThree" className="accordion-collapse collapse" data-bs-parent="#TechnicalAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! Export notes, flashcards, and study guides as PDFs or text files. They remain accessible even if you cancel your subscription.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#TechnicalFour" aria-expanded="false" aria-controls="TechnicalFour">
                                                            Is my data secure and private?
                                                        </button>
                                                    </h2>
                                                    <div id="TechnicalFour" className="accordion-collapse collapse" data-bs-parent="#TechnicalAccordion">
                                                        <div className="accordion-body">
                                                            <p>Absolutely! We use enterprise-grade encryption, comply with FERPA, and never share your data. You can delete your data anytime.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#TechnicalFive" aria-expanded="false" aria-controls="TechnicalFive">
                                                            What if I can’t access Nursify during an important study session?
                                                        </button>
                                                    </h2>
                                                    <div id="TechnicalFive" className="accordion-collapse collapse" data-bs-parent="#TechnicalAccordion">
                                                        <div className="accordion-body">
                                                            <p>We maintain 99.9% uptime. If issues occur, refresh or switch devices. Download key study materials in advance for backup.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-12">
                                            <div className="hstack gap-3 mb-4">
                                                <i className="hgi hgi-stroke hgi-computer-dollar text-primary fs-2" />
                                                <h3 className="it_font fw-semibold heading_clr mb-0">Pricing &amp; Billing</h3>
                                            </div>
                                            <div className="accordion" id="BillingAccordion">
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#BillingOne" aria-expanded="false" aria-controls="BillingOne">
                                                            What happens after my free trial ends?
                                                        </button>
                                                    </h2>
                                                    <div id="BillingOne" className="accordion-collapse collapse" data-bs-parent="#BillingAccordion">
                                                        <div className="accordion-body">
                                                            <p>After your 7-day trial, you’ll be enrolled in the monthly plan ($20/month) unless you cancel. Email reminders are sent before the trial ends.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#BillingTwo" aria-expanded="false" aria-controls="BillingTwo">
                                                            Can I pause my subscription during school breaks?
                                                        </button>
                                                    </h2>
                                                    <div id="BillingTwo" className="accordion-collapse collapse" data-bs-parent="#BillingAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! You can pause for up to 3 months without losing data or progress. Perfect for summer or semester breaks.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#BillingThree" aria-expanded="false" aria-controls="BillingThree">
                                                            Are there any hidden fees or usage limits?
                                                        </button>
                                                    </h2>
                                                    <div id="BillingThree" className="accordion-collapse collapse" data-bs-parent="#BillingAccordion">
                                                        <div className="accordion-body">
                                                            <p>No hidden fees. Generate unlimited study materials, ask unlimited questions, and upload as many files as you need.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#BillingFour" aria-expanded="false" aria-controls="BillingFour">
                                                            Do you offer refunds?
                                                        </button>
                                                    </h2>
                                                    <div id="BillingFour" className="accordion-collapse collapse" data-bs-parent="#BillingAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! 30-day money-back guarantee on all paid plans. If you’re not satisfied, we’ll refund you—no questions asked.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#BillingFive" aria-expanded="false" aria-controls="BillingFive">
                                                            Can I share my account with classmates?
                                                        </button>
                                                    </h2>
                                                    <div id="BillingFive" className="accordion-collapse collapse" data-bs-parent="#BillingAccordion">
                                                        <div className="accordion-body">
                                                            <p>Accounts are individual. Sharing violates terms of service and affects personalization. Group discounts are available for study groups.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-12">
                                            <div className="hstack gap-3 mb-4">
                                                <i className="hgi hgi-stroke hgi-payment-success-02 text-primary fs-2" />
                                                <h3 className="it_font fw-semibold heading_clr mb-0">Success &amp; Results</h3>
                                            </div>
                                            <div className="accordion" id="SuccessAccordion">
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#SuccessOne" aria-expanded="false" aria-controls="SuccessOne">
                                                            How quickly will I see results?
                                                        </button>
                                                    </h2>
                                                    <div id="SuccessOne" className="accordion-collapse collapse" data-bs-parent="#SuccessAccordion">
                                                        <div className="accordion-body">
                                                            <p>Most students notice improvements in the first week, with grade improvements in 2–4 weeks of consistent use.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#SuccessTwo" aria-expanded="false" aria-controls="SuccessTwo">
                                                            Will Nursify actually save me time studying?
                                                        </button>
                                                    </h2>
                                                    <div id="SuccessTwo" className="accordion-collapse collapse" data-bs-parent="#SuccessAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! Students save 10–15 hours per week. Features like Live Notes and Smart Summaries remove the need for manual transcription.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#SuccessThree" aria-expanded="false" aria-controls="SuccessThree">
                                                            Can Nursify help if I’m struggling academically?
                                                        </button>
                                                    </h2>
                                                    <div id="SuccessThree" className="accordion-collapse collapse" data-bs-parent="#SuccessAccordion">
                                                        <div className="accordion-body">
                                                            <p>Yes! Calendar AI and Tutor AI help focus on weak areas. Consistency is key.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="accordion-item">
                                                    <h2 className="accordion-header">
                                                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#SuccessFour" aria-expanded="false" aria-controls="SuccessFour">
                                                            What if I’m already doing well in school?
                                                        </button>
                                                    </h2>
                                                    <div id="SuccessFour" className="accordion-collapse collapse" data-bs-parent="#SuccessAccordion">
                                                        <div className="accordion-body">
                                                            <p>High achievers use Nursify to maintain performance with less stress and deepen clinical application skills.</p>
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
            </div>


        </>
    )
}