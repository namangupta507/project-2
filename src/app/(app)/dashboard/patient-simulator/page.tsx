"use client"

import { useEffect, useState } from "react"
import { CategoryOrLevel, GenerateAIPatientValidationErrors } from "../../../interfaces/Interfaces";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { GetCategoriesAndLevelsApi } from "@/src/redux/actions/pateint-simulator/GetCategoriesAndLevelsAction";
import { GeneratePateintSimulatorAPI } from "@/src/redux/actions/pateint-simulator/GenerateAction";
import { generateStateReset } from "@/src/redux/slices/patient-simulator/GenerateSlice";
import { PulseLoader } from "react-spinners";
import { GetPatientsDataApi } from "@/src/redux/actions/pateint-simulator/GetPatientsAction";
import { useSearch } from "../../../context/SearchContext";
import Link from "next/link";
import PatientSimulatorSkeleton from "@/src/components/skeletons/PatientSimulatorSkeleton";

export default function Page() {
    const dispatch = useDispatch<AppDispatch>();
    const [page, setPage] = useState(1);
    const limit = 10;
    const { search } = useSearch()

    const [patients, setPatients] = useState<any[]>([]);
    const [hasMore, setHasMore] = useState(true);
    const [category, setCategory] = useState('');
    const [difficulty_level, setDifficulty_level] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [difficulty_levelFilter, setDifficulty_levelFilter] = useState('');
    const [objectives, setObjectives] = useState('');
    const [dataLoading, setDataLoading] = useState(false);
    const [categroies, setCategories] = useState<CategoryOrLevel[]>([]);
    const [levels, setLevels] = useState<CategoryOrLevel[]>([]);
    const [validationErrors, setValidationErrors] = useState<GenerateAIPatientValidationErrors>({});
    const { response, error, loading } = useSelector((state: RootState) => state.getCategoriesAndLevels);
    const { response: generateResponse, error: generateError, loading: generateLoading } = useSelector((state: RootState) => state.generatePatientSimulator);
    const { response: patientsDataResponse, error: patientsDataError, loading: patientsDataLoading } = useSelector((state: RootState) => state.getPatients);

    const [query, setQuery] = useState({
        page: 1,
        limit: 10,
        q: "",
        category: "",
        level: "",
    });

    const validateForm = () => {
        const newErrors: GenerateAIPatientValidationErrors = {};

        if (!category) {
            newErrors.category = 'Please select one category';
        }
        if (!difficulty_level) {
            newErrors.difficulty_level = 'Please select one difficulty level';
        }
        if (!objectives) {
            newErrors.objectives = 'Learning Objectives is required';
        }

        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };

    const handleModalClose = () => {
        // clear errors
        setValidationErrors({});

        // clear form fields
        setCategory("");
        setDifficulty_level("");
        setObjectives("");
    };

    useEffect(() => {
        const modalEl = document.getElementById("generateAIPatient");

        if (!modalEl) return;

        modalEl.addEventListener("hidden.bs.modal", handleModalClose);

        return () => {
            modalEl.removeEventListener("hidden.bs.modal", handleModalClose);
        };
    }, []);

    const handleSubmit = async () => {
        try {
            if (!validateForm()) return;

            await dispatch(GeneratePateintSimulatorAPI({ category, level: difficulty_level, objective: objectives }))
        } catch (error: any) {
            toast.error(error?.detail)
        }
    }

    useEffect(() => {
        try {
            dispatch(GetCategoriesAndLevelsApi())
        } catch (error: any) {
            toast.error(error?.detail)
        }
    }, [])

    useEffect(() => {
        if (!hasMore && query.page !== 1) return;

        const fetchPatients = async () => {
            setDataLoading(true);
            try {
                await dispatch(GetPatientsDataApi(query));
            } finally {
                setDataLoading(false);
            }
        };
        console.log("API CALLED")
        fetchPatients();
    }, [query]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setPatients([]);
            setHasMore(true);
            setQuery(prev => ({
                ...prev,
                page: 1,
                q: search,
            }));
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        setPatients([]);
        setHasMore(true);
        setQuery(prev => ({
            ...prev,
            page: 1,
            category: categoryFilter,
            level: difficulty_levelFilter,
        }));
    }, [categoryFilter, difficulty_levelFilter]);

    useEffect(() => {
        if (response) {
            setCategories(response?.data?.category)
            setLevels(response?.data?.level)
        }
    }, [response])

    console.log(patientsDataResponse, "patientsDataResponse")

    // useEffect(() => {
    //     if (!patientsDataResponse?.results) return;

    //     // Append new patients without duplicates
    //     setPatients(prev => {
    //         const ids = new Set(prev.map(p => p.id));
    //         const fresh = patientsDataResponse.results.filter(p => !ids.has(p.id));
    //         return [...prev, ...fresh];
    //     });

    //     // Compute hasMore based on total pages
    //     const totalPages = Math.ceil(patientsDataResponse.count / query.limit);
    //     setHasMore(query.page < totalPages);
    // }, [patientsDataResponse, query.page]);

    useEffect(() => {
        if (!patientsDataResponse?.results) return;

        if (query.page === 1) {
            setPatients(patientsDataResponse.results);
        } else {
            setPatients(prev => [...prev, ...patientsDataResponse.results]);
        }

        const totalPages = Math.ceil(patientsDataResponse.count / query.limit);
        setHasMore(query.page < totalPages);

    }, [patientsDataResponse]);

    useEffect(() => {
        const handleScroll = () => {
            if (dataLoading || !hasMore) return;

            const bottomReached =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 100;

            if (bottomReached) {
                // Only increment if next page exists
                if (patientsDataResponse?.next) {
                    setQuery(prev => ({
                        ...prev,
                        page: prev.page + 1,
                    }));
                } else {
                    setHasMore(false);
                }
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [hasMore, dataLoading, patientsDataResponse?.next]);

    useEffect(() => {
        if (generateResponse?.data) {
            toast.success(generateResponse?.detail);

            dispatch(generateStateReset());
            setDataLoading(true);
            setPatients([]); // clear old patients
            setPage(1);      // reset page
            setHasMore(true); // reset hasMore
            setValidationErrors({});
            setCategory("");
            setDifficulty_level("");
            setObjectives("");
            // Reset query to first page
            setQuery(prev => ({
                ...prev,
                page: 1,
                q: '',       // or keep prev.q if you want search preserved
                category: '',
                level: '',
            }));
            const modalEl = document.getElementById("generateAIPatient");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [generateResponse])

    useEffect(() => {
        if (generateError) {
            toast.error(generateError?.data || 'Something went wrong. Please try again.');

            dispatch(generateStateReset());
            setDataLoading(true);
            setPatients([]); // clear old patients
            setPage(1);      // reset page
            setHasMore(true); // reset hasMore
            setValidationErrors({});
            setCategory("");
            setDifficulty_level("");
            setObjectives("");
            // Reset query to first page
            setQuery(prev => ({
                ...prev,
                page: 1,
                q: '',       // or keep prev.q if you want search preserved
                category: '',
                level: '',
            }));;
            const modalEl = document.getElementById("generateAIPatient");
            if (!modalEl) return;

            const bootstrap = (window as any).bootstrap;

            const modalInstance =
                bootstrap.Modal.getInstance(modalEl) ||
                new bootstrap.Modal(modalEl);

            modalInstance.hide();
        }
    }, [generateError])

    console.log(patients, "oaytel;km")

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            <div className="hstack gap-2">
                                <div className="w-100">
                                    <h1>Patient Simulator</h1>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <div className="input_field">
                                    <select className="form-select" value={categoryFilter} onChange={(e) => {
                                        const value = e.target.value;

                                        setCategoryFilter(value);
                                        setPatients([]);
                                        setHasMore(true);

                                        setQuery(prev => ({
                                            ...prev,
                                            page: 1,
                                            category: value,
                                        }));
                                    }}>
                                        {loading ? (
                                            <option disabled>Loading...</option>
                                        ) : error ? (
                                            <option disabled>Something wnet wrong</option>
                                        ) : categroies?.length === 0 ? (
                                            <option value="">Select Category</option>
                                        ) : (
                                            <>
                                                <option value="">Select Category</option>
                                                {categroies?.map((c) => (
                                                    <option key={c.id} value={c.name}>
                                                        {c.name || ''}
                                                    </option>
                                                ))}
                                            </>
                                        )}
                                    </select>
                                </div>
                                <div className="input_field">
                                    <select className="form-select" value={difficulty_levelFilter} onChange={(e) => {
                                        const value = e.target.value;

                                        setDifficulty_levelFilter(value);
                                        setPatients([]);
                                        setHasMore(true);

                                        setQuery(prev => ({
                                            ...prev,
                                            page: 1,
                                            level: value,
                                        }));
                                    }}>
                                        {loading ? (
                                            <option disabled>Loading...</option>
                                        ) : error ? (
                                            <option disabled>Something wnet wrong</option>
                                        ) : levels?.length === 0 ? (
                                            <option value="">Select Difficulty Level</option>
                                        ) : (
                                            <>
                                                <option value="">Select Difficulty Level</option>
                                                {levels?.map((l) => (
                                                    <option key={l.id} value={l.name}>
                                                        {l.name || ''}
                                                    </option>
                                                ))}
                                            </>
                                        )}
                                    </select>
                                </div>
                                <button className="for_btn_icon primary-btn" data-bs-toggle="modal" data-bs-target="#generateAIPatient"><i className="hgi hgi-stroke hgi-plus-sign" /> Generate AI Patient</button>
                            </div>
                        </div>
                        <div className="common_card_wrapper">

                            <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-3 g-sm-3 g-md-4">
                                {
                                    patientsDataLoading && patients.length === 0
                                        ? (
                                            // Show loading spinner while data is being fetched
                                            // <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                            //     <PulseLoader size={25} color="#ff7427" />
                                            // </div >
                                            <>
                                                <PatientSimulatorSkeleton />
                                                <PatientSimulatorSkeleton />
                                                <PatientSimulatorSkeleton />
                                            </>
                                        ) : patientsDataError ? (
                                            // Display error message if there is an issue fetching data
                                            <div className="col-12 col-sm-12 col-md-12 col-xl-12 d-flex align-items-center justify-content-center">
                                                <p className='text-danger'>Something went wrong</p>
                                            </div>
                                        ) : patients?.length > 0 ?


                                            patients.length > 0 && patients?.map((p, index) => {
                                                return (
                                                    <div className="col" key={p.id}>
                                                        <Link href={`/dashboard/patient-simulator/${p.id}`} className="gen_patient_card common-outer-card d-block p-3 m-0">
                                                            <div className="gen_patient_header hstack align-items-start gap-2 mb-12">
                                                                <div className="gen_patient_info">
                                                                    <h3 className="fs-5 fw-medium heading-clr mb-1">{p?.patient?.name}</h3>
                                                                    <p className="hstack align-items-center flex-wrap gap-2 text-clr fs-6 mb-0">{p?.patient?.age} years <span className="span_dot" /> {p?.patient?.gender}</p>
                                                                </div>
                                                                <div className="hstack justify-content-end align-items-start gap-3 ms-auto">
                                                                    <span className="custom_badge yellow_st">{p?.level}</span>
                                                                </div>
                                                            </div>
                                                            <p className="text-clr mb-0">{p?.case_info?.short_case_summary
                                                            }</p>
                                                            <div className="patient_health_measurement hstack flex-wrap row-gap-2 column-gap-sm-3 column-gap-md-4 mt-10">
                                                                {p?.vital_signs &&
                                                                    Object.entries(p.vital_signs).map(([key, value]) => (
                                                                        <p className="mb-0" key={key}>
                                                                            <span className="text-clr text-uppercase">{key}:</span>
                                                                            <span className="heading-clr">{String(value)}</span>
                                                                        </p>
                                                                    ))}
                                                            </div>
                                                            <div className="patient_health_symptom hstack flex-wrap mt-10">
                                                                {p?.symptoms?.map((symptom: string, index: number) => (
                                                                    <span
                                                                        key={index}
                                                                        className={`custom_badge ${index % 2 === 0 ? "light_orange" : "light_navy"
                                                                            }`}
                                                                    >
                                                                        {symptom}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                            <div className="hstack justify-content-between flex-wrap gap-2 mt-3">
                                                                <span className="patient_cause">{p?.category}</span>
                                                                <span className="text-clr mb-0">{p?.created_at.split(',').slice(0, 2).join(',')}</span>
                                                            </div>
                                                        </Link>
                                                    </div>
                                                )
                                            })
                                            :
                                            <p className="text-clr">No data available</p>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Generate AI Patient Modal */}
            <div className="modal fade" id="generateAIPatient" tabIndex={-1} aria-labelledby="generateAIPatientLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content secondary-bg p-4">
                        <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close" onClick={() => {
                            handleModalClose();
                            const modalEl = document.getElementById("generateAIPatient");
                            if (!modalEl) return;

                            const bootstrap = (window as any).bootstrap;

                            const modalInstance =
                                bootstrap.Modal.getInstance(modalEl) ||
                                new bootstrap.Modal(modalEl);

                            modalInstance.hide();
                        }}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                        <div className="modal-header p-0 border-0">
                            <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="generateAIPatientLabel">Generate AI Patient</h2>
                        </div>
                        <div className="modal-body px-0">
                            <div className="modal_content_wrapper">
                                <div className="form_field">
                                    <label htmlFor="genPatient">Select category</label>
                                    <div className="input_field">
                                        <select id="genPatient" className="form-select" value={category} onChange={(e) => {
                                            setCategory(e.target.value);
                                            if (validationErrors.category) {
                                                setValidationErrors(prev => ({ ...prev, category: undefined }));
                                            }
                                        }}>
                                            {loading ? (
                                                <option disabled>Loading...</option>
                                            ) : error ? (
                                                <option disabled>Something wnet wrong</option>
                                            ) : categroies?.length === 0 ? (
                                                <option value="">Select Category</option>
                                            ) : (
                                                <>
                                                    <option value="">Select Category</option>
                                                    {categroies?.map((c) => (
                                                        <option key={c.id} value={c.id}>
                                                            {c.name || ''}
                                                        </option>
                                                    ))}
                                                </>
                                            )}
                                        </select>
                                    </div>
                                    <span className={`error ${validationErrors?.category ? 'd-block' : 'd-none'}`}>{validationErrors?.category}</span>
                                </div>
                                <div className="form_field">
                                    <label htmlFor="setDifficulty">Select difficulty level</label>
                                    <div className="input_field">
                                        <select id="setDifficulty" className="form-select" value={difficulty_level} onChange={(e) => {
                                            setDifficulty_level(e.target.value);
                                            if (validationErrors.difficulty_level) {
                                                setValidationErrors(prev => ({ ...prev, difficulty_level: undefined }));
                                            }
                                        }}>
                                            {loading ? (
                                                <option disabled>Loading...</option>
                                            ) : error ? (
                                                <option disabled>Something wnet wrong</option>
                                            ) : levels?.length === 0 ? (
                                                <option value="">Select Difficulty Level</option>
                                            ) : (
                                                <>
                                                    <option value="">Select Difficulty Level</option>
                                                    {levels?.map((l) => (
                                                        <option key={l.id} value={l.id}>
                                                            {l.name || ''}
                                                        </option>
                                                    ))}
                                                </>
                                            )}

                                        </select>
                                    </div>
                                    <span className={`error ${validationErrors?.difficulty_level ? 'd-block' : 'd-none'}`}>{validationErrors?.difficulty_level}</span>
                                </div>
                                <div className="form_field">
                                    <label htmlFor="name">Learning objectives</label>
                                    <div className="input_field">
                                        <textarea className="form-control" rows={4} placeholder="e.g.; monitor vital signs" value={objectives} onChange={(e) => {
                                            const value = e.target.value;
                                            if (value.length === 1 && value === ' ') return;
                                            setObjectives(value);
                                            if (validationErrors.objectives) {
                                                setValidationErrors(prev => ({ ...prev, objectives: undefined }));
                                            }
                                        }} />
                                    </div>
                                    <span className={`error ${validationErrors?.objectives ? 'd-block' : 'd-none'}`}>{validationErrors?.objectives}</span>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                            <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={() => {
                                handleModalClose();
                                const modalEl = document.getElementById("generateAIPatient");
                                if (!modalEl) return;

                                const bootstrap = (window as any).bootstrap;

                                const modalInstance =
                                    bootstrap.Modal.getInstance(modalEl) ||
                                    new bootstrap.Modal(modalEl);

                                modalInstance.hide();
                            }}>Cancel</button>
                            <button type="button" className="primary-btn m-0 px-md-4" onClick={handleSubmit}>{generateLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Generate patient'}</button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}