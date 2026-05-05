"use client";

import { useState, useRef, useEffect, useContext } from "react";
import Image from "next/image";
import Link from "next/link";
import { logout } from "@/src/lib/auth";
import { toast } from "react-toastify";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { LogoutAPI } from "@/src/redux/actions/auth/LogoutAction";
import { PulseLoader } from "react-spinners";
import { AuthContext } from "@/src/app/context/AuthContext";
import { ChangePasswordAPI } from "@/src/redux/actions/auth/ChangePasswordAction";
import { useSearch } from "@/src/app/context/SearchContext";
import { useProfileImage } from "@/src/app/context/ProfileImageContext";
import { useMaterialStore } from "@/src/zustand/store";
import { useUploadStore } from "@/src/zustand/uploadStore";
import Swal from "sweetalert2";
import { GetUserProfileApi } from "@/src/redux/actions/profile/GetProfileAction";

export default function Header() {
    const router = useRouter()
    const pathname = usePathname();
    const dispatch = useDispatch<AppDispatch>()
    const { logout } = useContext(AuthContext);

    const { unreadCount } = useSelector(
        (state: RootState) => state.notifications
    );
    const { search, setSearch } = useSearch();
    // const [pathIncluded, setPathIncluded] = useState(false);
    const { profileImage } = useProfileImage();

    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef<HTMLDivElement | null>(null);

    const { response, loading, error } = useSelector((state: RootState) => state.logout);
    const { response: userProfileResponse, loading: userProfileLoading, error: userProfileError } = useSelector((state: RootState) => state.userProfile);

    useEffect(() => {
        dispatch(GetUserProfileApi());
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target as Node)
            ) {
                setProfileOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // useEffect(() => {
    //     const allowedPaths = [
    //         "/dashboard",
    //         "/dashboard/my-library",
    //     ];

    //     const isIncluded =
    //         pathname === "/dashboard" ||
    //         pathname === "/dashboard/my-library" ||
    //         pathname === "/dashboard/patient-simulator" ||
    //         pathname === "/dashboard/audio-recap" ||
    //         pathname === "/dashboard/flash-cards" ||
    //         pathname === "/dashboard/notes" ||
    //         pathname === "/dashboard/essay-grading"

    //     setPathIncluded(isIncluded);
    // }, [pathname]);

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

    const pathIncluded = [
        "/dashboard",
        "/dashboard/my-library",
        "/dashboard/patient-simulator",
        "/dashboard/audio-recap",
        "/dashboard/flash-cards",
        "/dashboard/notes",
        "/dashboard/essay-grading",
        "/dashboard/tests",
        "/dashboard/calendar",
        "/dashboard/flash-cards/create-flash-cards/create-from-material",
        "/dashboard/audio-recap/generate-audio-recap/step-one",
        "/dashboard/tests/create-quiz/select-material"
    ].includes(pathname);

    const logoutHandler = async () => {
        // await logout();
        // toast.success("Logout successful!");
        // router.push("/login");
        try {
            await dispatch(LogoutAPI())
        } catch (error: any) {
            toast.error(error?.detail)
        }
    };


    useEffect(() => {
        if (response) {
            toast.success(response?.detail)
            logout();
            const store = useMaterialStore.getState();

            store.clearAll()
            // Clear persisted localStorage
            useMaterialStore.persist.clearStorage();

            const upload_store = useUploadStore.getState();

            upload_store.clearAll(); // cle
        }
    }, [response])

    useEffect(() => {
        if (error) {
            toast.error(error?.data)
        }
    }, [error])

    console.log(profileImage, "nfdvmfdbvkmfd  m,b")
    // Reset Badge when user opens dropdown
    // const handleOpenNotifications = () => {
    //     dispatch(markAllAsRead());
    // };

    return (
        <header>
            <div className="container">
                <div className="row justify-content-between align-items-center">
                    <div className="col-12">
                        <div className="header-menu hstack justify-content-between gap-2">
                            <div className="header_search input_field">
                                {
                                    pathIncluded &&
                                    <>
                                        <input
                                            type="search"
                                            className="form-control"
                                            placeholder="Start typing"
                                            value={search}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (value.length === 1 && value === ' ') return;
                                                setSearch(e.target.value)
                                            }}
                                        />
                                        <span className="search_icon">
                                            <i className="hgi hgi-stroke hgi-search-01"></i>
                                        </span>
                                    </>
                                }
                            </div>

                            <ul className="header-menu-list">
                                <li className="nav-item">
                                    <div className="streak_badge">
                                        <span className="streak_badge_icon">
                                            <Image
                                                src="/assets/images/fire-icon.svg"
                                                width={32}
                                                height={32}
                                                alt="Streak"
                                                unoptimized
                                            />
                                        </span>
                                        <span className="streak_badge_context">
                                            Streak: <strong>{userProfileResponse?.streak_count || 0}</strong>
                                        </span>
                                    </div>
                                </li>
                                {unreadCount > 0 && (
                                    <li className="nav-item">
                                        <a className="header-link-btn notification_btn">
                                            <svg width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M12 6.68164V9.86686" stroke="#707070" strokeWidth="1.5" strokeMiterlimit={10} strokeLinecap="round" />
                                                <path d="M12.0179 2.43457C8.49793 2.43457 5.64749 5.285 5.64749 8.80501V10.8137C5.64749 11.4641 5.37967 12.4398 5.04489 12.9946L3.8301 15.0224C3.08402 16.2754 3.60054 17.672 4.97793 18.1311C9.5501 19.652 14.4953 19.652 19.0675 18.1311C20.3588 17.7007 20.9136 16.1894 20.2153 15.0224L19.0005 12.9946C18.6658 12.4398 18.3979 11.4546 18.3979 10.8137V8.80501C18.3884 5.30414 15.5188 2.43457 12.0179 2.43457Z" stroke="#707070" strokeWidth="1.5" strokeMiterlimit={10} strokeLinecap="round" />
                                                <path d="M15.1849 18.5234C15.1849 20.2739 13.7501 21.7087 11.9997 21.7087C11.1292 21.7087 10.3258 21.3452 9.75184 20.7713C9.17793 20.1974 8.81445 19.3939 8.81445 18.5234" stroke="#707070" strokeWidth="1.5" strokeMiterlimit={10} />
                                            </svg>
                                            {unreadCount}
                                        </a>
                                    </li>
                                )}

                                <li className="nav-item">
                                    <div
                                        className="profile-nav-wrapper position-relative"
                                        ref={profileRef}
                                    >
                                        <button
                                            type="button"
                                            className="header-link-btn profile_btn"
                                            onClick={() => {
                                                // const isExpired =
                                                //     sessionStorage.getItem("subscription_expired");

                                                // if (isExpired) {
                                                //     handleSubscriptionBlock();
                                                //     return;
                                                // }

                                                setProfileOpen((prev) => !prev);
                                            }}
                                        >
                                            <Image
                                                src={profileImage}
                                                width={32}
                                                height={32}
                                                alt="user"
                                                unoptimized
                                            />
                                            <svg
                                                width="12"
                                                height="8"
                                                viewBox="0 0 12 8"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M1 1.5L6 6.5L11 1.5"
                                                    stroke="#707070"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </button>

                                        {profileOpen && (
                                            <div className="profile-list-dropdown profile-drop">
                                                {userProfileLoading
                                                    ? (
                                                        // Show loading spinner while data is being fetched
                                                        <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                                            <PulseLoader size={25} color="#ff7427" />
                                                        </div >
                                                    ) : userProfileError ? (
                                                        // Display error message if there is an issue fetching data
                                                        <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center'>
                                                            <p className='text-danger'>Something went wrong</p>
                                                        </div>
                                                    ) :
                                                        <ul className="list-unstyled mb-0">
                                                            <li>
                                                                <div className="profile-list-preview">
                                                                    <span className="profile-img">
                                                                        <Image
                                                                            src={profileImage}
                                                                            width={32}
                                                                            height={32}
                                                                            alt="Profile"
                                                                            unoptimized
                                                                        />
                                                                    </span>
                                                                    <span className="profile-detail">
                                                                        <span className="profile-name">
                                                                            {userProfileResponse?.name}
                                                                        </span>
                                                                        <span className="profile-email">
                                                                            {userProfileResponse?.email}
                                                                        </span>
                                                                    </span>
                                                                </div>
                                                            </li>

                                                            <li>
                                                                <Link
                                                                    href="/dashboard/profile"
                                                                    className="profile-links-list"
                                                                    onClick={() => setProfileOpen(false)}
                                                                >
                                                                    <span className="navicon">
                                                                        <i className="fa-regular fa-user"></i>
                                                                    </span>
                                                                    Profile Detail
                                                                </Link>
                                                            </li>

                                                            <li>
                                                                <Link
                                                                    href="/dashboard/my-subscription"
                                                                    className="profile-links-list"
                                                                    onClick={() => setProfileOpen(false)}
                                                                >
                                                                    <span className="navicon">
                                                                        <i className="hgi hgi-stroke hgi-dollar-01"></i>
                                                                    </span>
                                                                    My Subscription
                                                                </Link>
                                                            </li>

                                                            <li>
                                                                <button
                                                                    onClick={() => {
                                                                        logoutHandler();
                                                                        setProfileOpen(false)
                                                                    }
                                                                    }
                                                                    className="profile-links-list"
                                                                >
                                                                    <span className="navicon">
                                                                        <i className="fa-solid fa-arrow-right-from-bracket"></i>
                                                                    </span>
                                                                    {loading ? <PulseLoader color="#eb504a" size={15} /> : 'Logout'}
                                                                </button>
                                                            </li>
                                                        </ul>
                                                }
                                            </div>
                                        )}
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </header >
    );
}
