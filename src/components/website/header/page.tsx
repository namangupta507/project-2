"use client"

import Link from "next/link"

export default function WebsiteHeader() {
    return (
        <header>
            <nav className="navbar navbar-expand-lg">
                <div className="container">
                    <a className="navbar-brand" href="#"><img src="/assets2/images/nursify-logo.svg" alt="Nursify" /></a>
                    <button className="navbar-toggler" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasNavbar" aria-controls="offcanvasNavbar" aria-label="Toggle navigation">
                        <span className="navbar-toggler-icon" />
                    </button>
                    <div className="offcanvas offcanvas-end" tabIndex={-1} id="offcanvasNavbar" aria-labelledby="offcanvasNavbarLabel">
                        <div className="offcanvas-header mb-4">
                            <h5 className="offcanvas-title" id="offcanvasNavbarLabel"><img src="/assets2/images/nursify-logo.svg" alt="Nursify" /></h5>
                            <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close" />
                        </div>
                        <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <Link className="nav-link fw-medium active" aria-current="page" href="/website">Home</Link>
                            </li>
                            {/* <li className="nav-item">
                                <a className="nav-link fw-medium" href="#">Services</a>
                            </li> */}
                            <li className="nav-item">
                                <Link className="nav-link fw-medium" href="/website/pricing">Pricing</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link fw-medium" href="/website/faqs">Faq’s</Link>
                            </li>
                        </ul>
                        <div className="header_actions hstack">
                            <Link href={'/login'} className="header_profile_btn"><img src="/assets2/images/user-outline-icon.svg" alt="user" /></Link>
                            <Link href={'/login'} className="primary_btn">Get Started</Link>
                        </div>
                    </div>
                </div>
            </nav>
        </header>


    )
}