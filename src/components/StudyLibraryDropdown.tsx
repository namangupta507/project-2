"use client";

import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../redux/store";
import { PulseLoader } from "react-spinners";
import { GetAudioRecapDataApi } from "../redux/actions/audio-recap/GetAudioRecapAction";
import { GetFlashCardsDataApi } from "../redux/actions/flash-card/GetFlashCardsAction";
import { GetMaterialsDataApi } from "../redux/actions/notes/GetMaterialsAction";
import { useLibraryStore } from "../zustand/libraryStore";
import { GetMyLibraryApi } from "../redux/actions/my-library/GetLibraryAction";
import { GetTestAndQuizesApi } from "../redux/actions/test-and-quizes/GetTestAndQuizesAction";
import { GetCalendarDataApi } from "../redux/actions/calendar/GetCalendarDataAction";

export default function StudyLibraryDropdown({
    path,
    date,
    search
}: {
    path?: string;
    date?: string;
    search?: string
}) {
    const dropdownBtnRef = useRef<HTMLButtonElement | null>(null);
    const dispatch = useDispatch<AppDispatch>();

    /* ================= GLOBAL (Sidebar Source of Truth) ================= */
    const {
        selectedLibraryId: globalLibraryId,
        selectedLibraryTitle: globalLibraryTitle,
    } = useLibraryStore();

    /* ================= LOCAL (Dropdown Only) ================= */
    const [selectedLibraryId, setSelectedLibraryId] = useState<string | null>(
        globalLibraryId ?? null
    );
    const [selectedLibraryTitle, setSelectedLibraryTitle] = useState<string>(
        globalLibraryTitle ?? "All Study Library"
    );

    const { response, loading, error } = useSelector(
        (state: RootState) => state.myLibrary
    );

    console.log(response, "fxvfdfdv")

    /* ================= SYNC: Sidebar → Dropdown ================= */
    useEffect(() => {
        setSelectedLibraryId(globalLibraryId ?? null);
        setSelectedLibraryTitle(
            globalLibraryTitle ?? "All Study Library"
        );
    }, [globalLibraryId, globalLibraryTitle]);

    /* ================= HANDLE SELECT (LOCAL ONLY) ================= */
    const handleLibrarySelect = (id: string | null, title: string) => {
        setSelectedLibraryId(id);
        setSelectedLibraryTitle(title);

        if (dropdownBtnRef.current) {
            const dropdown =
                window.bootstrap.Dropdown.getInstance(dropdownBtnRef.current) ||
                new window.bootstrap.Dropdown(dropdownBtnRef.current);

            dropdown.hide();
        }
    };

    /* ================= FETCH DATA BASED ON LOCAL SELECTION ================= */
    useEffect(() => {
        if (path === "audio") {
            dispatch(GetAudioRecapDataApi(selectedLibraryId || ""));
        }

        if (path === "flash-cards") {
            dispatch(GetFlashCardsDataApi({ library: selectedLibraryId || "" }));
        }

        if (path === "notes") {
            dispatch(GetMaterialsDataApi({ library: selectedLibraryId || "" }));
        }
        if (path === "tests") {
            dispatch(GetTestAndQuizesApi({ library: selectedLibraryId || "" }));
        }

        if (path === "calendar") {
            const params: Record<string, any> = {};

            if (date) {
                params.date = date;
            }

            if (search) {
                params.q = search;
            }

            dispatch(
                GetCalendarDataApi({
                    libraryId: selectedLibraryId || "",
                    ...params
                })
            );
        }

    }, [selectedLibraryId, path, dispatch]);

    useEffect(() => {
        dispatch(GetMyLibraryApi())
    }, [])

    return (
        <div className="custom_dropdown">
            <div className="dropdown">
                <button
                    type="button"
                    ref={dropdownBtnRef}
                    className="white-outline-btn dropdown-toggle"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    data-bs-auto-close="outside"
                    data-bs-offset="0,10"
                >
                    {selectedLibraryTitle}
                </button>

                <form className="custom_drop_menu dropdown-menu dropdown-menu-end p-4">
                    {loading ? (
                        <div className="d-flex align-items-center justify-content-center">
                            <PulseLoader size={15} color="#fd7e14" />
                        </div>
                    ) : error ? (
                        <div className="d-flex align-items-center justify-content-center">
                            <p className="text-danger">Something went wrong</p>
                        </div>
                    ) : response?.study_library && response?.study_library?.length > 0 ? (
                        <div>
                            {/* ALL OPTION */}
                            <div className="select_check_list_item">
                                <input
                                    type="checkbox"
                                    className="d-none"
                                    id="selectCheck_all"
                                    checked={selectedLibraryId === null}
                                    onChange={() =>
                                        handleLibrarySelect(null, "All Study Library")
                                    }
                                />
                                <label
                                    htmlFor="selectCheck_all"
                                    className="select_check_label"
                                >
                                    <span className="select_check_title fw-medium heading-clr">
                                        All Study Library
                                    </span>
                                    <span className="select_check_box" />
                                </label>
                            </div>

                            {/* LIBRARIES */}
                            {response.study_library.map((library: any) => (
                                <div
                                    key={library.id}
                                    className="select_check_list_item"
                                >
                                    <input
                                        type="checkbox"
                                        className="d-none"
                                        id={`selectCheck_${library.id}`}
                                        checked={selectedLibraryId === library.id}
                                        onChange={() =>
                                            handleLibrarySelect(library.id, library.title)
                                        }
                                    />
                                    <label
                                        htmlFor={`selectCheck_${library.id}`}
                                        className="select_check_label"
                                    >
                                        <span className="select_check_title fw-medium heading-clr">
                                            {library.title}
                                        </span>
                                        <span className="select_check_box" />
                                    </label>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="d-flex align-items-center justify-content-center">
                            <p>No Study Library Found</p>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}