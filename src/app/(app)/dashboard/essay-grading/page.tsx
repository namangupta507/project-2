"use client"

import { UnderDevelopment } from "@/src/components/common/UnderDevelopment";
import { GetEssayGradingDataApi } from "@/src/redux/actions/essay-grading/GetEssayGradingDataAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useEditor } from "@tiptap/react";
import Link from "next/link";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearch } from "../../../context/SearchContext";
import AssignmentSkeleton from "@/src/components/skeletons/AssignmentSkeleton";
import Swal from "sweetalert2";
import { DeleteEssayAssignmentAPI } from "@/src/redux/actions/essay-grading/DeleteEssayAssignmentAction";
import { toast } from "react-toastify";
import { deleteEssayAssignmentStateReset } from "@/src/redux/slices/essay-grading/DeleteEssayGradingSlice";

export default function Page() {
    const { search } = useSearch()
    const dispatch = useDispatch<AppDispatch>()
    const { response, loading, error } = useSelector((state: RootState) => state.getEssayGrading);
    const { response: deleteResponse, loading: deleteLoading, error: deleteError } = useSelector((state: RootState) => state.deleteEssayAssignment);

    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(GetEssayGradingDataApi(search))
        }, 400);

        return () => clearTimeout(timer);

    }, [search, deleteResponse])


    const handleDeletion = async (id: any) => {
        Swal.fire({
            title: 'Are you sure?',
            text: `You want to delete this assignment?`,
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
                    await dispatch(DeleteEssayAssignmentAPI(id));

                } catch (error: any) {
                    Swal.fire(error?.detail);
                }
            }
        });
    }

    useEffect(() => {
        if (deleteResponse) {
            toast.success(deleteResponse?.detail || "Assignment deleted successfully")
            dispatch(deleteEssayAssignmentStateReset())
        }
    }, [deleteResponse])

    useEffect(() => {
        if (deleteError) {
            toast.error(deleteError?.data || "Failed to delete assignment")
            dispatch(deleteEssayAssignmentStateReset())
        }
    }, [deleteError])

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="hstack gap-2">
                                <div className="w-100">
                                    <h1>Essay Grading</h1>
                                    <p className="text-clr mt-1 mb-0 fw-medium">Upload assignments and get instant AI-powered feedback based on your custom rubric</p>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <Link href="/dashboard/essay-grading/new-assignment" className="for_btn_icon primary-btn"><i className="hgi hgi-stroke hgi-plus-sign" /> Grade New Assignment</Link>
                            </div>
                        </div>
                        <div className="common_card_wrapper">

                            {
                                loading
                                    ? (
                                        // Show loading spinner while data is being fetched
                                        // <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                        //     <PulseLoader size={25} color="#ff7427" />
                                        // </div >
                                        <div className="row g-2 g-sm-4">
                                            <div className="col-sm-9">
                                                <AssignmentSkeleton />
                                            </div>
                                        </div>
                                    ) : error ? (
                                        // Display error message if there is an issue fetching data
                                        <div className="row g-2 g-sm-4">
                                            <div className="col-sm-9">
                                                <p className='text-danger'>Something went wrong</p>
                                            </div>
                                        </div>
                                    ) :

                                        response?.data && response?.data?.length > 0 ?
                                            <div className="row g-2 g-sm-4">
                                                <div className="col-sm-9">
                                                    <div className="common-outer-card">
                                                        <div className="common_heading_flex">
                                                            <div className="w-100">
                                                                <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Previous Assignments</h2>
                                                                {response?.results && response?.results?.length > 0 &&
                                                                    <p className="text-clr mt-2 mb-0">View and manage your graded assignments</p>
                                                                }
                                                            </div>
                                                        </div>
                                                        <div className="assignments_wrapper">
                                                            <div className="material_card_wrapper mt-12">
                                                                {
                                                                    response?.data && response?.data?.length > 0 && (
                                                                        response?.data?.map((assignment: any, index: number) => (
                                                                            <div className="common_lgt_primary_card material_card flex-row mw-100 p-3" key={index}>
                                                                                <span className="common_icon_box bg-white text-primary">{index + 1}</span>
                                                                                <div>
                                                                                    <h3 className="fs-6 fw-medium heading-clr mb-1">{assignment.essay_title}</h3>
                                                                                    <p className="text-clr mb-0 fs-14">{assignment.created_at}</p>
                                                                                </div>
                                                                                <div className="hstack justify-content-end gap-3 ms-auto">
                                                                                    <Link href={`/dashboard/essay-grading/details/${assignment.id}`} className="primary-btn px-md-4">View Details</Link>
                                                                                    <button className="delete_danger_btn" onClick={() => handleDeletion(assignment?.id)}><i className="hgi hgi-stroke hgi-delete-03" /></button>
                                                                                </div>
                                                                            </div>
                                                                        )))
                                                                }

                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            : (
                                                <p className="mt-2 mb-0">No assignments found. Start by grading a new assignment!</p>
                                            )
                            }

                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}