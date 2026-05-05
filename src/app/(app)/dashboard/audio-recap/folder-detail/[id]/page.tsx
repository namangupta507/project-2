"use client"

import AudioRecapSkeleton from "@/src/components/skeletons/AudioRecapSkeleton";
import { getRecapImage } from "@/src/lib/constants";
import { DeleteAudioRecapAPI } from "@/src/redux/actions/audio-recap/DeleteAudioRecapAction";
import { GetFolderDetailApi } from "@/src/redux/actions/my-library/GetFolderDetailAction";
import { deleteAudioRecapFolderStateReset } from "@/src/redux/slices/audio-recap/DeleteAudioRecapFolderSlice";
import { deleteAudioRecapStateReset } from "@/src/redux/slices/audio-recap/DeleteAudioRecapSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function Page() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useDispatch<AppDispatch>();

    const { setSelectedFolder, selectedFolderId } = useLibraryStore()

    const { response, loading, error } = useSelector((state: RootState) => state.getFolderDetailForAll)

    const { response: deleteAudioRecapResponse, loading: deleteAudioRecapLoading, error: deleteAudioRecapError } = useSelector((state: RootState) => state.deleteAudioRecap);

    const handleDeleteAudioRecap = async (id: string) => {
        Swal.fire({
            title: 'Are you sure?',
            text: `You want to delete this audio recap?`,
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
                    await dispatch(DeleteAudioRecapAPI(id));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });
    }

    useEffect(() => {
        if (deleteAudioRecapResponse) {
            toast.success(deleteAudioRecapResponse?.detail);
            dispatch(deleteAudioRecapStateReset())
            dispatch(GetFolderDetailApi(id, 'audio-recap'))

        }
    }, [deleteAudioRecapResponse])

    useEffect(() => {
        if (deleteAudioRecapError) {
            toast.error(deleteAudioRecapError?.data);
            dispatch(deleteAudioRecapStateReset())
        }
    }, [deleteAudioRecapError])

    useEffect(() => {
        if (id) {
            dispatch(GetFolderDetailApi(id, 'audio-recap'))
            localStorage.setItem("selectedFolderId", id);
        }
    }, [id])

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
                                        <li className="breadcrumb-item"><Link href="/dashboard/audio-recap">Audio Recap</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Audio Recaps</li>
                                    </ul>
                                </nav>
                            </div>
                        </div>


                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xxl-4 g-2 g-sm-4">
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
                                                <div className="col">
                                                    <Link href="/dashboard/audio-recap/generate-audio-recap" onClick={() => setSelectedFolder(id)} className="grid_card common-outer-card position-relative h-100">
                                                        <span className="common_icon_box primary-lgt-bg rounded-50">
                                                            <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                        </span>
                                                        <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Audio Recap</h3>
                                                    </Link>
                                                </div>

                                            </>}
                            </div>

                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xxl-4 g-2 g-sm-4 mt-3">
                                {(response?.data?.recaps && response?.data?.recaps?.length > 0) && response?.data?.recaps?.map((recap: any, index: number) => {
                                    return (

                                        <div className="col" key={index} >
                                            <div className="common-outer-card d-block h-100 p-10">
                                                <div className="library_content_card vstack justify-content-between gap-2">
                                                    <div>
                                                        <div className="library_img_blg position-relative">
                                                            <img src={getRecapImage(recap)} alt="audio_recap" />
                                                        </div>
                                                        <div className="hstack justify-content-between mb-1">
                                                            <h2 className="mb-0 fs-5 heading-clr fw-medium mb-0">{recap?.title}</h2>
                                                            <div className="hstack gap-2 justify-content-end dropup">
                                                                <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                    <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                        <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                        <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                        <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                    </svg>
                                                                </button>
                                                                <ul className="dropdown-menu dropdown-menu-end">
                                                                    <li><Link href={`/dashboard/audio-recap/media-summary/${recap?.id}`} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> Play</Link></li>
                                                                    <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => handleDeleteAudioRecap(recap?.id)}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> {deleteAudioRecapLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Delete'}</button></li>
                                                                </ul>
                                                            </div>
                                                        </div>
                                                        <p className="text-clr fs-14 mb-0">{recap?.focus_topic}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                }
                                )

                                }

                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </section >
    )
}