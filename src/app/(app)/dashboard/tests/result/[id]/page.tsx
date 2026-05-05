"use client"

import { baseURL, IMAGE_URL } from "@/src/lib/api";
import { GenerateCopyUrlTokenAPI } from "@/src/redux/actions/notes/copy-link/GenerateTokenAction";
import { GetTestAndQuizesResultApi } from "@/src/redux/actions/test-and-quizes/GetTestAndQuizesResultAction";
import { GenerateCopyUrlTokensStateReset } from "@/src/redux/slices/notes/copy-link/GenerateTokenSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link"
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

export default function Page() {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { id } = useParams<{ id: string }>();
    const [shareUrl, setShareUrl] = useState("");
    const dispatch = useDispatch<AppDispatch>()
    const { response, loading, error } = useSelector((state: RootState) => state.getTestAndQuizesResult)
    const { response: generateCopyUrlResponse, error: generateCopyUrlError, loading: generateCopyUrlLoading } = useSelector((state: RootState) => state.generateCopyUrlToken);

    const [isCopied, setIsCopied] = useState(false);

    useEffect(() => {
        dispatch(GetTestAndQuizesResultApi(id))
    }, [id])

    console.log(response, "rrrr")

    const generateUrl = (token: string) => {
        return `${process.env.NEXT_PUBLIC_ENVIROMENT === 'dev'
            ? process.env.NEXT_PUBLIC_FRONTEND_DEV_URL
            : process.env.NEXT_PUBLIC_FRONTEND_PROD_URL
            }/website/${id}/test-and-quizes/${token}`;
    };

    const handleCopyUrl = () => {
        if (!shareUrl) return;

        const textArea = document.createElement("textarea");
        textArea.value = shareUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);

        setIsCopied(true);
    };

    const handleWhatsAppShare = async () => {
        const res: any = await dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'));

        const token = res?.payload?.token;
        if (!token) return;

        const url = generateUrl(token);

        const text = `I scored ${response?.data?.score}% in this quiz! Try it:\n${url}`;

        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    };

    const handleTelegramShare = async () => {
        const res: any = await dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'));

        const token = res?.payload?.token;
        if (!token) return;

        const url = generateUrl(token);

        const text = `I scored ${response?.data?.score}% in this quiz!`;

        window.open(
            `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
            "_blank"
        );
    };

    const handleSMSShare = async () => {
        const res: any = await dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'));

        const token = res?.payload?.token;
        if (!token) return;

        const url = generateUrl(token);

        const text = `I scored ${response?.data?.score}% in this quiz! Try it: ${url}`;

        window.open(`sms:?body=${encodeURIComponent(text)}`);
    };

    // const handleCopyUrl = async () => {
    //     try {
    //         await dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'))
    //     } catch (error) {
    //         console.log(error)
    //     }
    // }

    useEffect(() => {
        if (isModalOpen) {
            dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'))
                .then((res: any) => {
                    const token = res?.payload?.token;
                    if (token) setShareUrl(generateUrl(token));
                });
        }
    }, [isModalOpen]);
    console.log(generateCopyUrlResponse, "generateCopyUrlResponse")

    // const handleWhatsAppShare = async () => {
    //     await dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'));
    //     if (!shareUrl) return
    //     // toast.error("Generate link first");

    //     const text = `I scored ${response?.data?.score}% in this quiz! Try it:\n${shareUrl}`;
    //     window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    // };

    // const handleTelegramShare = async () => {
    //     await dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'));
    //     if (!shareUrl) return
    //     //  toast.error("Generate link first");

    //     const text = `I scored ${response?.data?.score}% in this quiz!`;
    //     window.open(
    //         `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`,
    //         "_blank"
    //     );
    // };

    // const handleSMSShare = async () => {
    //     await dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'));
    //     if (!shareUrl) return
    //     // toast.error("Generate link first");

    //     const text = `I scored ${response?.data?.score}% in this quiz! Try it: ${shareUrl}`;
    //     window.open(`sms:?body=${encodeURIComponent(text)}`);
    // };

    // useEffect(() => {
    //     const copyUrl = async () => {
    //         console.log(generateCopyUrlResponse, "generateCopyUrlResponse")
    //         if (!generateCopyUrlResponse?.token) return;
    //         try {
    //             await navigator.clipboard.writeText(
    //                 `${process.env.NEXT_PUBLIC_ENVIROMENT === 'dev' ? process.env.NEXT_PUBLIC_FRONTEND_DEV_URL : process.env.NEXT_PUBLIC_FRONTEND_PROD_URL}/website/${id}/test-and-quizes/${generateCopyUrlResponse?.token}`
    //             );
    //             const url = `${process.env.NEXT_PUBLIC_ENVIROMENT === 'dev' ? process.env.NEXT_PUBLIC_FRONTEND_DEV_URL : process.env.NEXT_PUBLIC_FRONTEND_PROD_URL}/website/${id}/test-and-quizes/${generateCopyUrlResponse?.token}`

    //             setIsCopied(true);

    //             setTimeout(() => {
    //                 setIsCopied(false);
    //             }, 2000);


    //             setShareUrl(url);

    //             setIsCopied(true);

    //             setTimeout(() => setIsCopied(false), 2000);
    //         } catch (error) {
    //             console.error("Copy failed:", error);
    //         }
    //     };
    //     copyUrl();

    // }, [generateCopyUrlResponse]);


    useEffect(() => {
        if (generateCopyUrlError) {
            dispatch(GenerateCopyUrlTokensStateReset())
            toast.error(generateCopyUrlError?.data || 'Something went wrong')
        }
    }, [generateCopyUrlError])

    // useEffect(() => {
    //     if (id) {
    //         dispatch(GenerateCopyUrlTokenAPI({ quiz: id }, 'tests'));
    //     }
    // }, [id]);

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/tests">Quiz &amp; Tests</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Result</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Result</h1>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {
                            loading ? <div className="d-flex justify-content-center">
                                <PulseLoader color="#ff7427" size={25} />
                            </div>
                                : error ? (
                                    // Display error message if there is an issue fetching data

                                    <div className="d-flex justify-content-center">
                                        <p className='text-danger'>Something went wrong</p>
                                    </div>) :
                                    <div className="collapsible_wrapper">
                                        <div className="collapsible_div">
                                            <div className="common-outer-card position-relative">
                                                <div className="hstack gap-3 align-items-start justify-content-between flex-wrap position-relative">
                                                    <div className="review_score_blk">
                                                        {/* <span className="text-clr fw-medium">10 QUESTIONS PRACTICED</span> */}
                                                        <h2 className="fs-5 fw-semibold heading-clr my-1">Time for a Quick Review!</h2>
                                                        <p className="text-clr fw-medium mb-0">You're making progress! Consider reviewing the material or trying flashcards to strengthen your understanding before continuing. Every expert was once a beginner!</p>
                                                        <div className="mt-3">
                                                            <p className="text-green fw-medium mb-0">You got {response?.data?.correct_answers} out of {response?.data?.total_questions} questions correct</p>
                                                        </div>
                                                        <div className="main_action_blk hstack flex-wrap mt-3">
                                                            {
                                                                response?.data?.score <= 80 &&
                                                                <>
                                                                    <button className="primary-btn fw-medium px-md-4" onClick={() => router.push(`/dashboard/tests/overview/${id}`)}>Re-Attempt</button>
                                                                    <button className="bg_primary_outline_btn fw-medium px-md-4" onClick={() => router.push(`/dashboard/tests/review/${id}`)}>View Answer</button>
                                                                </>
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className="score_box">
                                                        <span className="fs-3 fw-semibold text-primary">{response?.data?.score}%</span>
                                                        <span className="text-clr fw-medium fs-14">Score</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="common-outer-card position-relative w-100 mt-3">
                                                <div className="hstack justify-content-between flex-wrap gap-2">
                                                    <div>
                                                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Proud of your progress?</h2>
                                                        <p className="text-clr fw-medium mb-0">Share your {response?.data?.score}% score</p>
                                                    </div>

                                                    <button className="primary-btn fs-6" onClick={() => setIsModalOpen(true)}><i className="hgi hgi-stroke hgi-share-01 fs-4" /> Share your result</button>

                                                </div>
                                            </div>

                                            {/* <div className="common-outer-card position-relative">
                                    <div className="hstack gap-3 align-items-start justify-content-between flex-wrap position-relative">
                                        <div className="w-100">
                                            <span className="text-clr fw-medium">CONTINUE LEARNING</span>
                                            <h2 className="fs-5 fw-semibold heading-clr my-1">Drug-Drug Interactions</h2>
                                            <p className="text-clr fw-medium mb-0">Understand how the effect of one drug can be modified by another, leading to additive, synergistic, or antagonistic outcomes.</p>
                                            <div className="common_card_wrapper mt-4">
                                                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-3 g-2 g-sm-4">
                                                    <div className="col">
                                                        <div className="common-outer-card d-block h-100 p-10">
                                                            <div className="library_content_card vstack justify-content-between gap-2">
                                                                <div>
                                                                    <div className="library_img_blg position-relative">
                                                                        <img src="/assets/images/library-img.png" alt="Library" />
                                                                        <span className="library_badge fs-14 rounded-pill d-inline-block">Public</span>
                                                                    </div>
                                                                    <div className="hstack justify-content-between mb-1">
                                                                        <h2 className="mb-0 fs-5 heading-clr fw-medium mb-0">Pharmacology</h2>
                                                                        <div className="hstack gap-2 justify-content-end dropup">
                                                                            <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                                <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                    <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                    <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                    <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                </svg>
                                                                            </button>
                                                                            <ul className="dropdown-menu dropdown-menu-end">
                                                                                <li><a href="edit-library.html" className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</a></li>
                                                                                <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> Delete</button></li>
                                                                            </ul>
                                                                        </div>
                                                                    </div>
                                                                    <p className="text-clr fs-14 mb-0">8 cards</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <div className="common-outer-card d-block h-100 p-10">
                                                            <div className="library_content_card vstack justify-content-between gap-2">
                                                                <div>
                                                                    <div className="library_img_blg position-relative">
                                                                        <img src="/assets/images/library-img.png" alt="Library" />
                                                                        <span className="library_badge fs-14 rounded-pill d-inline-block">Public</span>
                                                                    </div>
                                                                    <div className="hstack justify-content-between mb-1">
                                                                        <h2 className="mb-0 fs-5 heading-clr fw-medium mb-0">Unpacking</h2>
                                                                        <div className="hstack gap-2 justify-content-end dropup">
                                                                            <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                                <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                    <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                    <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                    <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                </svg>
                                                                            </button>
                                                                            <ul className="dropdown-menu dropdown-menu-end">
                                                                                <li><a href="edit-library.html" className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</a></li>
                                                                                <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> Delete</button></li>
                                                                            </ul>
                                                                        </div>
                                                                    </div>
                                                                    <p className="text-clr fs-14 mb-0">2 cards</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <div className="common-outer-card d-block h-100 p-10">
                                                            <div className="library_content_card vstack justify-content-between gap-2">
                                                                <div>
                                                                    <div className="library_img_blg position-relative">
                                                                        <img src="/assets/images/library-img.png" alt="Library" />
                                                                        <span className="library_badge fs-14 rounded-pill d-inline-block">Public</span>
                                                                    </div>
                                                                    <div className="hstack justify-content-between mb-1">
                                                                        <h2 className="mb-0 fs-5 heading-clr fw-medium mb-0">Unpacking</h2>
                                                                        <div className="hstack gap-2 justify-content-end dropup">
                                                                            <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                                <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                    <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                    <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                    <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                </svg>
                                                                            </button>
                                                                            <ul className="dropdown-menu dropdown-menu-end">
                                                                                <li><a href="edit-library.html" className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</a></li>
                                                                                <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> Delete</button></li>
                                                                            </ul>
                                                                        </div>
                                                                    </div>
                                                                    <p className="text-clr fs-14 mb-0">2 cards</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div> */}
                                        </div>
                                        {/* <div className="event_wrapper common-outer-card p-0 mb-0">
                                <div>
                                    <div className="common_heading_flex mb-0 p-20 border-0 border-bottom">
                                        <div className="w-100">
                                            <h2 className="fs-5 heading-clr fw-semibold mb-0">Topic Performance</h2>
                                        </div>
                                    </div>
                                    <div className="event_list_wrapper">
                                        <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3">
                                            <span className="common_icon_box bg-white text-primary">
                                                <i className="hgi hgi-stroke hgi-hourglass fs-4" />
                                            </span>
                                            <div className="calc_div">
                                                <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate w-100" style={{ maxWidth: 300 }}>Agonists and Antagonists</h3>
                                                <p className="fs-14 text-clr mb-0">4 cards reviewed</p>
                                                <p className="fs-14 fw-medium text-green mb-0">Mastered</p>
                                            </div>
                                        </div>
                                        <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3">
                                            <span className="common_icon_box bg-white text-primary">
                                                <i className="hgi hgi-stroke hgi-hourglass fs-4" />
                                            </span>
                                            <div className="calc_div">
                                                <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate w-100" style={{ maxWidth: 300 }}>Agonists and Antagonists</h3>
                                                <p className="fs-14 text-clr mb-0">4 cards reviewed</p>
                                                <p className="fs-14 fw-medium text-green mb-0">Mastered</p>
                                            </div>
                                        </div>
                                        <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3">
                                            <span className="common_icon_box bg-white text-primary">
                                                <i className="hgi hgi-stroke hgi-hourglass fs-4" />
                                            </span>
                                            <div className="calc_div">
                                                <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate w-100" style={{ maxWidth: 300 }}>Agonists and Antagonists</h3>
                                                <p className="fs-14 text-clr mb-0">4 cards reviewed</p>
                                                <p className="fs-14 fw-medium text-green mb-0">Mastered</p>
                                            </div>
                                        </div>
                                        <div className="main_action_blk hstack justify-content-center mt-4">
                                            <button className="for_btn_icon primary-btn fw-medium">Show More <i className="hgi hgi-stroke hgi-arrow-down-01" /></button>
                                        </div>
                                    </div>
                                </div>
                            </div> */}
                                    </div>
                        }
                    </div>
                </div>
            </div>
            {/* Share Your Results Modal */}
            {
                isModalOpen &&
                <>
                    <div className='modal show d-block' id="shareResult" tabIndex={-1} aria-labelledby="shareResultLabel" aria-hidden="true">
                        <div className="modal-dialog modal-dialog-centered modal-696">
                            <div className="modal-content secondary-bg p-4">
                                <button type="button" className="close_modal" aria-label="Close" onClick={() => setIsModalOpen(false)}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                                <div className="modal-header p-0 border-0">
                                    <div className="w-100">
                                        <h2 className="modal-title w-100 fs-5 fw-semibold heading-clr" id="shareResultLabel">Share Your Results</h2>
                                        <p className="text-clr fw-medium mb-0">Choose how you want to share</p>
                                    </div>
                                </div>
                                <div className="modal-body px-0">
                                    <div className="modal_content_wrapper">
                                        <div className="share_result_wrapper">
                                            <div className="share_action_blk">
                                                <div className="mb-3">
                                                    <div className="common-outer-card mb-2">
                                                        <div className="hstack justify-content-between gap-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-dashboard-square-01 text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Help a Friend</h3>
                                                                <p className="text-clr fs-14 mb-0">Share to help them study</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="common-outer-card mb-2">
                                                        <div className="hstack justify-content-between gap-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-dashboard-square-01 text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Challenge</h3>
                                                                <p className="text-clr fs-14 mb-0">See if they can beat your score</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="common-outer-card mb-2">
                                                        <div className="hstack justify-content-between gap-2">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-dashboard-square-01 text-primary fs-4" />
                                                            </span>
                                                            <div className="calc_div">
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">Celebrate</h3>
                                                                <p className="text-clr fs-14 mb-0">Share your achievement</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="vstack align-items-center justify-content-center gap-2 m-0 px-0 pb-0 pt-2">
                                                    <button type="button" className="primary-btn w-100 gap-1 fw-medium m-0" onClick={handleCopyUrl}><i className="hgi hgi-stroke hgi-copy-01 fs-4" />{isCopied ? "Copied!" : "Copy Link"}</button>
                                                    <span className="text-clr fs-14 fw-medium">or share via</span>
                                                    <div className="hstack justify-content-center gap-2">
                                                        <button type="button" className="whatsapp_btn" onClick={handleWhatsAppShare}>
                                                            <img src="/assets/images/whatsapp-white.svg" alt="Whatsapp" />
                                                        </button>

                                                        <button type="button" className="telegram_btn" onClick={handleTelegramShare}>
                                                            <img src="/assets/images/telegram.svg" alt="Telegram" />
                                                        </button>

                                                        <button type="button" className="message_btn" onClick={handleSMSShare}>
                                                            <img src="/assets/images/sms-icon.svg" alt="Message" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show"></div>
                </>
            }
        </section>

    )
}