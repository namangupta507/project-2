"use client"

import AudioRecapSkeleton from "@/src/components/skeletons/AudioRecapSkeleton";
import { GetFolderDetailApi } from "@/src/redux/actions/my-library/GetFolderDetailAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useFlashcardStore } from "@/src/zustand/flashCardStore";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Page() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter()
    const { setTestOrQuizType } = useFlashcardStore()
    const { screenType, setSelectedFolder, selectedFolderId } = useLibraryStore()

    const { response, loading, error } = useSelector((state: RootState) => state.getFolderDetailForAll)
    
    useEffect(() => {
        if (id) {
            dispatch(GetFolderDetailApi(id, 'tests'))
            localStorage.setItem("selectedFolderId", id);
        }
    }, [id])

    useEffect(() => {
        if (selectedFolderId) {
            setSelectedFolder(null)
        }
    }, [])


    console.log(response?.data, "response")

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/tests">Tests</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Test And Quizes</li>
                                    </ul>
                                </nav>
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
                                                {
                                                    screenType === "all" &&
                                                    <>
                                                        <div className="col">
                                                            <Link href="/dashboard/tests/create-quiz/step-one" onClick={() => setSelectedFolder(id)} className="grid_card common-outer-card position-relative h-100">
                                                                <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                    <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                                </span>
                                                                <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Quiz</h3>
                                                            </Link>
                                                        </div>
                                                        <div className="col">
                                                            <Link href="/dashboard/tests/create-quiz/step-one"
                                                                onClickCapture={() => setTestOrQuizType(true)} onClick={() => setSelectedFolder(id)} className="grid_card common-outer-card position-relative h-100">
                                                                <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                    <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                                </span>
                                                                <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Test</h3>
                                                            </Link>
                                                        </div>
                                                    </>
                                                }
                                                {
                                                    screenType === "tests" &&

                                                    <div className="col">
                                                        <Link href="/dashboard/tests/create-quiz/step-one"
                                                            onClickCapture={() => setTestOrQuizType(true)} onClick={() => setSelectedFolder(id)} className="grid_card common-outer-card position-relative h-100">
                                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                            </span>
                                                            <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Test</h3>
                                                        </Link>
                                                    </div>

                                                }
                                                {
                                                    screenType === "quiz" &&
                                                    <div className="col">
                                                        <Link href="/dashboard/tests/create-quiz/step-one" className="grid_card common-outer-card position-relative h-100">
                                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                            </span>
                                                            <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Quiz</h3>
                                                        </Link>
                                                    </div>
                                                }

                                              
                                            </>}
                            </div>
                            
                        </div>
                         <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4 pt-3">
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
                                              
                                                {/* {
                                                    screenType === "tests" &&

                                                    <div className="col">
                                                        <Link href="/dashboard/tests/create-quiz/step-one"
                                                            onClickCapture={() => setTestOrQuizType(true)} onClick={() => setSelectedFolder(id)} className="grid_card common-outer-card position-relative h-100">
                                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                            </span>
                                                            <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Test</h3>
                                                        </Link>
                                                    </div>

                                                } */}
                                                {/* {
                                                    screenType === "quiz" &&
                                                    <div className="col">
                                                        <Link href="/dashboard/tests/create-quiz/step-one" className="grid_card common-outer-card position-relative h-100">
                                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                <i className="hgi hgi-stroke hgi-plus-sign text-primary" />
                                                            </span>
                                                            <h3 className="fs-5 fw-medium heading-clr mb-0 text-truncate" style={{ maxWidth: '100%' }}>Create New Quiz</h3>
                                                        </Link>
                                                    </div>
                                                } */}

                                                {
                                                    (response?.data?.test_quizzes && response?.data?.test_quizzes?.length > 0) &&
                                                    response?.data?.test_quizzes?.map((quiz: any, index: number) => {
                                                        return (<div className='col' key={index} style={{ cursor: 'pointer' }} onClick={() => {
                                                            if (quiz?.is_submitted) {
                                                                router.push(`/dashboard/tests/result/${quiz?.id}`);
                                                            } else {
                                                                router.push(`/dashboard/tests/overview/${quiz?.id}`);
                                                            }
                                                        }
                                                        }  >

                                                            <div className="common-outer-card d-block h-100 p-10">
                                                                <div className="library_content_card vstack justify-content-between gap-2">
                                                                    <div>
                                                                        <div className="library_img_blg position-relative">
                                                                            <img src="/assets/images/library-img.png" alt="Quiz" />
                                                                            <span className="library_badge fs-14 rounded-pill d-inline-block">
                                                                                {quiz.language === "en" ? "English" : "Hindi"}
                                                                            </span>
                                                                        </div>

                                                                        <div className="hstack justify-content-between mb-1">
                                                                            <h2 className="mb-0 fs-5 heading-clr fw-medium text-truncate">
                                                                                {quiz.title}
                                                                            </h2>
                                                                        </div>

                                                                        <p className="text-clr fs-14 mb-0">
                                                                            {quiz.questions.length} questions
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {/* <div className="common-outer-card d-block h-100 p-10">
                                                                    <div className="library_content_card vstack justify-content-between gap-2">
                                                                        <div>
                                                                            <div className="library_img_blg position-relative">
                                                                                <img src="/assets/images/library-img.png" alt="Library" />
                                                                                <span className="library_badge fs-14 rounded-pill d-inline-block">{card?.is_public === false ? '' : 'Public'}</span>
                                                                            </div>
                                                                            <div className="hstack justify-content-between mb-1">
                                                                                <h2 className="mb-0 fs-5 heading-clr fw-medium mb-0">{card?.title}</h2>
                                                                                <div className="hstack gap-2 justify-content-end dropup">
                                                                                    <button className="option_dots dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                                                                                        <svg width={4} height={15} viewBox="0 0 4 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                                            <path d="M1.50782 7.5H1.5168" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                            <path d="M1.50001 13.5H1.50899" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                            <path d="M1.51563 1.5H1.52461" stroke="#5B5A5A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                                                        </svg>
                                                                                    </button>
                                                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                                                        <li><Link href={`/dashboard/flash-cards/detail/${card.id}`} className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button"><i className="hgi hgi-stroke hgi-folder-edit fs-5 text-primary" /> View</Link></li>
                                                                                        <li><button className="dropdown-item fs-12 fw-medium hstack gap-2 lh-1" type="button" onClick={() => { handleDeleteFlashCardSet(card?.id) }}><i className="hgi hgi-stroke hgi-delete-03 fs-5 text-primary" /> Delete</button></li>
                                                                                    </ul>
                                                                                </div>
                                                                            </div>
                                                                            <p className="text-clr fs-14 mb-0">{card?.flashcards?.length} Cards</p>
                                                                        </div>
                                                                    </div>
                                                                </div> */}
                                                        </div>
                                                        )


                                                    })}
                                            </>}
                            </div>
                            
                        </div>
                    </div>
                </div>
            </div>

        </section >
    )
}