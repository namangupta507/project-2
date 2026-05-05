"use client"

export default function WebsietTrustedSection() {
    return (
        <section className="trusted_by_section">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-12">
                        <div className="sub_heading vstack align-items-center">
                            <h2 className="os_font fw-medium text-center heading_clr w-100" style={{ maxWidth: 605 }}>Trusted by students <br />from leading nursing schools</h2>
                            <p className="it_font fw-medium text-center text_clr mb-0 w-100" style={{ maxWidth: 573 }}>Proudly supporting future healthcare heroes from top institutions nationwide, empowering them to excel confidently.</p>
                        </div>
                        <div className="trusted_brands">
                            <img src="/assets2/images/trusted-brands.png" alt="trusted" />
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}