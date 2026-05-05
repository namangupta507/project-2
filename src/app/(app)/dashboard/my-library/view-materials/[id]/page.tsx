"use client"

import { GetLibraryMaterialsApi } from "@/src/redux/actions/my-library/GetLibraryMaterialsAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Page() {

    const { id } = useParams();
    const dispatch = useDispatch<AppDispatch>()
    const { response, loading, error } = useSelector((state: RootState) => state.libraryMaterials)

    const libraryId = Array.isArray(id) ? id[0] : id;

    useEffect(() => {
        if (libraryId) {
            dispatch(GetLibraryMaterialsApi(libraryId));
        }
    }, [libraryId]);


    useEffect(() => {
        if (response?.data?.counts) {
            localStorage.setItem(
                "counts",
                JSON.stringify(response.data.counts)
            );
            localStorage.setItem("libraryName", response?.data?.title || "Library");
        }
    }, [response]);

    const hasAnyData =
        (response?.data?.materials?.length || 0) > 0 ||
        (response?.data?.flashcards?.length || 0) > 0 ||
        (response?.data?.audio_recaps?.length || 0) > 0;
    console.log(response, "Response of materials")

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/my-library">My Library</Link></li>
                                        <li className="breadcrumb-item text-capitalize">View Material</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <h1>View Material</h1>
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row g-2 g-sm-4">
                                <div className="col-sm-9">
                                    <div className="common-outer-card">
                                        <div className="common_heading_flex">
                                            <div className="w-100">
                                                <h2 className="fs-5 heading-clr fw-semibold mb-2">{`${response?.data?.title} Materials`}</h2>
                                                <p className="text-clr mb-1">Name of study set: <span className="heading-clr fw-semibold">{response?.data?.title}</span></p>
                                                <p className="text-clr mb-0">Date completed: <span className="heading-clr fw-semibold">{response?.data?.created_at}</span></p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Uploaded Materials */}
                                    <div className="common-outer-card">
                                        <div className="common_heading_flex">
                                            <div className="w-100">
                                                <h2 className="fs-5 heading-clr fw-semibold mb-2">Your Uploaded Material</h2>
                                                <p className="text-clr mb-0">Begin by uploading your materials or generating content using AI to create a personalized study plan.</p>
                                                <p className="text-clr fs-14 mt-12 mb-0">To upload more materials, go to "Notes Section" and click "Add material".</p>
                                            </div>
                                        </div>

                                        {
                                            hasAnyData ? (
                                                <>
                                                    {/* Materials */}
                                                    {response?.data?.materials && response?.data?.materials?.length > 0
                                                        && response?.data?.materials?.map((m: any, index: number) => {
                                                            return (
                                                                <div className="material_card_wrapper" key={index}>
                                                                    <div className="common_lgt_primary_card material_card flex-row mw-100 p-3">
                                                                        <span className="common_icon_box bg-white">
                                                                            <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                                                        </span>
                                                                        <h3 className="fs-6 fw-medium heading-clr mb-0">{m?.file_name}</h3>
                                                                        <div className="hstack justify-content-end gap-3 ms-auto">
                                                                            {/* <Link href={`/dashboard/my-library/details/${m?.id}`} className="primary-btn px-md-4">View Details</Link> */}
                                                                            <Link href={`/dashboard/notes/material-detail/${m?.id}`} className="primary-btn px-md-4">View Details</Link>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })
                                                    }
                                                    {/* Flashcards */}
                                                    {response?.data?.flashcards && response?.data?.flashcards?.length > 0
                                                        && response?.data?.flashcards?.map((m: any, index: number) => {
                                                            return (
                                                                <div className="material_card_wrapper" key={index}>
                                                                    <div className="common_lgt_primary_card material_card flex-row mw-100 p-3">
                                                                        <span className="common_icon_box bg-white">
                                                                            <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                                                        </span>
                                                                        <h3 className="fs-6 fw-medium heading-clr mb-0">{m?.title}</h3>
                                                                        <div className="hstack justify-content-end gap-3 ms-auto">
                                                                            {/* <Link href={`/dashboard/my-library/details/${m?.id}`} className="primary-btn px-md-4">View Details</Link> */}
                                                                            <Link href={`/dashboard/flash-cards/detail/${m?.id}`} className="primary-btn px-md-4">View Details</Link>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })
                                                    }
                                                    {/* Audio Recaps */}
                                                    {
                                                        response?.data?.audio_recaps && response?.data?.audio_recaps?.length > 0
                                                        && response?.data?.audio_recaps?.map((m: any, index: number) => {
                                                            return (
                                                                <div className="material_card_wrapper" key={index}>
                                                                    <div className="common_lgt_primary_card material_card flex-row mw-100 p-3">
                                                                        <span className="common_icon_box bg-white">
                                                                            <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                                                        </span>
                                                                        <h3 className="fs-6 fw-medium heading-clr mb-0">{m?.title}</h3>
                                                                        <div className="hstack justify-content-end gap-3 ms-auto">
                                                                            {/* <Link href={`/dashboard/my-library/details/${m?.id}`} className="primary-btn px-md-4">View Details</Link> */}
                                                                            <Link href={`/dashboard/audio-recap/media-summary/${m?.id}`} className="primary-btn px-md-4">View Details</Link>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })

                                                    }
                                                </>
                                            ) : (
                                                <h4 className="text-bold text-center" style={{ color: '#ff7427' }}>No uploaded materials</h4>
                                            )
                                        }
                                    </div>

                                    {/* AI Provided Materials */}
                                    <div className="common-outer-card">
                                        <div className="common_heading_flex">
                                            <div className="w-100">
                                                <h2 className="fs-5 heading-clr fw-semibold mb-2">Ai Provided Material</h2>
                                                <p className="text-clr mb-0">Begin by uploading your materials or generating content using AI to create a personalized study plan.</p>
                                                <p className="text-clr fs-14 mt-12 mb-0">To upload more materials, go to "Notes Section" and click "Add material".</p>
                                            </div>
                                        </div>
                                        {
                                            response?.data?.ai_materials && response?.data?.ai_materials?.length > 0
                                                ? response?.data?.ai_materials?.map((m: any, index: number) => {
                                                    return (
                                                        <div className="material_card_wrapper" key={index}>
                                                            <div className="common_lgt_primary_card material_card flex-row mw-100 p-3">
                                                                <span className="common_icon_box bg-white">
                                                                    <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                                                </span>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">{m?.note_name}</h3>
                                                                <div className="hstack justify-content-end gap-3 ms-auto">
                                                                    {/* <Link href={`/dashboard/my-library/details/${m?.id}`} className="primary-btn px-md-4">View Details</Link> */}
                                                                    <Link href={`/dashboard/notes/material-detail/${m?.id}`} className="primary-btn px-md-4">View Details</Link>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                })
                                                : (
                                                    <h4 className="text-bold text-center" style={{ color: '#ff7427' }}>No AI provided materials</h4>
                                                )
                                        }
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