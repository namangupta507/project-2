"use client"

import StudyLibraryDropdown from "@/src/components/StudyLibraryDropdown"
import { GetTutorMeApi } from "@/src/redux/actions/tutor-me/GetSessionAction"
import { DeleteTutorMeApi } from "@/src/redux/actions/tutor-me/DeleteSessionAction";
import { deleteTutorMeReset } from "@/src/redux/slices/tutor-me/DeleteSessionSlice";
import { AppDispatch, RootState } from "@/src/redux/store"
import { useEditor } from "@tiptap/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { PuffLoader } from "react-spinners"
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function Page() {
    const dispatch = useDispatch<AppDispatch>()
    const router = useRouter()

    const { response, loading, error } = useSelector((state: RootState) => state.getTutorMe)
    const { response: deleteResponse, loading: deleteLoading, error: deleteError } = useSelector((state: RootState) => state.deleteTutorMe)


    const handleDeleteSession = async (id: string) => {
        Swal.fire({
            title: 'Are you sure?',
            text: `You want to delete this session?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff7427',
            cancelButtonColor: '#ffffff',
            confirmButtonText: 'Yes',
            cancelButtonText: 'No, cancel',
            customClass: {
                cancelButton: 'custom-cancel-btn'
            }
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await dispatch(DeleteTutorMeApi(id));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });
    }
    // update the useEffect:
    useEffect(() => {
        if (deleteResponse) {
            toast.success(deleteResponse?.detail || "Tutor session deleted.")
            dispatch(deleteTutorMeReset())
            dispatch(GetTutorMeApi({}))
        }
    }, [deleteResponse])

    useEffect(() => {
        if (deleteError) {
            toast.error(deleteError?.data || "Failed to delete session. Please try again.")
            dispatch(deleteTutorMeReset())
        }
    }, [deleteError])

    useEffect(() => {

        const interval = setInterval(() => {
            dispatch(GetTutorMeApi({}));
        }, 10000);

        return () => clearInterval(interval);
    }, [dispatch]);

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <div className="hstack justify-content-between gap-3">
                                    <div className="hstack gap-2">
                                        <h1>Tutor Me</h1>
                                    </div>
                                    <div className="header_action_blk hstack gap-2">
                                        <Link href="/dashboard/tutor-me/create-session" className="for_btn_icon primary-btn"><i className="hgi hgi-stroke hgi-plus-sign" /> New Session</Link>
                                    </div>
                                </div>
                                <div className="ai_assist_card common-inner-card my-3 hstack gap-2 p-3">
                                    <span className="common_icon_box">
                                        <img src="/assets/images/cute-tiger-1.png" alt="Tiger" />
                                    </span>
                                    <div className="calc_div">
                                        <h3 className="fs-4 heading-clr fw-semibold mb-2">Hello, I’m  AI Assistant</h3>
                                        <p className="fs-6 text-clr fw-semibold mb-0">1:1 personalized tutoring with your course materials</p>
                                    </div>
                                </div>
                                <div className="hstack justify-content-between gap-3 mt-12">
                                    <div className="hstack gap-3">
                                        <h2 className="fs-5 fw-semibold heading-clr mb-0">Viewing Material For:</h2>
                                        {/* <div className="custom_dropdown">
                                            <div className="dropdown">
                                                <button type="button" className="white-outline-btn dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10">
                                                    All Study Library
                                                </button>
                                                <form className="custom_drop_menu dropdown-menu dropdown-menu-end p-4">
                                                    <h3 className="fs-6 fw-semibold mb-10">Your Study Sets</h3>
                                                    <div className="header_search input_field">
                                                        <input type="search" className="form-control primary-lgt-bg" name="search" id="headerSearch" placeholder="Start typing" />
                                                        <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01" /></span>
                                                    </div>
                                                    <div className="mt-3">
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_1" />
                                                            <label htmlFor="selectCheck_1" className="select_check_label">
                                                                <span className="select_check_title fw-medium heading-clr">Pharmacology</span>
                                                                <span className="select_check_box" />
                                                            </label>
                                                        </div>
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_2" />
                                                            <label htmlFor="selectCheck_2" className="select_check_label">
                                                                <span className="select_check_title fw-medium heading-clr">Youtube Video</span>
                                                                <span className="select_check_box" />
                                                            </label>
                                                        </div>
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_3" />
                                                            <label htmlFor="selectCheck_3" className="select_check_label">
                                                                <span className="select_check_title fw-medium heading-clr">Nursing notes</span>
                                                                <span className="select_check_box" />
                                                            </label>
                                                        </div>
                                                    </div>
                                                    <div className="my-3">
                                                        <div className="select_check_list_item">
                                                            <input type="checkbox" className="d-none" id="selectCheck_All" />
                                                            <label htmlFor="selectCheck_All" className="select_check_label justify-content-start gap-2">
                                                                <span className="select_check_box" />
                                                                <span className="select_check_title fw-medium text-clr">Select All</span>
                                                            </label>
                                                        </div>
                                                    </div>
                                                    <button type="submit" className="primary-btn w-100">Apply</button>
                                                </form>
                                            </div>
                                        </div> */}
                                        <StudyLibraryDropdown path={"tutor-me"} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        {
                            loading ? (
                                <div className="hstack justify-content-center mt-4">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                </div>
                            ) : error ? (
                                <div className="common-inner-card no_session_card create_study_schedule_blk vstack align-items-center gap-2 spacer my-4 mx-auto">
                                    <span className="common_icon_box error-bg">
                                        <img src="/assets/images/error-icon.png" alt="Error" />
                                    </span>
                                    <h2 className="fs-5 fw-semibold heading-clr mb-0">Error Fetching Sessions</h2>
                                    <p className="text-clr fw-semibold text-center">There was an error fetching your tutoring sessions. Please try again later.</p>
                                    <div className="main_action_blk hstack justify-content-center mt-0">
                                        <button className="for_btn_icon primary-btn" onClick={() => dispatch(GetTutorMeApi({}))}><i className="hgi hgi-stroke hgi-refresh" /> Retry</button>
                                    </div>
                                </div>
                            ) : response?.data && response?.data?.length === 0 ? (

                                <div className="common-inner-card no_session_card create_study_schedule_blk vstack align-items-center gap-2 spacer my-4 mx-auto">
                                    <span className="common_icon_box primary-lgt-bg">
                                        <img src="/assets/images/fill-message-icon.svg" alt="Sessions" />
                                    </span>
                                    <h2 className="fs-5 fw-semibold heading-clr mb-0">No Sessions Found</h2>
                                    <p className="text-clr fw-semibold text-center">Start your first tutoring session to begin learning with Spark.E</p>
                                    <div className="main_action_blk hstack justify-content-center mt-0">
                                        <Link href="/dashboard/tutor-me/create-session" className="for_btn_icon primary-btn"><i className="hgi hgi-stroke hgi-plus-sign" /> New Session</Link>
                                    </div>
                                </div>
                            ) :
                                response && response.data.length > 0 && (
                                    <div className="common_card_wrapper">
                                        <div className="row g-2 g-sm-4">
                                            {response.data.map((session: any) => {
                                                const fileName = session?.file_url
                                                    ? session.file_url.split('/').filter(Boolean).slice(-2).join('/')
                                                    : "";

                                                return (
                                                    <div className="col-12 col-md-8" key={session?.id}>

                                                        <div className="list_card common-outer-card justify-content-between position-relative h-100">
                                                            {/* Overlay when pending */}
                                                            {session?.status === "processing" && (
                                                                <div className="upload-overlay">
                                                                    <div className="d-flex flex-column align-items-center gap-2">
                                                                        <PuffLoader size={15} color="#000000" />
                                                                        <span>Uploading...</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {/* <div>
                                                                <Link href={session?.status !== "processing" ? `/dashboard/tutor-me/session-summary/${session?.id}` : "#"}
                                                                    onClick={(e) => {
                                                                        if (session?.status === "processing") {
                                                                            e.preventDefault(); // stop navigation
                                                                        }
                                                                    }} className="fs-6 fw-medium heading-clr mb-0 text-truncate text-decoration-none" style={{ maxWidth: '100%' }}>
                                                                    {session?.name} (Pages 1-31)
                                                                </Link>
                                                                <p className="fs-14 fw-medium text-clr mb-0 text-truncate text-decoration-none">{session?.learning_goal}</p>
                                                            </div> */}
                                                            <div
                                                                style={{ cursor: 'pointer' }}
                                                                onClick={() => {
                                                                    if (session?.status !== "processing") {
                                                                        router.push(`/dashboard/tutor-me/session-summary/${session?.id}`)
                                                                    }
                                                                }}
                                                            >
                                                                <Link
                                                                    href={session?.status !== "processing" ? `/dashboard/tutor-me/session-summary/${session?.id}` : "#"}
                                                                    onClick={(e) => {
                                                                        if (session?.status === "processing") {
                                                                            e.preventDefault();
                                                                        }
                                                                    }}
                                                                    className="fs-6 fw-medium heading-clr mb-0 text-truncate text-decoration-none"
                                                                    style={{ maxWidth: '100%' }}
                                                                >
                                                                    {session?.name}
                                                                </Link>

                                                                {session?.file_url && (
                                                                    <Link
                                                                        href={session.file_url}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="fs-14 fw-medium text-primary mb-0 text-truncate text-decoration-none d-block"
                                                                        onClick={(e) => e.stopPropagation()}
                                                                    >
                                                                        {fileName}
                                                                    </Link>
                                                                )}

                                                                <p className="fs-14 fw-medium text-clr mb-0 text-truncate text-decoration-none">
                                                                    {session?.learning_goal}
                                                                </p>
                                                            </div>
                                                            <div className="hstack gap-2 justify-content-end dropup">
                                                                <button type="button" className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                    <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                        <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                        <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                        <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                    </svg>
                                                                </button>
                                                                <ul className="dropdown-menu dropdown-menu-end">
                                                                    {/* <li><Link href="#!" className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</Link></li> */}
                                                                    <button
                                                                        className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1"
                                                                        type="button"
                                                                        disabled={deleteLoading}
                                                                        onClick={() => handleDeleteSession(session?.id)}
                                                                    >
                                                                        <i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" />
                                                                        {deleteLoading ? "Deleting..." : "Delete"}
                                                                    </button>
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}

                                        </div>
                                    </div>
                                )}
                    </div>
                </div>
            </div>
        </section >


    )
}
