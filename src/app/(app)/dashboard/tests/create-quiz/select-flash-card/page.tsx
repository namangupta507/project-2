"use client"

import PatientSimulatorSkeleton from "@/src/components/skeletons/PatientSimulatorSkeleton";
import { GetFlashCardsDataApi } from "@/src/redux/actions/flash-card/GetFlashCardsAction";
import { GetMaterialsDataApi } from "@/src/redux/actions/notes/GetMaterialsAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useMaterialStore } from "@/src/zustand/store";
import Link from "next/link"
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PuffLoader, PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

export default function Page() {

    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter()
    const [viewStyle, setViewStyle] = useState(false);
    const { response, error, loading } = useSelector((state: RootState) => state.getFlashCards)
    const { materialId, setMaterialId, setFromPath, clearAll } = useMaterialStore();

    const handleNext = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()

        if (!materialId) {
            toast.error('Please select at least one flashcard set')
        } else {
            router.push("/dashboard/tests/create-quiz/add-quantity")
        }
    }

    useEffect(() => {
        const previous = localStorage.getItem('previousPath')
        if (previous === '/dashboard/tests/create-quiz/step-one') {
            clearAll()
        }
    }, [])

    useEffect(() => {

        dispatch(GetFlashCardsDataApi({})
        );
    }, []);

    useEffect(() => {
        if (error) {
            toast?.error(error?.data)
        }
    }, [error])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/tests">Quiz & Tests
                                        </Link></li>
                                        <li className="breadcrumb-item text-capitalize">Select Material</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Upload or Select Material</h1>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-sm-2 g-2 g-sm-4">
                                <div className="col">
                                    <div className="common-outer-card position-relative p-0 vstack justify-content-between h-100">
                                        <div className="steps_box">
                                            <div className="mb-20">
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">1</span> of 3</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">Select your material</h2>
                                                <p className="text-clr fw-medium mb-0 mt-1">Choose materials to generate tests and quizes from</p>
                                            </div>
                                            <div className="hstack justify-content-end gap-3 mb-20">
                                                {/* <div className="header_search input_field">
                                                    <input type="search" className="form-control" name="search" id="headerSearch" placeholder="Start typing" />
                                                    <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01" /></span>
                                                </div> */}
                                                {/* <div className="layout_btn_blk hstack">
                                                    <button className={`layout_element_btn grid_btn ${viewStyle ? '' : 'active'}`} id="gridBtn" onClick={() => setViewStyle(prev => !prev)}><i className="hgi hgi-stroke hgi-grid-view" /></button>
                                                    <button className={`layout_element_btn list_btn ${viewStyle ? 'active' : ''}`} id="listBtn" onClick={() => setViewStyle(true)}><i className="hgi hgi-stroke hgi-left-to-right-list-bullet" /></button>
                                                </div> */}
                                            </div>
                                            <div className={`common_card_wrapper gar_mat_card_wrap layout_wrapper ${viewStyle ? 'list_layout' : ''}`}>
                                                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-2 g-sm-4">
                                                    {
                                                        loading ?
                                                            <>
                                                                <PatientSimulatorSkeleton />
                                                                <PatientSimulatorSkeleton />
                                                                <PatientSimulatorSkeleton />
                                                            </>
                                                            :
                                                            error ? (
                                                                // Display error message if there is an issue fetching data
                                                                <div className="col-12 col-sm-12 col-md-12 col-xl-12 d-flex align-items-center justify-content-center">
                                                                    <p className='text-danger'>Something went wrong</p>
                                                                </div>
                                                            ) :

                                                                response?.data?.flashcard_sets?.length === 0 ?
                                                                    <div className="col" onClick={() => localStorage.setItem('addFrom', 'tests')}>
                                                                        <Link href="/dashboard/flash-cards/create-flash-cards/step-one" className="grid_card common-outer-card position-relative h-100">
                                                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                                <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                                            </span>
                                                                            <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Flashcard Set</h3>
                                                                        </Link>
                                                                    </div>
                                                                    :
                                                                    response?.data?.flashcard_sets && response?.data?.flashcard_sets?.length > 0 ?
                                                                        response?.data?.flashcard_sets?.map((card) => {
                                                                            const isSelected = materialId === card?.id
                                                                            return (

                                                                                <div className="col" key={card?.id} onClick={() => {

                                                                                    setMaterialId(card?.id)
                                                                                    setFromPath('flashcard-screen')

                                                                                }}>
                                                                                    <input type="radio" className="d-none" id={card?.id} name="material" checked={isSelected} readOnly />
                                                                                    <label htmlFor={card?.id} className={`checkbox_card common-outer-card position-relative w-100 ${viewStyle ? 'list_card' : 'grid_card'}`}
                                                                                    >
                                                                                        <img src="/assets/images/library-img.png" alt="Library" />
                                                                                        {/* <span className="library_badge fs-14 rounded-pill d-inline-block">{card?.is_public === false ? '' : 'Public'}</span> */}
                                                                                        <div>
                                                                                            <h2 className="mb-0 fs-5 heading-clr fw-medium mb-0">{card?.title}</h2>
                                                                                        </div>
                                                                                        <p className="text-clr fs-14 mb-0">{card?.flashcards?.length} Cards</p>
                                                                                    </label>
                                                                                </div>
                                                                            )
                                                                        })
                                                                        :
                                                                        <p className="text-clr">No data available</p>
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href="/dashboard/tests/create-quiz/step-one" className="bg_primary_outline_btn fw-medium px-md-4">Back</Link>
                                            <Link href="#" className="primary-btn fw-medium px-md-4" onClick={handleNext}>Next</Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        <div className="create_flashcard_img_blk vstack justify-content-center">
                                            <h2 className="fs-28 fw-semibold heading-clr mb-2 w-100 text-center">Create Flashcards</h2>
                                            <h3 className="fs-6 fw-medium text-clr mb-0 w-100 text-center">Transform your materials into interactive flashcards</h3>
                                            <div className="flashcard_img hstack justify-content-center">
                                                <img src="/assets/images/flashcard.svg" alt="Flashcard" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section >

    )
}