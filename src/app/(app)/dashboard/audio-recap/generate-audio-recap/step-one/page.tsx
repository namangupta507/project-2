"use client"

import { useSearch } from "@/src/app/context/SearchContext";
import { GetMaterialsDataApi } from "@/src/redux/actions/notes/GetMaterialsAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useMaterialStore } from "@/src/zustand/store";
import Link from "next/link"
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PuffLoader } from "react-spinners";
import { toast } from "react-toastify";

export default function Page() {
    const dispatch = useDispatch<AppDispatch>();
    const { search } = useSearch()
    // Ref for scrollable div
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [viewStyle, setViewStyle] = useState(false);
    const { response, error, loading } = useSelector((state: RootState) => state.getMaterials)
    const [materials, setMaterials] = useState<any[]>([]); // store all fetched materials
    const [hasMore, setHasMore] = useState(true);
    const [query, setQuery] = useState({ page: 1, limit: 10 });
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const { materialId, setMaterialId, setFromPath, selectedMaterial, setSelectedMaterial } = useMaterialStore();

    const fileUrl = selectedMaterial?.file_url;
    const noteUrl = selectedMaterial?.note;
    const fileName = selectedMaterial?.file_name || "";

    const isPDF = fileName.endsWith(".pdf");
    const isPPT = fileName.endsWith(".ppt") || fileName.endsWith(".pptx");
    const isDoc = fileName.endsWith(".doc") || fileName.endsWith(".docx");
    // Append new materials when response updates
    // useEffect(() => {
    //     if (!response?.results?.materials) return;

    //     setMaterials(prev => {
    //         const ids = new Set(prev.map(m => m.id));
    //         const fresh = response.results.materials?.filter((m: any) => !ids.has(m.id));
    //         return [...prev, ...fresh];
    //     });

    //     // Determine if more pages exist
    //     const totalPages = Math.ceil(response.count / query.limit);
    //     setHasMore(query.page < totalPages);
    // }, [response, query.page]);
    useEffect(() => {
        setMaterials([]); // clear old results
        setQuery({ page: 1, limit: 10 }); // reset pagination
        setHasMore(true);
    }, [search]);

    useEffect(() => {
        if (!response?.results?.materials) return;

        const newMaterials = response.results.materials;

        setMaterials(prev => {
            if (query.page === 1) {
                return newMaterials; // ✅ fresh data on new search
            }

            const map = new Map(prev.map((item: any) => [item.id, item]));

            newMaterials.forEach((item: any) => {
                map.set(item.id, item);
            });

            return Array.from(map.values());
        });

        const totalPages = Math.ceil(response.count / query.limit);
        setHasMore(query.page < totalPages);

    }, [response, query.page, query.limit]);

    // Fetch materials when query changes
    useEffect(() => {
        if (!hasMore && query.page !== 1) return;

        const fetchMaterials = async () => {
            setIsFetchingMore(true);

            await dispatch(
                GetMaterialsDataApi({
                    page: query.page,
                    limit: query.limit,
                    search: search || ""
                })
            );

            setIsFetchingMore(false);
        };

        fetchMaterials();

    }, [query.page, search]);

    useEffect(() => {
        const hasPending = materials.some(m => m.status === "pending");

        if (!hasPending) return;

        const interval = setInterval(() => {
            dispatch(
                GetMaterialsDataApi({
                    page: query.page,
                    limit: query.limit,
                    search: search || ""
                })
            );
        }, 5000);

        return () => clearInterval(interval);

    }, [materials, query.page, query.limit, search, dispatch]);

    // Scroll inside the div
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const handleScroll = () => {
            if (loading || isFetchingMore || !hasMore) return;

            const { scrollTop, scrollHeight, clientHeight } = container;

            if (scrollTop + clientHeight >= scrollHeight - 120) {
                setIsFetchingMore(true);

                setQuery(prev => ({
                    ...prev,
                    page: prev.page + 1
                }));
            }
        };

        container.addEventListener("scroll", handleScroll);

        return () => container.removeEventListener("scroll", handleScroll);

    }, [loading, isFetchingMore, hasMore]);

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
                                        <li className="breadcrumb-item"><Link href="/dashboard/audio-recap">Audio Recap</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Generate Audio Recap</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Generate Audio Recap</h1>
                                    </div>
                                </div>
                            </div>
                            <div className="header_action_blk hstack gap-2">
                                <Link href="/dashboard/audio-recap/generate-audio-recap" className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-cancel-circle" /> Exit</Link>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="row row-cols-1 row-cols-md-2 g-2 g-sm-4">
                                <div className="col">
                                    <div className="common-outer-card position-relative p-0 vstack justify-content-between h-100">
                                        <div className="steps_box">
                                            <div className="mb-20">
                                                <p className="text-clr fw-medium mb-12">Step <span className="text-primary">2</span> of 3</p>
                                                <h2 className="fs-5 fw-semibold heading-clr mb-0">How would you like to create your Audio Recap?</h2>
                                            </div>
                                            <div className="hstack justify-content-end gap-3 mb-20">
                                                <div className="layout_btn_blk hstack">
                                                    <button className={`layout_element_btn grid_btn ${viewStyle ? '' : 'active'}`} id="gridBtn" onClick={() => setViewStyle(prev => !prev)}><i className="hgi hgi-stroke hgi-grid-view" /></button>
                                                    <button className={`layout_element_btn list_btn ${viewStyle ? 'active' : ''}`} id="listBtn" onClick={() => setViewStyle(true)}><i className="hgi hgi-stroke hgi-left-to-right-list-bullet" /></button>
                                                </div>
                                            </div>
                                            <div className={`common_card_wrapper gar_mat_card_wrap layout_wrapper ${viewStyle ? 'list_layout' : ''}`} ref={scrollContainerRef}>
                                                <div className="row row-cols-1 row-cols-sm-2 row-cols-xxl-3 g-2 g-sm-4">
                                                    <div className="col">
                                                        <Link href="/dashboard/notes/add-materials" className={`common-outer-card position-relative ${viewStyle ? 'list_card' : 'grid_card'}`} onClick={() => localStorage.setItem('addFrom', 'audio-recap')}>
                                                            <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                    <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#FF7427" />
                                                                </svg>
                                                            </span>
                                                            <div>
                                                                <h3 className="fs-6 fw-medium heading-clr mb-0 text-break" style={{ maxWidth: 200 }}>Upload New Material</h3>
                                                            </div>
                                                        </Link>
                                                    </div>
                                                </div>
                                                <div className="row row-cols-1 row-cols-sm-2 row-cols-xxl-3 g-2 g-sm-4 pt-3">
                                                    {
                                                        materials?.length > 0 ?
                                                            materials?.map((r) => {
                                                                const isSelected = materialId === r?.id
                                                                const isPending = r?.status === "pending"
                                                                return (
                                                                    <div className="col" key={r?.id} onClick={() => {
                                                                        if (!isPending) {
                                                                            setMaterialId(r?.id);
                                                                            setSelectedMaterial(r);
                                                                        }
                                                                    }}>
                                                                        <input type="radio" className="d-none" id={r?.id} name="material" checked={isSelected} readOnly disabled={isPending} />
                                                                        <label htmlFor={r?.id} className={`checkbox_card common-outer-card position-relative p-0 overflow-hidden w-100 ${viewStyle ? 'list_card' : 'grid_card'}  ${isPending ? "pending-card" : ""}`} style={{ cursor: isPending ? "not-allowed" : "pointer" }}>
                                                                            {/* Overlay when pending */}
                                                                            {isPending && (
                                                                                <div className="upload-overlay">
                                                                                    <div className="d-flex flex-column align-items-center gap-2">
                                                                                        <PuffLoader size={15} color="#000000" />
                                                                                        <span>Uploading...</span>
                                                                                    </div>
                                                                                </div>
                                                                            )}
                                                                            {/* ✅ PDF preview */}
                                                                            {r?.file_name?.toLowerCase().endsWith(".pdf") && (
                                                                                <div style={{ width: "100%", height: 120, overflow: "hidden" }}>
                                                                                    <iframe
                                                                                        src={`https://docs.google.com/gview?url=${r?.file_url}&embedded=true`}
                                                                                        width="100%"
                                                                                        height="120"
                                                                                        style={{ border: "none", pointerEvents: "none" }}
                                                                                    />
                                                                                </div>
                                                                            )}

                                                                            {/* ✅ PPT / DOC → show converted PDF (note) */}
                                                                            {(r?.file_name?.toLowerCase().endsWith(".ppt") ||
                                                                                r?.file_name?.toLowerCase().endsWith(".pptx") ||
                                                                                r?.file_name?.toLowerCase().endsWith(".doc") ||
                                                                                r?.file_name?.toLowerCase().endsWith(".docx")) && r?.note && (
                                                                                    <div style={{ width: "100%", height: 120, overflow: "hidden" }}>
                                                                                        <iframe
                                                                                            src={`https://docs.google.com/gview?url=${r?.file_url}&embedded=true`}
                                                                                            width="100%"
                                                                                            height="120"
                                                                                            style={{ border: "none", pointerEvents: "none" }}
                                                                                        />
                                                                                    </div>
                                                                                )}

                                                                            {/* ✅ Fallback (if no preview available) */}
                                                                            {!r?.file_url && (
                                                                                <span className="common_icon_box primary-lgt-bg rounded-50">
                                                                                    <i className="hgi hgi-stroke hgi-file-01 fs-3 text-muted" />
                                                                                </span>
                                                                            )}
                                                                            <div className="p-3">
                                                                                <h3 className="fs-14 fw-medium heading-clr mb-0 text-break" style={{ maxWidth: 200 }}>{r?.note_name}</h3>
                                                                            </div>
                                                                        </label>
                                                                    </div>
                                                                )
                                                            })
                                                            :

                                                            <div className="col-12 col-sm-12 col-md-12 col-xl-12 col-xxl-12 d-flex justify-content-center">No Materials Avaialable</div>
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                        <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                            <Link href="/dashboard/audio-recap/generate-audio-recap" className="bg_primary_outline_btn fw-medium px-md-4" onClick={() => { setMaterialId(''), setFromPath('') }}>Back</Link>
                                            <Link href="/dashboard/audio-recap/generate-audio-recap/step-two" className="primary-btn fw-medium px-md-4">Next</Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="col">
                                    <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                        {
                                            !materialId ? <div className="common-outer-card position-relative w-100 h-100">
                                                <div className="gir_ka_van">
                                                    <div className="sheron_ka_illaka position-relative">
                                                        <div className="sher_ki_gufa gufa_1">
                                                            <img src="/assets/images/tiger-01.png" alt="tiger" />
                                                        </div>
                                                        <div className="sher_ki_gufa gufa_2">
                                                            <img src="/assets/images/tiger-02.png" alt="tiger" />
                                                        </div>
                                                        <div className="sher_ki_gufa gufa_3">
                                                            <img src="/assets/images/tiger-03.png" alt="tiger" />
                                                        </div>
                                                    </div>
                                                    <h3 className="fs-5 fw-semibold text-clr mb-0 w-100 text-center">Select study material to create your own Audio Recap</h3>
                                                </div>
                                            </div> :
                                                <div className="split_screen_preview_wrapper">

                                                    {/* ✅ PDF */}
                                                    {isPDF && (
                                                        <iframe
                                                            src={fileUrl}
                                                            width="100%"
                                                            height="500"
                                                            style={{ border: "none" }}
                                                        />
                                                    )}

                                                    {/* ✅ PPT / DOC → use converted PDF (note) */}
                                                    {(isPPT || isDoc) && noteUrl && (
                                                        <iframe
                                                            src={noteUrl}
                                                            width="100%"
                                                            height="500"
                                                            style={{ border: "none" }}
                                                        />
                                                    )}

                                                    {/* ✅ Fallback (if note not available) */}
                                                    {(isPPT || isDoc) && !noteUrl && (
                                                        <iframe
                                                            src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`}
                                                            width="100%"
                                                            height="500"
                                                        />
                                                    )}

                                                </div>
                                        }

                                    </div>
                                </div>
                                {/* <div className="col">
                                    <div className="common-outer-card position-relative w-100 h-100">
                                        <div className="gir_ka_van">
                                            <div className="sheron_ka_illaka position-relative">
                                                <div className="sher_ki_gufa gufa_1">
                                                    <img src="/assets/images/tiger-01.png" alt="tiger" />
                                                </div>
                                                <div className="sher_ki_gufa gufa_2">
                                                    <img src="/assets/images/tiger-02.png" alt="tiger" />
                                                </div>
                                                <div className="sher_ki_gufa gufa_3">
                                                    <img src="/assets/images/tiger-03.png" alt="tiger" />
                                                </div>
                                            </div>
                                            <h3 className="fs-5 fw-semibold text-clr mb-0 w-100 text-center">Select study material to create your own Audio Recap</h3>
                                        </div>
                                    </div>
                                </div> */}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section >

    )
}