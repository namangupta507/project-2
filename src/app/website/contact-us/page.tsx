"use client"

export default function Page() {
    return (
        <section className="contact_section">
            <div className="container">
                <div className="row g-2 g-sm-4">
                    <div className="col-12">
                        <div className="sub_heading">
                            <h1 className="os_font fw-medium text-center heading_clr mb-1 w-100">Get in Touch</h1>
                            <p className="it_font fw-medium text_clr text-center mb-0 w-100 mx-auto" style={{ maxWidth: 530 }}>We're here to help! Whether you have questions, need support, or want to share feedback, our team is ready to assist you.</p>
                        </div>
                    </div>
                    <div className="col-lg-12">
                        <div className="notes_wrapper contact_info_wrapper h-auto mt-4 mt-sm-5">
                            <div className="notes_content_blk">
                                <h3 className="it_font fw-medium heading_clr">Office Information</h3>
                                <p className="it_font fw-medium text_clr mb-0">We Welcome You to Visit Our Office and Connect With Our Team in Person</p>
                                <ul className="list-unstyled mb-0">
                                    <li className="notes_content_li d-flex">
                                        <div className="notes_content_icon">
                                            <img src="/assets2/images/circle-location-icon.svg" alt="icon" />
                                        </div>
                                        <div className="notes_content_text">
                                            <h4 className="fs-6 it_font fw-medium">Address</h4>
                                            <p className="fs-14 it_font text_clr mb-0">2125 Biscayne BLVD, STE 204 #23187 Miami, FL. 33137</p>
                                        </div>
                                    </li>
                                    <li className="notes_content_li d-flex">
                                        <div className="notes_content_icon">
                                            <img src="/assets2/images/circle-email-icon.svg" alt="icon" />
                                        </div>
                                        <div className="notes_content_text">
                                            <h4 className="fs-6 it_font fw-medium">General Email</h4>
                                            <a href="mailto:nursify@outlook.com" className="fs-14 it_font text-primary text-decoration-underline mb-0">info@nursifyai.com</a>
                                        </div>
                                    </li>
                                    <li className="notes_content_li d-flex">
                                        <div className="notes_content_icon">
                                            <img src="/assets2/images/circle-clock-icon.svg" alt="icon" />
                                        </div>
                                        <div className="notes_content_text">
                                            <h4 className="fs-6 it_font fw-medium">Response Time</h4>
                                            <p className="fs-14 it_font text_clr mb-0">Within 24 hours</p>
                                        </div>
                                    </li>
                                </ul>
                                <div className="hstack justify-content-between flex-wrap gap-3 mt-3 mt-md-5">
                                    <h3 className="it_font fw-medium heading_clr mb-0">Follow Us</h3>
                                    <ul className="list-unstyled follow-social-link hstack flex-wrap flex-row gap-3 my-0">
                                        <li>
                                            <a href="https://www.tiktok.com/@nursifyai">
                                                <svg width={16} height={19} viewBox="0 0 16 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M10.783 13.3219V5.39643C10.783 5.39643 11.6768 6.88648 14.9058 6.97508C15.0829 6.98313 15.2198 6.83815 15.2198 6.66901V4.4299C15.2198 4.26076 15.091 4.12383 14.9219 4.11578C12.4176 3.97886 11.2259 2.05386 11.1051 0.289955C11.097 0.128868 10.9521 0 10.791 0H8.23844C8.06934 0 7.93245 0.144981 7.93245 0.314122V12.9192C7.93245 14.2884 6.88564 15.4724 5.51675 15.5449C3.95459 15.6174 2.68232 14.2723 2.87558 12.6856C3.01247 11.5661 3.90628 10.6479 5.02556 10.4948C5.25102 10.4626 5.46843 10.4599 5.67779 10.4868C5.863 10.5029 6.02404 10.366 6.02404 10.1807V7.93355C6.02404 7.77246 5.90326 7.63554 5.74221 7.62748C5.42549 7.606 5.09803 7.61406 4.75983 7.65165C2.29581 7.93355 0.306884 9.92297 0.0331047 12.3876C-0.321198 15.6416 2.21529 18.3962 5.39596 18.3962C8.36727 18.3962 10.783 15.9879 10.783 13.0078" fill="#FF7426" />
                                                </svg>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="https://www.instagram.com/nursifyai/reels/">
                                                <svg width={17} height={17} viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M16.7811 4.05135V12.734C16.7811 14.965 14.9693 16.7853 12.7307 16.7853H4.05033C1.81178 16.7853 0 14.965 0 12.734V4.05135C0 1.81223 1.81178 0 4.05033 0H12.7307C14.9693 0 16.7811 1.81223 16.7811 4.05135ZM15.3397 4.3413C15.3397 2.73848 14.0433 1.44173 12.4409 1.44173H4.34021C2.74585 1.44173 1.44942 2.73848 1.44942 4.3413V12.444C1.44942 14.0388 2.74585 15.3355 4.34021 15.3355H12.4409C14.0433 15.3355 15.3397 14.0388 15.3397 12.444V4.3413Z" fill="#FF7426" />
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M12.7387 8.39258C12.7387 10.7847 10.7981 12.7339 8.39853 12.7339C6.00699 12.7339 4.05832 10.7847 4.05832 8.39258C4.05832 5.99237 6.00699 4.05127 8.39853 4.05127C10.7981 4.05127 12.7387 5.99237 12.7387 8.39258ZM11.2893 8.39258C11.2893 6.79781 9.9929 5.493 8.39853 5.493C6.80417 5.493 5.50774 6.79781 5.50774 8.39258C5.50774 9.98734 6.80417 11.2841 8.39853 11.2841C9.9929 11.2841 11.2893 9.98734 11.2893 8.39258Z" fill="#FF7426" />
                                                    <path d="M13.0287 4.62237C12.5536 4.62237 12.159 4.23585 12.159 3.76076C12.159 3.27762 12.5536 2.89111 13.0287 2.89111C13.5118 2.89111 13.8983 3.27762 13.8983 3.76076C13.8983 4.23585 13.5118 4.62237 13.0287 4.62237Z" fill="#FF7426" />
                                                </svg>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="https://www.youtube.com/@NursifyAI/shorts">
                                                <svg width={19} height={14} viewBox="0 0 19 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M18.7297 2.46463V11.0909C18.7297 12.4521 17.6185 13.5555 16.2577 13.5555H2.47206C1.11122 13.5555 0 12.4521 0 11.0909V2.46463C0 1.10345 1.11122 0 2.47206 0H16.2577C17.6185 0 18.7297 1.10345 18.7297 2.46463ZM11.5793 6.18575L7.74635 4.26881C7.30347 4.04329 6.78007 4.36547 6.78007 4.86484V8.69872C6.78007 9.19003 7.30347 9.51221 7.74635 9.29474L11.5793 7.3778C12.0705 7.12811 12.0705 6.42738 11.5793 6.18575Z" fill="#FF7426" />
                                                </svg>
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div className="notes_media_base">
                                <div className="quick_help_blk">
                                    <h3 className="it_font fw-medium heading_clr">Quick Help</h3>
                                    <p className="it_font fw-medium text_clr mb-0">Looking for quick answers? Check out these popular resources:</p>
                                    <div className="mt-4">
                                        <a href="#!" className="quick_links"><img src="/assets2/images/listing-icon.svg" alt="FAQ" /> Frequently Asked Questions</a>
                                        <a href="#!" className="quick_links"><img src="/assets2/images/video-icon.svg" alt="Video" /> Video Tutorial</a>
                                        <a href="#!" className="quick_links"><img src="/assets2/images/dollar-icon.svg" alt="Pricing" /> Pricing Information</a>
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