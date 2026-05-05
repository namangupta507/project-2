"use client"

import AudioRecapSkeleton from "@/src/components/skeletons/AudioRecapSkeleton"
import TextFileViewer from "@/src/components/TextFileViewer"
import { GetLegacyDataApi } from "@/src/redux/actions/legacy/GetLegacyDataAction"
import { AppDispatch, RootState } from "@/src/redux/store"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "react-toastify"

// --- TextFileViewer component ---
interface TextFileViewerProps {
    url: string;
}

export default function Page() {
    const dispatch = useDispatch<AppDispatch>()
    const { response, loading, error } = useSelector((state: RootState) => state.getLegacyData)
    const [viewFile, setViewFile] = useState<string | null>(null);
    const [viewFileType, setViewFileType] = useState<string | null>(null);
    const handleDownload = (url: string, title: string) => {
        fetch(url)
            .then(res => res.blob())
            .then(blob => {
                const blobUrl = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = blobUrl;
                link.download = title;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(blobUrl);
            })
            .catch(err => toast.error("Download failed", err));
    };

    const handleView = (url: string) => {
        window.open(url, "_blank"); // opens in a new tab
    };

    const handleViewInBrowser = (recap: any) => {

        if (recap?.file_type === 'text') {
            handleView(recap?.url)
        }
        if (recap?.file_type !== 'text') {
            setViewFile(recap.url);
            setViewFileType(recap.file_type);
        }
    };

    useEffect(() => {
        dispatch(GetLegacyDataApi())
    }, [dispatch])


    // function TextFileViewer({ url }: TextFileViewerProps) {
    //     const [textContent, setTextContent] = useState<string>("Loading...");

    //     useEffect(() => {
    //         fetch(url)
    //             .then(res => res.text())
    //             .then(data => setTextContent(data))
    //             .catch(err => setTextContent("Failed to load file."));
    //     }, [url]);

    //     return (
    //         <div style={{ maxHeight: "600px", overflowY: "auto", padding: "1rem", backgroundColor: "#f5f5f5", borderRadius: "8px" }}>
    //             <pre style={{ whiteSpace: "pre-wrap", wordWrap: "break-word" }}>
    //                 {textContent}
    //             </pre>
    //         </div>
    //     );
    // }
    console.log(response, "Response")
    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <div className="hstack justify-content-between gap-3">
                                    <div className="hstack gap-2">
                                        <h1>Legacy</h1>
                                    </div>
                                </div>
                                {/* <div className="hstack justify-content-between gap-3 mt-12">
                                    <div className="hstack gap-3">
                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">Viewing Audio Recap for:</h2>
                                        <StudyLibraryDropdown path='audio' />
                                    </div>
                                </div> */}
                            </div>
                        </div>


                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4">
                                {
                                    loading ?

                                        // Show loading spinner while data is being fetched
                                        // <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                        //     <PulseLoader size={25} color="#ff7427" />
                                        // </div >
                                        <>
                                            <AudioRecapSkeleton />
                                            <AudioRecapSkeleton />
                                            <AudioRecapSkeleton />
                                        </>
                                        : error ?
                                            // Display error message if there is an issue fetching data
                                            <div className='col-12 col-sm-12 col-md-12 col-xl-12 d-flex align-items-center justify-content-center'>
                                                <p className='text-danger'>Something went wrong</p>
                                            </div>
                                            :
                                            <>
                                                {(response?.data && response?.data?.length > 0) ? response?.data?.map((recap: any, index: number) => {
                                                    return (
                                                        <div className="col" key={index} >
                                                            <div className="common-outer-card d-block h-100 p-10">
                                                                <div className="library_content_card vstack justify-content-between gap-2">
                                                                    <div>
                                                                        <div className="library_img_blg position-relative">
                                                                            <img src="/assets/images/library-img.png" alt="legacy" onClick={() => handleViewInBrowser(recap)} />
                                                                        </div>
                                                                        <div className="hstack justify-content-between mb-1">
                                                                            <h2 className="mb-0 fs-6 heading-clr fw-medium mb-0">{recap?.note_title}</h2>
                                                                            <div className="hstack gap-2 justify-content-end dropup">
                                                                                <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                                    <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                        <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                        <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                        <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                    </svg>
                                                                                </button>
                                                                                <ul className="dropdown-menu dropdown-menu-end">
                                                                                    {/* <li><Link href={`/dashboard/audio-recap/media-summary/${recap?.id}`} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> View</Link></li> */}
                                                                                    {/* <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleDeleteAudioRecap(recap?.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> {deleteAudioRecapLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Delete'}</button></li> */}
                                                                                    <li><button onClick={() => handleView(recap.url)} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-download-01 fs-5 text-primary" /> Download</button></li>
                                                                                </ul>
                                                                            </div>
                                                                        </div>
                                                                        <p className="text-clr fs-14 mb-0">{recap?.focus_topic}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                })
                                                    :
                                                    <p>No data available</p>
                                                }

                                            </>
                                }
                            </div>

                        </div>
                    </div>
                </div>
            </div>
            {viewFile && (
                <div className="modal-iframe">
                    {viewFileType === 'pdf' ? (
                        <iframe src={viewFile} width="100%" height="600" style={{ border: "none" }} />
                    ) :
                        // viewFileType === 'text' ? (
                        //     // For text files, just open in a new tab
                        //     <button
                        //         onClick={() => handleView(viewFile)}
                        //         style={{
                        //             padding: '1rem',
                        //             background: '#007bff',
                        //             color: '#fff',
                        //             border: 'none',
                        //             borderRadius: '5px',
                        //             cursor: 'pointer',
                        //         }}
                        //     >
                        //         View Text File
                        //     </button>
                        // ) :
                        (
                            <iframe src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(viewFile)}`} width="100%" height="600px" />
                        )}
                    <button onClick={() => setViewFile(null)}>Close</button>
                </div>
            )}
        </section >
    )
}