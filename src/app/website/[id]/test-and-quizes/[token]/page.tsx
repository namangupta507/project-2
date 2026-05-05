"use client"

import { GetMyLibraryApi } from "@/src/redux/actions/my-library/GetLibraryAction";
import { GetTestAndQuizesResultApi } from "@/src/redux/actions/test-and-quizes/GetTestAndQuizesResultAction";
import { QuizCloneAPI } from "@/src/redux/actions/test-and-quizes/QuizCloneAction";
import { quizCloneStateReset } from "@/src/redux/slices/test-and-quizes/QuizCloneSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

export default function Page() {

    const params = useParams<{ id: string; token: string }>();

    const dispatch = useDispatch<AppDispatch>()

    const [selectedLibraryId, setSelectedLibraryId] = useState<string | null>(null);
    console.log(selectedLibraryId, "<<<<<<<<<<<<<<<<<<sledcted");

    const [userToken, setUserToken] = useState('')
    const { response, loading, error } = useSelector((state: RootState) => state.getTestAndQuizesResult)
    const { response: libraryResponse, loading: libraryLoading, error: libraryError } = useSelector((state: RootState) => state.myLibrary)
    const { response: quizCloneResponse, loading: quizCloneLoading, error: quizCloneError } = useSelector((state: RootState) => state.quizClone)

    const id = params?.id;
    const token = params?.token;

    const [buttonToShow, setButtonToShow] = useState(false);

    const closeModal = () => {
        if (typeof window !== "undefined") {
            const modalEl = document.getElementById("cloneModal");

            if (modalEl) {
                const modal =
                    window.bootstrap?.Modal.getInstance(modalEl) ||
                    new window.bootstrap.Modal(modalEl);

                modal.hide();

                // ✅ FIX: remove leftover backdrop manually
                setTimeout(() => {
                    document.body.classList.remove("modal-open");

                    const backdrops = document.querySelectorAll(".modal-backdrop");
                    backdrops.forEach((bd) => bd.remove());
                }, 300);
            }
        }
    };

    const CloneTestQuizApi =
        (testId: string, libraryId: string) => async () => {
            try {
                console.log(testId, libraryId, "<<<<<<<lybrarry id ");

                await dispatch(QuizCloneAPI({ quiz_id: testId, library_id: libraryId }))
            } catch (err) {
                console.log(err);
            }
        };

    const resetCloneState = () => {
        setSelectedLibraryId(null);
    };

    useEffect(() => {
        const userToken = localStorage.getItem('authToken')

        if (userToken) {
            setUserToken(userToken)
            setButtonToShow(prev => !prev)
        }
    }, [])

    useEffect(() => {
        if (id && token && userToken) {
            dispatch(GetTestAndQuizesResultApi(id))
        }
    }, [id, token, userToken])

    useEffect(() => {
        if (userToken) {

            dispatch(GetMyLibraryApi())
        }
    }, [userToken])

    useEffect(() => {
        if (quizCloneResponse) {
            toast.success(quizCloneResponse?.detail || 'Quiz cloned successfully')
            closeModal();          // ✅ close modal
            resetCloneState();
            dispatch(quizCloneStateReset())
        }
    }, [quizCloneResponse])

    useEffect(() => {
        if (quizCloneError) {
            toast.error(quizCloneError?.detail || 'Something went wrong')
            closeModal();          // ✅ close modal
            resetCloneState();
            dispatch(quizCloneStateReset())
        }
    }, [quizCloneError])

    useEffect(() => {
        const modalEl = document.getElementById("cloneModal");

        if (!modalEl) return;

        const handleClose = () => {
            resetCloneState();

            // ✅ cleanup backdrop safely
            document.body.classList.remove("modal-open");
            document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
        };

        modalEl.addEventListener("hidden.bs.modal", handleClose);

        return () => {
            modalEl.removeEventListener("hidden.bs.modal", handleClose);
        };
    }, []);
    return (
        <section className="practice_section">
            <div className="container">
                <div className="row g-2 g-sm-4">

                    {
                        loading && userToken
                            ? (
                                <div className="col-12 col-sm-12 col-md-12 col-lg-12 d-flex justify-content-center">
                                    <PulseLoader color="#ff7427" size={25} />
                                </div>
                            ) : error && userToken ? (
                                // Display error message if there is an issue fetching data

                                <div className="col-12 col-sm-12 col-md-12 col-lg-12 d-flex justify-content-center">
                                    <p className='text-danger'>Something went wrong</p>
                                </div>) :
                                <div className="col-12">
                                    <div className="multi_choice_wrapper">
                                        {/* <h1 className="os_font text-center">Heart Health Review</h1> */}
                                        {/* <p className="it_font text-center">Shania24 shared "Heart Health Review" with you</p> */}
                                        <div className="signup_card hstack">
                                            <h2>Sign up to Nursify to save this practice test.</h2>
                                            <div className="hstack flex-wrap gap-2">
                                                {
                                                    !buttonToShow &&
                                                    <Link href="/login" className="primary_btn">Sign up free</Link>
                                                }
                                                {
                                                    buttonToShow &&
                                                    <button className="primary_btn" data-bs-toggle="modal" data-bs-target="#cloneModal">Clone</button>
                                                }
                                            </div>
                                        </div>
                                        {!userToken ? (
                                            <div className="question_wrapper">
                                                <div className="question_card">
                                                    <span className="question_count_badge">#1 <span>Multiple Choice</span></span>
                                                    <h2 className="fw-medium heading-clr mb-0">1. A drug that shifts the graded dose-response curve of an agonist to the right without reducing the maximum response ( E max ) is most likely which type of agent?</h2>
                                                    <div className="answer_list_option">
                                                        <ul className="mb-0">
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_1_A" disabled />
                                                                <label htmlFor="option_1_A" className="answer_label">Non-competitive antagonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_1_B" disabled />
                                                                <label htmlFor="option_1_B" className="answer_label">Partial agonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_1_C" disabled />
                                                                <label htmlFor="option_1_C" className="answer_label">Inverse agonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_1_D" disabled />
                                                                <label htmlFor="option_1_D" className="answer_label">Competitive antagonist</label>
                                                            </li>
                                                        </ul>
                                                    </div>
                                                </div>
                                                <div className="question_card">
                                                    <span className="question_count_badge">#2 <span>Multiple Choice</span></span>
                                                    <h2 className="fw-medium heading-clr mb-0">2. A drug that shifts the graded dose-response curve of an agonist to the right without reducing the maximum response ( E max ) is most likely which type of agent?</h2>
                                                    <div className="answer_list_option">
                                                        <ul className="mb-0">
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_2_A" disabled />
                                                                <label htmlFor="option_2_A" className="answer_label">Non-competitive antagonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_2_B" disabled />
                                                                <label htmlFor="option_2_B" className="answer_label">Partial agonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_2_C" disabled />
                                                                <label htmlFor="option_2_C" className="answer_label">Inverse agonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_2_D" disabled />
                                                                <label htmlFor="option_2_D" className="answer_label">Competitive antagonist</label>
                                                            </li>
                                                        </ul>
                                                    </div>
                                                </div>
                                                <div className="question_card">
                                                    <div className="skeleton_card">Sign up to view the remaining question!</div>
                                                    <span className="question_count_badge">#3 <span>Multiple Choice</span></span>
                                                    <h2 className="fw-medium heading-clr mb-0">3. A drug that shifts the graded dose-response curve of an agonist to the right without reducing the maximum response ( E max ) is most likely which type of agent?</h2>
                                                    <div className="answer_list_option">
                                                        <ul className="mb-0">
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_3_A" disabled />
                                                                <label htmlFor="option_3_A" className="answer_label">Non-competitive antagonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_3_B" disabled />
                                                                <label htmlFor="option_3_B" className="answer_label">Partial agonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_3_C" disabled />
                                                                <label htmlFor="option_3_C" className="answer_label">Inverse agonist</label>
                                                            </li>
                                                            <li>
                                                                <input type="radio" className="d-none" name="answer" id="option_3_D" disabled />
                                                                <label htmlFor="option_3_D" className="answer_label">Competitive antagonist</label>
                                                            </li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>)
                                            :

                                            <div className="question_wrapper">
                                                {response?.data?.test_quizzes?.map((quiz: any, index: number) => {
                                                    const isLocked = index >= 2; // 👉 after 2 questions lock

                                                    return (
                                                        <div className="question_card position-relative" key={quiz.id}>

                                                            {/* 🔵 LOCK OVERLAY */}
                                                            {isLocked && (
                                                                <div>
                                                                    <div className="skeleton_card">Sign up to view the remaining question!</div>
                                                                    <span className="question_count_badge">#3 <span>Multiple Choice</span></span>
                                                                    <h2 className="fw-medium heading-clr mb-0">3. A drug that shifts the graded dose-response curve of an agonist to the right without reducing the maximum response ( E max ) is most likely which type of agent?</h2>
                                                                    <div className="answer_list_option">
                                                                        <ul className="mb-0">
                                                                            <li>
                                                                                <input type="radio" className="d-none" name="answer" id="option_3_A" />
                                                                                <label htmlFor="option_3_A" className="answer_label">Non-competitive antagonist</label>
                                                                            </li>
                                                                            <li>
                                                                                <input type="radio" className="d-none" name="answer" id="option_3_B" />
                                                                                <label htmlFor="option_3_B" className="answer_label">Partial agonist</label>
                                                                            </li>
                                                                            <li>
                                                                                <input type="radio" className="d-none" name="answer" id="option_3_C" />
                                                                                <label htmlFor="option_3_C" className="answer_label">Inverse agonist</label>
                                                                            </li>
                                                                            <li>
                                                                                <input type="radio" className="d-none" name="answer" id="option_3_D" />
                                                                                <label htmlFor="option_3_D" className="answer_label">Competitive antagonist</label>
                                                                            </li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                            )
                                                            }

                                                            {/* Question */}
                                                            < span className="question_count_badge" >
                                                                #{index + 1} <span>{quiz.type}</span>
                                                            </span>

                                                            <h2 className="fw-medium heading-clr mb-0">
                                                                {index + 1}. {quiz.question_text}
                                                            </h2>

                                                            {/* Options */}
                                                            <div className="answer_list_option">
                                                                <ul className="mb-0">
                                                                    {quiz.options?.map((option: any) => {
                                                                        const isSelected = option.key === quiz.user_answer;
                                                                        const isCorrect = option.text === quiz.correct_answer;

                                                                        return (
                                                                            <li key={option.key}>
                                                                                <input
                                                                                    type="radio"
                                                                                    className="d-none"
                                                                                    checked={isSelected}
                                                                                    readOnly
                                                                                />

                                                                                <label
                                                                                    className={`answer_label 
                                                                    ${isSelected ? "selected" : ""} 
                                                                    ${isCorrect ? "correct" : ""} 
                                                                    ${isSelected && !isCorrect ? "wrong" : ""}
                                                                    ${isLocked ? "disabled" : ""}
                                                                    `}
                                                                                >
                                                                                    {option.text}
                                                                                </label>
                                                                            </li>
                                                                        );
                                                                    })}
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    );
                                                })}

                                                {/* 👉 Always show ONE extra locked card if only 2 questions */}
                                                {response?.data?.test_quizzes?.length <= 2 && (
                                                    <div className="question_card position-relative">
                                                        <div>
                                                            <div className="skeleton_card">Sign up to view the remaining question!</div>
                                                            <span className="question_count_badge">#3 <span>Multiple Choice</span></span>
                                                            <h2 className="fw-medium heading-clr mb-0">3. A drug that shifts the graded dose-response curve of an agonist to the right without reducing the maximum response ( E max ) is most likely which type of agent?</h2>
                                                            <div className="answer_list_option">
                                                                <ul className="mb-0">
                                                                    <li>
                                                                        <input type="radio" className="d-none" name="answer" id="option_3_A" />
                                                                        <label htmlFor="option_3_A" className="answer_label">Non-competitive antagonist</label>
                                                                    </li>
                                                                    <li>
                                                                        <input type="radio" className="d-none" name="answer" id="option_3_B" />
                                                                        <label htmlFor="option_3_B" className="answer_label">Partial agonist</label>
                                                                    </li>
                                                                    <li>
                                                                        <input type="radio" className="d-none" name="answer" id="option_3_C" />
                                                                        <label htmlFor="option_3_C" className="answer_label">Inverse agonist</label>
                                                                    </li>
                                                                    <li>
                                                                        <input type="radio" className="d-none" name="answer" id="option_3_D" />
                                                                        <label htmlFor="option_3_D" className="answer_label">Competitive antagonist</label>
                                                                    </li>
                                                                </ul>
                                                            </div>
                                                        </div>

                                                        {/* <span className="question_count_badge">
                                            #{response?.data?.test_quizzes?.length + 1} <span>Multiple Choice</span>
                                        </span>

                                        <h2 className="fw-medium heading-clr mb-0">
                                            Locked Question
                                        </h2> */}
                                                    </div>
                                                )}
                                            </div>
                                        }
                                    </div>
                                </div>
                    }
                </div>
            </div>

            {/* Modal */}
            < div className="modal fade" id="cloneModal" tabIndex={- 1
            } aria-labelledby="cloneModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-696">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h1 className="modal-title fs-5" id="cloneModalLabel">Clone to Study Set</h1>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" />
                        </div>
                        <div className="modal-body">
                            {/* <div className="header_search input_field mb-3">
                                <input type="search" className="form-control primary-lgt-bg" name="search" id="headerSearch" placeholder="Search" />
                                <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01 fs-5" /></span>
                            </div> */}
                            {
                                libraryLoading ? <div className="d-flex justify-content-center">
                                    <PulseLoader color="#ff7427" size={25} />
                                </div>
                                    : libraryError ? (
                                        // Display error message if there is an issue fetching data

                                        <div className="d-flex justify-content-center">
                                            <p className='text-danger'>Something went wrong</p>
                                        </div>) :
                                        <div className="clone_wrapper">
                                            {libraryResponse?.study_library && libraryResponse?.study_library?.length > 0 ? libraryResponse?.study_library.map((lib: any) => {
                                                return (
                                                    <a
                                                        href="#"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            setSelectedLibraryId(lib.id);
                                                        }}
                                                        className={`clone_set_card ${selectedLibraryId === lib.id ? "active" : ""}`}
                                                        key={lib?.id}
                                                    >
                                                        <div className="clone_set_icon">
                                                            <img src="/assets/images/cute-tiger-1.png" />
                                                        </div>
                                                        <div className="clone_set_detail">
                                                            <span className="clone_set_heading text-truncate">{lib?.title}</span>
                                                            <span className="clone_set_text text-truncate">{lib?.description}</span>
                                                        </div>
                                                    </a>
                                                )
                                            })
                                                :
                                                <p>No study library</p>
                                            }
                                        </div>
                            }
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="outline_btn" data-bs-dismiss="modal">Cancel</button>
                            <button
                                type="button"
                                className="primary_btn"
                                disabled={!selectedLibraryId}
                                onClick={() => {
                                    if (!selectedLibraryId) return;

                                    CloneTestQuizApi(id, selectedLibraryId)();
                                }}
                            >
                                {quizCloneLoading ? <PulseLoader color='#fffffff' size={15} /> : 'Clone'}
                            </button>
                        </div>
                    </div>
                </div>
            </div >

        </section >
    )
}