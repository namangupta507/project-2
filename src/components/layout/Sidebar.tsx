"use client";

import { useSearch } from "@/src/app/context/SidebarLibrarySearch";
import { UpdateDefaultLibraryAPI } from "@/src/redux/actions/auth/UpdateDefaultLibraryAction";
import { GetAllLibrariesApi } from "@/src/redux/actions/my-library/GetAllLibrariesAction";
import { GetUserProfileApi } from "@/src/redux/actions/profile/GetProfileAction";
import { UpdateDefaultLibraryStateReset } from "@/src/redux/slices/auth/UpdateDefaultLibrarySlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useMaterialStore } from "@/src/zustand/store";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface SidebarProps {
    isOpen: boolean;
    toggleSidebar: () => void;
    profileData?: any;
    libraryData?: any;
}

export default function Sidebar({ isOpen, toggleSidebar, profileData, libraryData }: SidebarProps) {

    const pathname = usePathname();
    const router = useRouter()
    const dispatch = useDispatch<AppDispatch>()
    const { setLibraryChanged } = useMaterialStore()
    const { searchLibrary, setSearchLibrary } = useSearch()
    // // const [library, setLibrary] = useState<any>(null)
    // const [selectedLibrary, setSelectedLibrary] = useState<any>(null);
    const { selectedLibraryTitle, setSelectedLibrary, selectedLibraryId } = useLibraryStore()
    const { response, loading, error } = useSelector((state: RootState) => state.updateDefaultLibrary)
    const { response: libraryResponse } = useSelector((state: RootState) => state.sidebarLibraries)


    const MY_LIBRARY_BASE = "/dashboard/my-library";
    const LEGACY_BASE = "/dashboard/legacy";
    const NOTES_BASE = "/dashboard/notes"
    const PATIENT_SIMULATOR_BASE = "/dashboard/patient-simulator"
    const AUDIO_RECAP_BASE = "/dashboard/audio-recap"
    const FLASH_CARDS_BASE = "/dashboard/flash-cards";
    const ESSAY_GRADING_BASE = "/dashboard/essay-grading";
    const LIVE_LECTURE_BASE = "/dashboard/live-lecture";
    const TESTS_AND_QUIZES_BASE = "/dashboard/tests";
    const CHAT_BOT_BASE = "/dashboard/tutor-ai";
    const TUTOR_ME_BASE = "/dashboard/tutor-me";
    const CALENDAR_BASE = "/dashboard/calendar";

    console.log(libraryResponse, "libraryResponse")

    const displayedLibraries =
        libraryResponse?.data ?? libraryData?.study_library;

    const isActive = useCallback((paths: string[], exact = false) => {
        console.log("pathname:", pathname);
        if (exact) {
            return paths.includes(pathname) ? "active" : "";
        } else {
            // return paths?.some((path) => pathname.startsWith(path)) ? "active" : "";
            return paths.some((path) =>
                pathname === path || pathname.startsWith(`${path}/`)
            )
                ? "active"
                : "";
        }
    }, [pathname]);


    // const isSubscriptionExpired = () => {
    //     return (sessionStorage.getItem("subscription_expired") === true);
    // };

    const handleSubscriptionBlock = () => {
        const isPopupShown = sessionStorage.getItem("subscription_popup_shown");

        if (isPopupShown) {


            Swal.fire({
                icon: "warning",
                title: "Subscription Expired",
                text: "Your subscription has expired. Please renew your plan.",
                showConfirmButton: false,
                timer: 2500,
                willClose: () => {
                    window.location.href = "/dashboard/my-subscription";
                },
            });

        };
    }

    const handleDefaultLibraryChange = async (libraryId: string) => {

        try {
            await dispatch(UpdateDefaultLibraryAPI(libraryId));
        } catch (error) {
            console.log(error, "update default library error")
        }
    }

    const handleNavigation = (path: string) => {
        const isSubscriptionExpired = sessionStorage.getItem("subscription_expired")
        if (isSubscriptionExpired) {
            handleSubscriptionBlock();
            return; // 🚫 STOP navigation
        }
        console.log("reached")
        router.push(path);
    };

    useEffect(() => {
        if (profileData?.default_library) {
            setSelectedLibrary(
                profileData.default_library.id,
                profileData.default_library.title
            )
        }
    }, [profileData])

    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(GetAllLibrariesApi(searchLibrary));
        }, 500);

        return () => clearTimeout(timer);
    }, [searchLibrary])

    useEffect(() => {
        if (response) {
            const selectedLib = libraryData?.study_library?.find((lib: any) => lib.id === selectedLibraryId);
            if (selectedLib) {
                // localStorage.setItem("selectedStudyLibraryId", selectedLib.id);
                // localStorage.setItem("selectedStudyLibraryTitle", selectedLib.title);
                setSelectedLibrary(
                    selectedLib?.id,
                    selectedLib?.title
                )
                // setLibraryChanged(true)
            }
            toast.success("Default library updated successfully");
            dispatch(UpdateDefaultLibraryStateReset())
            dispatch(GetAllLibrariesApi())
            dispatch(GetUserProfileApi())
        }
    }, [response])

    useEffect(() => {
        if (error) {
            toast.error("Failed to update default library. Please try again.");
            dispatch(UpdateDefaultLibraryStateReset())
        }
    }, [error])

    // useEffect(() => {
    //     const subscriptionExpired = sessionStorage.getItem("subscription_expired");
    //     if (subscriptionExpired) {
    //         Swal.fire({
    //             icon: "warning",
    //             title: "Subscription Expired",
    //             text: "Your subscription has expired or is inactive. Please renew your plan.",
    //             showConfirmButton: false,
    //             timer: 2500,
    //             timerProgressBar: true,
    //             willClose: () => {
    //                 window.location.href = "/dashboard/my-subscription";
    //             },
    //         });
    //     }
    // }, [])

    return (
        <div className={`side-navbar ${isOpen ? 'side-hide' : ''}`}>
            <button className={`opnBtn ${isOpen ? "active" : ""}`}
                onClick={toggleSidebar} type="button">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.59877 14.8186C9.59877 14.8186 4.77735 11.2677 4.77734 9.99721C4.77734 8.7266 9.59877 5.17578 9.59877 5.17578" stroke="#707070" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M15.2238 14.8186C15.2238 14.8186 10.4023 11.2677 10.4023 9.99721C10.4023 8.7266 15.2238 5.17578 15.2238 5.17578" stroke="#707070" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div className="sidebar-logo">
                <Link href="#" onClick={() => handleNavigation("/dashboard")} className="logo">
                    <Image src="/assets/images/nursify-logo.svg" width={32} height={32} alt="Logo" />
                </Link>
            </div>
            <div className="use_by_sets btn-group dropend hstack justify-content-between">

                <Link href="#" className="nav-link hstack">
                    <span className="menu-icon primary-bg">
                        <i className="hgi hgi-stroke hgi-dashboard-square-02 text-white fw-normal" />
                    </span>
                    <span className="menu_text">
                        {selectedLibraryTitle || "Selected Name"}
                    </span>
                </Link>


                <button type="button" className="split_btn dropdown-toggle-split" data-bs-toggle="dropdown" aria-expanded="false">
                    <i className="hgi hgi-stroke hgi-arrow-left-right"></i>
                </button>


                <div className="custom_drop_menu dropdown-menu py-2 px-3">
                    <div className="hstack gap-3">
                        <div className="header_search input_field">
                            <input
                                type="search"
                                className="form-control primary-lgt-bg py-2"
                                name="search"
                                id="headerSearch"
                                placeholder="Start typing"
                                value={searchLibrary}
                                onChange={(e) => setSearchLibrary(e.target.value)}
                            />
                            <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01" /></span>
                        </div>
                        <Link href="/dashboard/my-library" className="primary-text-tsp-btn fs-12 fw-medium text-nowrap text-decoration-none">View All</Link>
                    </div>


                    <div className="use_by_list_blk">
                        {displayedLibraries ? displayedLibraries?.map((lib: any, index: number) => (
                            <button
                                key={lib.id}
                                className={`use_by_btn ${selectedLibraryId === lib.id ? "active" : ""}`}
                                onClick={() => {
                                    handleDefaultLibraryChange(lib.id);
                                }}
                            >
                                {
                                    loading && selectedLibraryId === lib.id ? (
                                        <div className='d-flex align-items-center justify-content-center' >
                                            <span className="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true"></span>
                                        </div>
                                    ) :
                                        <>
                                            <span className="use_by_btn_icon">
                                                <i className="hgi hgi-stroke hgi-dashboard-square-02 text-white fw-normal" />
                                            </span>
                                            <span className="use_by_btn_info">
                                                <span className="use_by_btn_title">{lib.title}</span>
                                            </span>
                                        </>
                                }

                            </button>
                        )) : <span className="text-muted">No libraries found</span>}
                    </div>
                </div>
            </div>

            <div className="side_menu_wrapper">
                <div className="sidemenu_list">
                    <span className="nvx">
                        <span className="nvx_text">Menu</span>
                        <span className="nvx_dots">...</span>
                    </span>
                    <ul className="nav flex-column position-relative" id="sidebar-nav">
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive(['/dashboard'], true)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-dashboard-square-02"></i></span><span className="menu_text">Dashboard</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([MY_LIBRARY_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/my-library") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-book-open-01"></i></span><span className="menu_text">My Library</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <a className={`nav-link ${isActive([LEGACY_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/legacy") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-carousel-horizontal-02"></i></span><span className="menu_text">Legacy</span></a>
                        </li>
                        <li className="sidebar-link">
                            <a className={`nav-link ${isActive([CALENDAR_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/calendar") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-calendar-03"></i></span><span className="menu_text">Calendar</span></a>
                        </li>


                    </ul>
                    <span className="nvx">
                        <span className="nvx_text">Study Tools</span>
                        <span className="nvx_dots">...</span>
                    </span>
                    <ul className="nav flex-column position-relative" id="sidebar-nav">
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([LIVE_LECTURE_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/live-lecture") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-video-01"></i></span><span className="menu_text">Live Lecture</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([FLASH_CARDS_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/flash-cards") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-cards-02"></i></span><span className="menu_text">Flashcards</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([TESTS_AND_QUIZES_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/tests") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-task-01"></i></span><span className="menu_text">Tests And Quizzes</span></Link>
                        </li>
                        {/* <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([TUTOR_ME_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/tutor-me") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-teaching"></i></span><span className="menu_text">Tutor Me</span></Link>
                        </li> */}
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([PATIENT_SIMULATOR_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/patient-simulator") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-patient"></i></span><span className="menu_text">Patient Simulator</span></Link>
                        </li>
                    </ul>
                    <span className="nvx">
                        <span className="nvx_text">AI Features</span>
                        <span className="nvx_dots">...</span>
                    </span>
                    <ul className="nav flex-column position-relative" id="sidebar-nav">
                        <li className="sidebar-link">
                            <a className={`nav-link ${isActive(['/dashboard/chat', '/dashboard/tutor-ai'], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/chat") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-chat-feedback"></i></span><span className="menu_text">Tutor AI</span></a>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([ESSAY_GRADING_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/essay-grading") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-book-02"></i></span><span className="menu_text">Essay Grading</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([AUDIO_RECAP_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/audio-recap") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-audio-wave-01"></i></span><span className="menu_text">Audio Recap</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive([NOTES_BASE], false)}`} href="#" onClick={(e) => { e.preventDefault(); handleNavigation("/dashboard/notes") }}><span className="menu-icon"><i className="hgi hgi-stroke hgi-note-edit"></i></span><span className="menu_text">Notes</span></Link>
                        </li>
                    </ul>
                    {/* <span className="nvx">
                        <span className="nvx_text">Utility</span>
                        <span className="nvx_dots">...</span>
                    </span>
                    <ul className="nav flex-column position-relative" id="sidebar-nav">
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive(['/dashboard/notifications'], true)}`} href="/dashboard/notifications"><span className="menu-icon"><i className="hgi hgi-stroke hgi-notification-01"></i></span><span className="menu_text">Notifications</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive(['/dashboard/feedback'], true)}`} href="/dashboard/feedback"><span className="menu-icon"><i className="hgi hgi-stroke hgi-chat-feedback-01"></i></span><span className="menu_text">Feedback</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive(['/dashboard/youtube-video'], true)}`} href="/dashboard/youtube-video"><span className="menu-icon"><i className="hgi hgi-stroke hgi-youtube"></i></span><span className="menu_text">YouTube Video</span></Link>
                        </li>
                        <li className="sidebar-link">
                            <Link className={`nav-link ${isActive(['/dashboard/upload'], true)}`} href="/dashboard/upload"><span className="menu-icon"><i className="hgi hgi-stroke hgi-image-upload"></i></span><span className="menu_text">Upload</span></Link>
                        </li>
                    </ul> */}
                </div>
            </div>
        </div>
    );
}
