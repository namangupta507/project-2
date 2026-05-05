"use client"

import { LibraryModalValidationErrors } from "@/src/app/interfaces/Interfaces";
import { CreateLibraryAPI } from "@/src/redux/actions/my-library/CreateLibraryAction";
import { createLibraryStateReset } from "@/src/redux/slices/my-library/CreateLibrarySlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";


type CountsType = {
    materials: number;
    flashcards: number;
    tests: number;
    tutor_me: number;
    audio_recap: number;
};

export default function DetailPage() {
    const dispatch = useDispatch<AppDispatch>()
    const [counts, setCounts] = useState<CountsType>({
        materials: 0,
        flashcards: 0,
        tests: 0,
        tutor_me: 0,
        audio_recap: 0,
    });
    const [displayName, setDisplayName] = useState('')
    const [libraryValidationErrors, setLibraryValidationErrors] = useState<LibraryModalValidationErrors>({});
    const [libraryName, setLibraryName] = useState('');
    const [libraryDescription, setLibraryDescription] = useState('');
    const { response: createLibraryResponse, loading: createLibraryLoading, error: createLibraryError } = useSelector((state: RootState) => state.createLibrary);

    const validateLibraryForm = () => {
        const newErrors: LibraryModalValidationErrors = {};

        if (!libraryName) {
            newErrors.libraryName = 'Name is required';
        }
        if (!libraryDescription) {
            newErrors.libraryDescription = 'Description is required';
        }

        setLibraryValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };


    const handleLibrarySubmit = async () => {

        if (!validateLibraryForm()) return;

        try {
            await dispatch(CreateLibraryAPI({ title: libraryName, description: libraryDescription }));
        } catch (error: any) {
            toast.error(error?.detail);
        }
    }

    useEffect(() => {
        const modalEl = document.getElementById("createLibrary");

        if (!modalEl) return;

        const handleModalClose = () => {
            // clear errors
            setLibraryValidationErrors({});

            // clear form fields
            setLibraryName("");
            setLibraryDescription("");
        };

        modalEl.addEventListener("hidden.bs.modal", handleModalClose);

        return () => {
            modalEl.removeEventListener("hidden.bs.modal", handleModalClose);
        };
    }, []);

    useEffect(() => {
        if (createLibraryResponse?.data) {
            toast.success("Library created successfully");
            dispatch(createLibraryStateReset());
            setLibraryValidationErrors({});
            setLibraryName('');
            setLibraryDescription('');
            const modalEl = document.getElementById("createLibrary");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [createLibraryResponse])

    useEffect(() => {
        if (createLibraryError) {
            toast.error(createLibraryError?.data || 'Something went wrong. Please try again.');
            dispatch(createLibraryStateReset());
            setLibraryValidationErrors({});
            setLibraryName('');
            setLibraryDescription('');
            const modalEl = document.getElementById("createLibrary");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [createLibraryError])

    useEffect(() => {
        setCounts(JSON.parse(localStorage.getItem("counts") || '{}'))
        setDisplayName(localStorage.getItem("libraryName") || '')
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
                                        <li className="breadcrumb-item"><Link href="/dashboard/my-library">My Library</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Quick Summary</li>
                                    </ul>
                                </nav>
                                <div className="hstack justify-content-between gap-2">
                                    <h1>{displayName}</h1>
                                    {/* <div className="header_action_blk hstack gap-2">
                                        <button className="for_btn_icon bg_primary_outline_btn" data-bs-toggle="modal" data-bs-target="#createLibrary">New Library</button>
                                        <button className="for_btn_icon primary-btn">Start Learning</button>
                                    </div> */}
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-2 g-sm-4">
                                <div className="col">
                                    <div className="common-outer-card vstack justify-content-center align-items-center">
                                        <h2 className="text-primary fw-medium">{counts?.materials || 0}</h2>
                                        <h3 className="fs-6 fw-medium heading-clr mb-0">Materials</h3>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card vstack justify-content-center align-items-center">
                                        <h2 className="text-primary fw-medium">{counts?.flashcards || 0}</h2>
                                        <h3 className="fs-6 fw-medium heading-clr mb-0">Flashcards</h3>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card vstack justify-content-center align-items-center">
                                        <h2 className="text-primary fw-medium">{counts?.tests || 0}</h2>
                                        <h3 className="fs-6 fw-medium heading-clr mb-0">Tests &amp; Quiz fetch</h3>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card vstack justify-content-center align-items-center">
                                        <h2 className="text-primary fw-medium">{counts?.tutor_me || 0}</h2>
                                        <h3 className="fs-6 fw-medium heading-clr mb-0">Tutor me</h3>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card vstack justify-content-center align-items-center">
                                        <h2 className="text-primary fw-medium">{counts?.audio_recap || 0}</h2>
                                        <h3 className="fs-6 fw-medium heading-clr mb-0">Audio recap</h3>
                                    </div>
                                </div>
                            </div>
                            {/* <div className="listing_blk mt-4">
                                <ul className="list_blk list-unstyled mb-0">
                                    <li className="list_item">
                                        <div className="list_item_wrapper">
                                            <div className="common-outer-card">
                                                <div className="hstack justify-content-between gap-2 mb-10">
                                                    <span className="common_icon_box primary-lgt-bg">
                                                        <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                                    </span>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-0">Upload material</h3>
                                                    <div className="hstack justify-content-end gap-3 ms-auto">
                                                        <span className="custom_badge completed">Completed</span>
                                                    </div>
                                                </div>
                                                <p className="success_text hstack gap-2 fs-14 mb-0"><i className="hgi hgi-stroke hgi-checkmark-circle-03 fs-5" /> You have successfully uploaded your files.</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list_item">
                                        <div className="list_item_wrapper">
                                            <div className="common-outer-card">
                                                <div className="hstack justify-content-between gap-2 mb-10">
                                                    <span className="common_icon_box primary-lgt-bg">
                                                        <i className="hgi hgi-stroke hgi-calendar-03 text-primary fs-4" />
                                                    </span>
                                                    <h3 className="fs-6 fw-medium heading-clr mb-0">Add exam date</h3>
                                                    <div className="hstack justify-content-end gap-3 ms-auto">
                                                        <span className="custom_badge in_progress">In-progress</span>
                                                    </div>
                                                </div>
                                                <p className="text-clr fs-14 mb-0">Set an exam date to generate a personalized study schedule.</p>
                                                <button className="for_btn_icon primary-btn mt-3"><i className="hgi hgi-stroke hgi-plus-sign" /> Add Exam Date</button>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list_item">
                                        <div className="list_item_wrapper">
                                            <div className="common-outer-card">
                                                <h2 className="fs-5 heading-clr fw-semibold mb-2">AI-Generated Study Modules</h2>
                                                <div className="ai_prog_wrapper">
                                                    <div className="common-inner-card p-3">
                                                        <div className="hstack justify-content-between gap-2 mb-10">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">UploadUnderstanding the Greenhouse Effect and Human Influence material</h3>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <span className="custom_badge completed">Ready</span>
                                                            </div>
                                                        </div>
                                                        <p className="hstack gap-2 text-clr fs-14 mb-0">3 topics <span className="vr opacity-100" style={{ color: '#d9d9d9' }} />  Linked Study Material</p>
                                                        <div className="ai_progress_blk hstack gap-2 mt-3">
                                                            <div className="ai_progress position-relative">
                                                                <span className="percentage_counter">5% complete</span>
                                                                <div className="progress" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                    <div className="progress-bar" style={{ width: '30%' }} />
                                                                </div>
                                                            </div>
                                                            <button className="media_control_btn text-primary"><i className="hgi hgi-stroke hgi-play-circle-02" /></button>
                                                        </div>
                                                    </div>
                                                    <div className="common-inner-card p-3">
                                                        <div className="hstack justify-content-between gap-2 mb-10">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">UploadUnderstanding the Greenhouse Effect and Human Influence material</h3>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <span className="custom_badge completed">Ready</span>
                                                            </div>
                                                        </div>
                                                        <p className="hstack gap-2 text-clr fs-14 mb-0">3 topics <span className="vr opacity-100" style={{ color: '#d9d9d9' }} />  Linked Study Material</p>
                                                        <div className="ai_progress_blk hstack gap-2 mt-3">
                                                            <div className="ai_progress position-relative">
                                                                <span className="percentage_counter">5% complete</span>
                                                                <div className="progress" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                    <div className="progress-bar" style={{ width: '30%' }} />
                                                                </div>
                                                            </div>
                                                            <button className="media_control_btn text-primary"><i className="hgi hgi-stroke hgi-play-circle-02" /></button>
                                                        </div>
                                                    </div>
                                                    <div className="common-inner-card p-3">
                                                        <div className="hstack justify-content-between gap-2 mb-10">
                                                            <span className="common_icon_box primary-lgt-bg">
                                                                <i className="hgi hgi-stroke hgi-brain-02 text-primary fs-4" />
                                                            </span>
                                                            <h3 className="fs-6 fw-medium heading-clr mb-0">UploadUnderstanding the Greenhouse Effect and Human Influence material</h3>
                                                            <div className="hstack justify-content-end gap-3 ms-auto">
                                                                <span className="custom_badge completed">Ready</span>
                                                            </div>
                                                        </div>
                                                        <p className="hstack gap-2 text-clr fs-14 mb-0">3 topics <span className="vr opacity-100" style={{ color: '#d9d9d9' }} />  Linked Study Material</p>
                                                        <div className="ai_progress_blk hstack gap-2 mt-3">
                                                            <div className="ai_progress position-relative">
                                                                <span className="percentage_counter">5% complete</span>
                                                                <div className="progress" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                                                                    <div className="progress-bar" style={{ width: '30%' }} />
                                                                </div>
                                                            </div>
                                                            <button className="media_control_btn text-primary"><i className="hgi hgi-stroke hgi-play-circle-02" /></button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="common-outer-card p-3">
                                                <h2 className="fs-5 heading-clr text-center fw-semibold mb-2">When you are done</h2>
                                                <div className="main_action_blk hstack justify-content-center mt-3">
                                                    <button className="bg_primary_outline_btn px-md-4 w-100" style={{ maxWidth: 208 }}>Add Exam Date</button>
                                                    <button className="primary-btn px-md-4 w-100" style={{ maxWidth: 208 }}>Continue Learning</button>
                                                </div>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div> */}
                        </div>
                    </div>
                </div>
            </div>

            {/* Create New Library Modal */}
            <div className="modal fade" id="createLibrary" tabIndex={-1} aria-labelledby="createLibraryLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={() => {
                            setLibraryValidationErrors({});
                            if (libraryName) setLibraryName('');
                            if (libraryDescription) setLibraryDescription('');
                        }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="createLibraryLabel">Create New Library</h2>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="form_field">
                                    <label htmlFor="name">Name</label>
                                    <div className="input_field">
                                        <input type="text" className="form-control" name="name" id="name" placeholder="Enter your name" value={libraryName} onKeyDown={(e) => {
                                            if (e.key === " " && e.currentTarget.value.trim() === "") {
                                                e.preventDefault();
                                            }
                                        }} onChange={(e) => {
                                            setLibraryName(e.target.value);
                                            if (libraryValidationErrors.libraryName) {
                                                setLibraryValidationErrors(prev => ({ ...prev, libraryName: '' }));
                                            }
                                        }} />
                                    </div>
                                    <span className={`error ${libraryValidationErrors.libraryName ? 'd-block' : 'd-none'}`}>{libraryValidationErrors.libraryName}</span>
                                </div>
                                <div className="form_field">
                                    <label htmlFor="description">Description</label>
                                    <div className="input_field">
                                        <textarea className="form-control" rows={5} name="description" id="description" placeholder="Enter your description" value={libraryDescription} onKeyDown={(e) => {
                                            if (e.key === " " && e.currentTarget.value.trim() === "") {
                                                e.preventDefault();
                                            }
                                        }} onChange={(e) => {
                                            setLibraryDescription(e.target.value);
                                            if (libraryValidationErrors.libraryDescription) {
                                                setLibraryValidationErrors(prev => ({ ...prev, libraryDescription: '' }));
                                            }
                                        }} />
                                    </div>
                                    <span className={`error ${libraryValidationErrors.libraryDescription ? 'd-block' : 'd-none'}`}>{libraryValidationErrors.libraryDescription}</span>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer gap-2 border-0 m-0 p-0">
                            <button type="button" className="primary-btn w-100 m-0" onClick={handleLibrarySubmit}>{createLibraryLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create'}</button>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}