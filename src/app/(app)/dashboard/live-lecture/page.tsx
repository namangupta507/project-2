"use client";

import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { GetLiveLecturesApi } from "@/src/redux/actions/live-lecture/GetLiveLecturesAction";
import { PulseLoader } from "react-spinners";
import { useSearch } from "@/src/app/context/SearchContext";
import { format } from "date-fns";
import { toast } from "react-toastify";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLibraryStore } from "@/src/zustand/libraryStore";

interface GroupedLectures {
  [key: string]: any[];
}

export default function Page() {
  const dispatch = useDispatch<AppDispatch>();
  const { search } = useSearch();
  const router = useRouter();
  const [showAll, setShowAll] = useState(false);
  const [isAllSessions, setIsAllSessions] = useState(false);
  // Static for now
  // const [selectedLibraryId] = useState<string | null>(
  //   "ccaef87a-bcc3-4de2-9a8a-5db32d8c1642"
  // );
  const { selectedLibraryId } = useLibraryStore()

  const { response, loading, error } = useSelector(
    (state: RootState) => state.getLiveLectures
  );
  const totalLectures = response?.count || 0

  /* ===============================
     🔹 Fetch with Debounced Search
  =============================== */
  useEffect(() => {
    const timer = setTimeout(() => {
      const libraryIdToSend = isAllSessions
        ? ""
        : selectedLibraryId;

      dispatch(
        GetLiveLecturesApi(
          libraryIdToSend || "",
          search?.trim() || ""
        )
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [selectedLibraryId, search, dispatch, isAllSessions]);

  useEffect(() => {
    if (selectedLibraryId) {
      setIsAllSessions(false);
    }
  }, [selectedLibraryId]);

  /* ===============================
     🔹 Group + Sort Logic
  =============================== */
  const groupedLectures: GroupedLectures = useMemo(() => {
    if (!response?.results) return {};

    const groups: GroupedLectures = {};
    const now = new Date();

    // Sort newest first
    const sorted = [...response.results].sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    );

    sorted.forEach((lecture: any) => {
      const lectureDate = new Date(lecture.created_at);

      const diffInDays = Math.floor(
        (now.getTime() - lectureDate.getTime()) /
        (1000 * 60 * 60 * 24)
      );

      let label = "";

      if (diffInDays === 0) {
        label = "Today";
      } else if (diffInDays === 1) {
        label = "Yesterday";
      } else if (diffInDays <= 7) {
        label = "This Week";
      } else if (
        lectureDate.getMonth() === now.getMonth() &&
        lectureDate.getFullYear() === now.getFullYear()
      ) {
        label = "This Month";
      } else if (lectureDate.getFullYear() === now.getFullYear()) {
        label = "This Year";
      } else {
        label = "Older";
      }

      if (!groups[label]) {
        groups[label] = [];
      }

      groups[label].push(lecture);
    });

    return groups;
  }, [response]);

  const handleDownload = async (e: React.MouseEvent, lectureId: string, lecture: any) => {
    e.stopPropagation(); // Prevent navigation when clicking download

    try {
      // Check if lecture has audio files
      if (!lecture.audio_files || lecture.audio_files.length === 0) {
        toast.error("No audio files available for this lecture");
        return;
      }

      // Show loading toast
      toast.info(`Downloading ${lecture.audio_files.length} audio file(s)...`);

      // Download each audio file
      for (let i = 0; i < lecture.audio_files.length; i++) {
        const file = lecture.audio_files[i];

        // Fetch the audio file
        const response = await fetch(file.audio_file);
        const blob = await response.blob();

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `lecture-${lectureId}-segment-${i + 1}.webm`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Clean up the object URL
        window.URL.revokeObjectURL(url);
      }

      toast.success(`Downloaded ${lecture.audio_files.length} audio file(s) successfully!`);
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download audio files");
    }
  };

  const handleLectureClick = (lectureId: string) => {
    router.push(`/dashboard/live-lecture/${lectureId}`);
  };

  return (
    <section className="main-section spacer-t-10 spacer-b">
      <div className="container">
        <div className="row gy-4">
          <div className="col-xl-12">

            {/* 🔹 Heading (UNCHANGED UI) */}
            <div className="common_main_heading_wrapper">
              <div className="hstack gap-2">
                <h1>Previous Sessions</h1>
              </div>

              <div className="header_action_blk hstack gap-2">
                <button className="for_btn_icon white-btn" onClick={() => setIsAllSessions(true)}>
                  All Sessions
                </button>

                {totalLectures > 3 && (
                  <button
                    className="for_btn_icon bg_primary_outline_btn px-md-5"
                    onClick={() => setShowAll((prev) => !prev)}
                  >
                    {showAll ? "Show Less" : "View All"}
                  </button>
                )}

                {/* <button
                  className="for_btn_icon primary-btn"
                  data-bs-toggle="modal"
                  data-bs-target="#createLibrary"
                >
                  <i className="hgi hgi-stroke hgi-plus-sign" />
                  {" "}Create Live Lecture
                </button> */}

                <Link href="/dashboard/live-lecture/create" className="for_btn_icon primary-btn">
                  <i className="hgi hgi-stroke hgi-plus-sign" />
                  {" "}Create Live Lecture
                </Link>

                {/* <button className="for_btn_icon white-btn info_btn">
                  <i className="hgi hgi-stroke hgi-information-circle" />
                </button> */}
              </div>
            </div>

            {/* 🔹 Content Card (UNCHANGED UI STRUCTURE) */}
            <div className="common_card_wrapper">
              <div className="row g-2 g-sm-4">

                {loading ? (
                  <div
                    className="col-12 col-sm-12 col-md-12 col-lg-12 col-xl-12 d-flex justify-content-center align-items-center"
                    style={{ height: "40vh" }}

                  >
                    <PulseLoader size={25} color="#ff7427" />
                  </div>
                ) : error ? (
                  <div
                    className="col-12 col-sm-12 col-md-12 col-lg-12 col-xl-12 d-flex justify-content-center align-items-center"

                  >
                    <p className="text-danger">
                      Something went wrong
                    </p>
                  </div>
                ) : response?.results?.length === 0 ? (
                  <div
                    className="col-12 col-sm-12 col-md-12 col-lg-12 col-xl-12 d-flex"

                  >
                    <p>No live lectures found</p>
                  </div>
                ) : (
                  Object.entries(groupedLectures).map(
                    ([period, lectures]) =>
                      lectures.length > 0 && (
                        <div className="col-sm-9" key={period}>
                          <div className="common-outer-card">

                            <div className="sessions_wrapper">

                              <div className="common_heading_flex">
                                <div className="w-100">
                                  <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">
                                    {period}
                                  </h2>
                                </div>
                              </div>

                              <div className="material_card_wrapper mt-12">
                                {(showAll ? lectures : lectures.slice(0, 5)).map((lecture: any) => (
                                  <div
                                    key={lecture.id}
                                    className="common_lgt_primary_card material_card flex-row mw-100 p-3"
                                    onClick={() => handleLectureClick(lecture.id)}
                                    style={{ cursor: 'pointer' }}
                                  >
                                    <span className="sessions_media_box bg-white">
                                      <img
                                        src="/assets/images/library-img.png"
                                        alt="Sessions"
                                      />
                                    </span>

                                    <div>
                                      <h3 className="fs-6 fw-semibold heading-clr mb-1">
                                        {lecture.title_name}
                                      </h3>

                                      <p className="text-clr mb-0 fs-14">
                                        {format(
                                          new Date(lecture.created_at),
                                          "dd/MM/yyyy, h:mma"
                                        )}
                                      </p>
                                    </div>

                                    <div className="hstack justify-content-end gap-3 ms-auto">
                                      <button
                                        className="primary-btn px-md-4"
                                        onClick={(e) => handleDownload(e, lecture.id, lecture)}
                                      >
                                        <i className="hgi hgi-stroke hgi-download-01 fs-5" />
                                        {" "}Download ({lecture.audio_files_count || 0})
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>

                            </div>
                          </div>
                        </div>
                      )
                  )
                )}


              </div>
            </div>

          </div>
        </div>
      </div>
    </section >
  );
}