"use client"

export default function WebsiteFaqSection() {
    return (
        <section className="faqs_section">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-12">
                        <div className="sub_heading vstack align-items-center">
                            <h2 className="os_font fw-medium text-center heading_clr w-100">Frequently Asked Questions</h2>
                            <p className="it_font fw-medium text-center text_clr mb-0 w-100" style={{ maxWidth: 627 }}>Find quick answers to the questions we hear most, helping you make confident, informed decisions every step of the way.</p>
                        </div>
                        <div className="faqs_wrapper">
                            <div className="row g-4">
                                <div className="col-md-6">
                                    <div className="accordion" id="faqsAccordion">
                                        <div className="accordion-item">
                                            <h2 className="accordion-header">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="false" aria-controls="collapseOne">
                                                    Is Nursify AI accurate for nursing content?
                                                </button>
                                            </h2>
                                            <div id="collapseOne" className="accordion-collapse collapse" data-bs-parent="#faqsAccordion">
                                                <div className="accordion-body">
                                                    <p>Absolutely! Unlike generic AI tools, Nursify was built specifically for nursing education. Our AI models were trained on nursing textbooks, evidence - based practices, and NCLEX standards to ensure medical accuracy.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
                                                    What if i don’t like it? Can I get a refund?
                                                </button>
                                            </h2>
                                            <div id="collapseTwo" className="accordion-collapse collapse" data-bs-parent="#faqsAccordion">
                                                <div className="accordion-body">
                                                    <p>We offer a 7-day free trial so you can thoroughly test Nursify before being charged. If you continue beyond the trial and still aren't satisfied, contact us within 30 days for a full refund.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseThree" aria-expanded="false" aria-controls="collapseThree">
                                                    Will this actually save me time studying?
                                                </button>
                                            </h2>
                                            <div id="collapseThree" className="accordion-collapse collapse" data-bs-parent="#faqsAccordion">
                                                <div className="accordion-body">
                                                    <p>Our users report saving 10-15 hours per week on average. Instead of struggling to organize materials or figure out what's important, Smart Summaries dramatically reduce the time spent creating study materials, while Calendar AI ensures you're always studying the right thing at the right time.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseFour" aria-expanded="false" aria-controls="collapseFour">
                                                    Will Nursify work for my specific nursing program?
                                                </button>
                                            </h2>
                                            <div id="collapseFour" className="accordion-collapse collapse" data-bs-parent="#faqsAccordion">
                                                <div className="accordion-body">
                                                    <p>Yes! Nursify works for all nursing programs – ADN, BSN, ABSN, LPN, MSN and more. It adapts to your specific curriculum and learning needs.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="accordion" id="faqsAccordion_2">
                                        <div className="accordion-item">
                                            <h2 className="accordion-header">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse_2_One" aria-expanded="false" aria-controls="collapse_2_One">
                                                    Is it considered cheating to use Nursify?
                                                </button>
                                            </h2>
                                            <div id="collapse_2_One" className="accordion-collapse collapse" data-bs-parent="#faqsAccordion_2">
                                                <div className="accordion-body">
                                                    <p>Not at all! Nursify is a study tool, just like flash cards or study guides. We don't do your assignments for you – we help you understand the material better so you can succeed on your own.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse_2_Two" aria-expanded="false" aria-controls="collapse_2_Two">
                                                    What types of files can I upload?
                                                </button>
                                            </h2>
                                            <div id="collapse_2_Two" className="accordion-collapse collapse" data-bs-parent="#faqsAccordion_2">
                                                <div className="accordion-body">
                                                    <p>Nursify accepts a wide variety of formats: PDFs, Word documents, PowerPoint presentations, audio recordings (MP3, WAV, M4A), images of handwritten notes (JPG, PNG), and more.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse_2_Three" aria-expanded="false" aria-controls="collapse_2_Three">
                                                    Can NursifyAI help me prepare for the NCLEX?
                                                </button>
                                            </h2>
                                            <div id="collapse_2_Three" className="accordion-collapse collapse" data-bs-parent="#faqsAccordion_2">
                                                <div className="accordion-body">
                                                    <p>Yes! Clinical AI includes NCLEX-style questions with detailed rationales, and Calendar AI can create personalized study plans. Our AI understands NCLEX question patterns and can generate practice questions from your materials.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse_2_Four" aria-expanded="false" aria-controls="collapse_2_Four">
                                                    Is my data secure and private?
                                                </button>
                                            </h2>
                                            <div id="collapse_2_Four" className="accordion-collapse collapse" data-bs-parent="#faqsAccordion_2">
                                                <div className="accordion-body">
                                                    <p>Absolutely! We use enterprise-grade encryption, comply with FERPA, and never share your data. You can delete your data anytime.</p>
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


    )
}