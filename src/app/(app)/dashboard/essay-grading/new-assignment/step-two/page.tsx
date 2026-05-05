"use client"

import { useAssignmentStore } from "@/src/zustand/useAssignmentStore"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"

export default function Page() {

    const router = useRouter()

    // Connect to Zustand store
    const { isRubric, setIsRubric } = useAssignmentStore()

    const handleNext = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        if (isRubric !== null) {

            router.push("/dashboard/essay-grading/new-assignment/step-three")
        } else {
            toast.error("Please select one option before proceeding to the next step.")
        }
    }

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/essay-grading">Essay Grading</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Grade New Assignment</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Grade New Assignment</h1>
                                    </div>
                                </div>
                                <div className="common_heading_flex mt-4 mb-0">
                                    <div className="w-100">
                                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Step 2: Do you have a rubric for this assignment?</h2>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <h3 className="fs-6 fw-semibold heading-clr mb-1">Would you like to provide a rubric for this assignment?</h3>
                                    <p className="heading-clr fs-14 fw-medium mb-0"><span className="text-clr">Note:</span> If you have a rubric as well, you'll have a chance to provide it in the next step</p>
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="grade_new_blk">
                                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-2 g-sm-4">
                                    <div className="col">
                                        <input type="radio" name="rubric" className="d-none" id="cardCheck_1" checked={isRubric === true}
                                            onChange={() => setIsRubric(true)} />
                                        <label htmlFor="cardCheck_1" className="checkbox_card vstack gap-2 align-items-center common-outer-card position-relative py-md-5">
                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                <i className="hgi hgi-stroke hgi-checkmark-circle-01 fs-5 text-primary" />
                                            </span>
                                            <div>
                                                <h3 className="fs-6 fw-medium heading-clr text-center mb-1 text-truncate">Yes, I have rubric</h3>
                                                <p className="fs-14 text-clr text-center fw-medium mb-0">I'll provide my grading criteria</p>
                                            </div>
                                        </label>
                                    </div>
                                    <div className="col">
                                        <input type="radio" name="rubric" className="d-none" id="cardCheck_2" checked={isRubric === false}
                                            onChange={() => setIsRubric(false)} />
                                        <label htmlFor="cardCheck_2" className="checkbox_card vstack gap-2 align-items-center common-outer-card position-relative py-md-5">
                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                <i className="hgi hgi-stroke hgi-cancel-circle fs-5 text-primary" />
                                            </span>
                                            <div>
                                                <h3 className="fs-6 fw-medium heading-clr text-center mb-1 text-truncate">No, skip this step</h3>
                                                <p className="fs-14 text-clr text-center fw-medium mb-0">No, I'll AI determine the grading</p>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                                <div className="main_action_blk hstack justify-content-start mt-4">
                                    <button className="bg_primary_outline_btn px-md-5" onClick={() => router.push("/dashboard/essay-grading/new-assignment")}>Cancel</button>
                                    <button className="primary-btn px-md-5" onClick={handleNext}>Next</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}