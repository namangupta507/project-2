import Link from "next/link";

export default function Page() {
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
                                    <div className="common-outer-card position-relative h-100">
                                        <div className="mb-20">
                                            <p className="text-clr fw-medium mb-12">Step <span className="text-primary">1</span> of 3</p>
                                            <h2 className="fs-5 fw-semibold heading-clr mb-0">How would you like to create your Audio Recap?</h2>
                                        </div>
                                        <div className="row row-cols-1 row-cols-sm-2 row-cols-xxl-3 g-2 g-sm-4">
                                            <div className="col">
                                                <Link href="/dashboard/audio-recap/generate-audio-recap/step-one" className="grid_card common-outer-card position-relative h-100">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-task-01 text-primary" />
                                                    </span>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create from Materials</h3>
                                                </Link>
                                            </div>
                                            <div className="col">
                                                <Link href="/dashboard/audio-recap/generate-audio-recap/topics" className="grid_card common-outer-card position-relative h-100">
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <i className="hgi hgi-stroke hgi-idea text-primary" />
                                                    </span>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create from Topics</h3>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 h-100">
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