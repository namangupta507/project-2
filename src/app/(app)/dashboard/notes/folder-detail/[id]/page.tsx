"use client"

import AudioRecapSkeleton from "@/src/components/skeletons/AudioRecapSkeleton";
import NoteMaterialSkeleton from "@/src/components/skeletons/NotesAndMaterialsSkeleton";
import { GetFolderDetailApi } from "@/src/redux/actions/my-library/GetFolderDetailAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PuffLoader } from "react-spinners";

export default function Page() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useDispatch<AppDispatch>();

    const { setSelectedFolder, selectedFolderId } = useLibraryStore()
    const [isFirstLoad, setIsFirstLoad] = useState(true);
    const { response, loading, error } = useSelector((state: RootState) => state.getFolderDetailForAll)

    useEffect(() => {
        if (!id) return;

        // ✅ call immediately
        dispatch(GetFolderDetailApi(id, 'notes'));

        // ✅ then poll every 15 sec
        const interval = setInterval(() => {
            dispatch(GetFolderDetailApi(id, 'notes'));
        }, 15000);

        return () => clearInterval(interval);
    }, [id, dispatch]);

    useEffect(() => {
        if (response) {
            setIsFirstLoad(false);
        }
    }, [response]);

    useEffect(() => {
        if (selectedFolderId) {
            setSelectedFolder(null)
        }
    }, [])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/notes">Notes</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Materials</li>
                                    </ul>
                                </nav>
                            </div>
                        </div>


                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4">
                                {
                                    isFirstLoad && loading ?

                                        // Show loading spinner while data is being fetched
                                        // <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                        //     <PulseLoader size={25} color="#ff7427" />
                                        // </div >
                                        <>
                                            <NoteMaterialSkeleton />
                                            <NoteMaterialSkeleton />
                                            <NoteMaterialSkeleton />
                                        </>
                                        : error ?
                                            // Display error message if there is an issue fetching data
                                            <div className='col-12 col-sm-12 col-md-12 col-xl-12 d-flex align-items-center justify-content-center'>
                                                <p className='text-danger'>Something went wrong</p>
                                            </div>
                                            :
                                            <>
                                                <div className="col">

                                                    <Link href="/dashboard/notes/add-materials" className="common-outer-card position-relative grid_card" onClick={() => {
                                                        localStorage.setItem('addFrom', 'notes');
                                                        setSelectedFolder(id)
                                                    }}>
                                                        <span className="common_icon_box primary-lgt-bg rounded-50">
                                                            <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#FF7427" />
                                                            </svg>
                                                        </span>
                                                        <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>Add Material</h3>
                                                    </Link>
                                                </div>

                                            </>}
                            </div>

                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 row-cols-xxl-4 g-2 g-sm-4 mt-3">
                                {
                                    (response?.data?.materials && response?.data?.materials?.length > 0) &&
                                    response?.data?.materials?.map((card: any, index: number) => {
                                        return (
                                            <div className="col" key={index} >
                                                <div className={`common-outer-card position-relative grid_card`}>
                                                    {/* Overlay when pending */}
                                                    {card?.status === "pending" && (
                                                        <div className="upload-overlay">
                                                            <div className="d-flex flex-column align-items-center gap-2">
                                                                <PuffLoader size={15} color="#000000" />
                                                                <span>Uploading...</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                    <span className="common_icon_box primary-lgt-bg rounded-50">
                                                        <svg width={36} height={39} viewBox="0 0 36 39" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                            <path d="M8.25 19.25C7.88533 19.25 7.53559 19.3949 7.27773 19.6527C7.01987 19.9106 6.875 20.2603 6.875 20.625V27.5C6.875 27.8647 7.01987 28.2144 7.27773 28.4723C7.53559 28.7301 7.88533 28.875 8.25 28.875C8.61467 28.875 8.96441 28.7301 9.22227 28.4723C9.48013 28.2144 9.625 27.8647 9.625 27.5V26.125H10.3125C11.2242 26.125 12.0985 25.7628 12.7432 25.1182C13.3878 24.4735 13.75 23.5992 13.75 22.6875C13.75 21.7758 13.3878 20.9015 12.7432 20.2568C12.0985 19.6122 11.2242 19.25 10.3125 19.25H8.25ZM10.3125 23.375H9.625V22H10.3125C10.4948 22 10.6697 22.0724 10.7986 22.2014C10.9276 22.3303 11 22.5052 11 22.6875C11 22.8698 10.9276 23.0447 10.7986 23.1736C10.6697 23.3026 10.4948 23.375 10.3125 23.375ZM15.125 20.625C15.125 20.2603 15.2699 19.9106 15.5277 19.6527C15.7856 19.3949 16.1353 19.25 16.5 19.25H17.1875C18.4639 19.25 19.6879 19.757 20.5905 20.6595C21.493 21.5621 22 22.7861 22 24.0625C22 25.3389 21.493 26.5629 20.5905 27.4655C19.6879 28.368 18.4639 28.875 17.1875 28.875H16.5C16.1353 28.875 15.7856 28.7301 15.5277 28.4723C15.2699 28.2144 15.125 27.8647 15.125 27.5V20.625ZM17.875 26.0081C18.2779 25.8664 18.6268 25.6031 18.8737 25.2546C19.1205 24.9061 19.2531 24.4896 19.2531 24.0625C19.2531 23.6354 19.1205 23.2189 18.8737 22.8704C18.6268 22.5219 18.2779 22.2586 17.875 22.1169V26.0081ZM23.375 27.5V20.625C23.375 20.2603 23.5199 19.9106 23.7777 19.6527C24.0356 19.3949 24.3853 19.25 24.75 19.25H28.875C29.2397 19.25 29.5894 19.3949 29.8473 19.6527C30.1051 19.9106 30.25 20.2603 30.25 20.625C30.25 20.9897 30.1051 21.3394 29.8473 21.5973C29.5894 21.8551 29.2397 22 28.875 22H26.125V23.375H28.875C29.2397 23.375 29.5894 23.5199 29.8473 23.7777C30.1051 24.0356 30.25 24.3853 30.25 24.75C30.25 25.1147 30.1051 25.4644 29.8473 25.7223C29.5894 25.9801 29.2397 26.125 28.875 26.125H26.125V27.5C26.125 27.8647 25.9801 28.2144 25.7223 28.4723C25.4644 28.7301 25.1147 28.875 24.75 28.875C24.3853 28.875 24.0356 28.7301 23.7777 28.4723C23.5199 28.2144 23.375 27.8647 23.375 27.5ZM19.25 9.625V0H6.875C5.78098 0 4.73177 0.434597 3.95818 1.20818C3.1846 1.98177 2.75 3.03098 2.75 4.125V15.125C2.02065 15.125 1.32118 15.4147 0.805456 15.9305C0.289731 16.4462 0 17.1457 0 17.875V30.25C0 30.9793 0.289731 31.6788 0.805456 32.1945C1.32118 32.7103 2.02065 33 2.75 33V34.375C2.75 35.469 3.1846 36.5182 3.95818 37.2918C4.73177 38.0654 5.78098 38.5 6.875 38.5H28.875C29.969 38.5 31.0182 38.0654 31.7918 37.2918C32.5654 36.5182 33 35.469 33 34.375V33C33.7293 33 34.4288 32.7103 34.9445 32.1945C35.4603 31.6788 35.75 30.9793 35.75 30.25V17.875C35.75 17.1457 35.4603 16.4462 34.9445 15.9305C34.4288 15.4147 33.7293 15.125 33 15.125V13.75H23.375C22.281 13.75 21.2318 13.3154 20.4582 12.5418C19.6846 11.7682 19.25 10.719 19.25 9.625ZM33 17.875V30.25H2.75V17.875H33ZM22 9.625V0.160875C22.6718 0.353852 23.2836 0.714383 23.7779 1.20862L31.7914 9.22213C32.2856 9.71641 32.6461 10.3282 32.8391 11H23.375C23.0103 11 22.6606 10.8551 22.4027 10.5973C22.1449 10.3394 22 9.98967 22 9.625Z" fill="#FF7528" />
                                                        </svg>
                                                    </span>
                                                    <div>
                                                        <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: 150 }}>{card?.note_name}</h3>
                                                        <p className="list_card_date fs-14 text-clr fw-medium mb-0">{card?.created_at.split(',').slice(0, 2).join(',')}</p>
                                                    </div>
                                                    <div className="grid_card_position hstack gap-2 justify-content-end ms-auto dropup">
                                                        <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                            <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                            </svg>
                                                        </button>
                                                        <ul className="dropdown-menu dropdown-menu-end">
                                                            {/* <li><a href="edit-library.html" className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Edit</a></li> */}
                                                            <li><Link href={`/dashboard/notes/material-detail/${card?.id}`} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> View</Link></li>
                                                            {/* <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> Delete</button></li> */}
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })
                                    // :
                                    // <p className="text-clr">No data available</p>

                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </section >
    )
}