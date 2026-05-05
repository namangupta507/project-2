// app/dashboard/live-lecture/create/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import {
  setLectureTitle,
  startRecording,
  pauseRecording,
  resumeRecording,
  stopRecording,
  addAudioSegment,
  updateSegmentTranscript,
  setRecordingTime,
  setSelfWrittenNotes,
  setEnhancedNotes,
  resetCreateLecture,
  AudioSegment,
} from "@/src/redux/slices/live-lecture/create-lecture-slice";
import {
  setSelectedNoteType,
  setSkillLevel,
  enhanceNotesReset,
} from "@/src/redux/slices/live-lecture/enhance-notes-slice";
import { EnhanceNotesApi } from "@/src/redux/actions/live-lecture/enhance-notes-action";
import { SaveLectureApi } from "@/src/redux/actions/live-lecture/save-lecture-action";
import { PulseLoader } from "react-spinners";
import ContentEditor from "@/src/components/ContentEditor";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import AiChatBoat from "@/src/components/ai-assistant/AiChatBoat";
import { useLiveLectureChatWebSocket } from "@/src/hooks/websocket";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import fixWebmDuration from "fix-webm-duration";
import { saveLectureReset } from "@/src/redux/slices/live-lecture/save-lecture-slice";

export default function CreateLecturePage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const [activeTab, setActiveTab] = useState<"self-written" | "enhanced" | "transcript" | "audio">("self-written");
  const [showEnhanceModal, setShowEnhanceModal] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [titleError, setTitleError] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingSecondsRef = useRef<number>(0);
  const { selectedLibraryId } = useLibraryStore()

  // Get state from Redux
  const {
    lectureTitle,
    audioSegments,
    selfWrittenNotes,
    enhancedNotes,
    isRecording,
    isPaused,
    recordingTime,
  } = useSelector((state: RootState) => state.createLecture);

  const {
    loading: enhanceLoading,
    response: enhanceResponse,
    selectedNoteType,
    skillLevel,
    recordedLectureEmbeddingId,
  } = useSelector((state: RootState) => state.enhanceNotes);

  const { loading: saveLoading, response: saveResponse, error: saveError } = useSelector(
    (state: RootState) => state.saveLecture
  );

  /* ---------------- TIMER ---------------- */
  const startTimer = () => {
    recordingSecondsRef.current = 0;

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      recordingSecondsRef.current += 1;
      dispatch(setRecordingTime(recordingSecondsRef.current));
    }, 1000);
  };


  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };


  /* ---------------- RECORDING ---------------- */
  const startRecordingHandler = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // const recorder = new MediaRecorder(stream, {
      //   mimeType: "audio/webm",
      // });
      // const recorder = new MediaRecorder(stream, {
      //   mimeType: "audio/webm;codecs=opus",
      // });

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/mp4";

      const recorder = new MediaRecorder(stream, { mimeType });

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        // const durationSnapshot = recordingTime;
        const durationSnapshot = recordingSecondsRef.current;



        try {
          setIsTranscribing(true);

          const rawBlob = new Blob(audioChunksRef.current, {
            type: "audio/webm"
          });

          // Fix Firefox duration metadata
          const fixedBlob = await fixWebmDuration(rawBlob, durationSnapshot * 1000);

          const url = URL.createObjectURL(fixedBlob);

          const formData = new FormData();
          formData.append("file", fixedBlob, "recording.webm");
          const res = await fetch("/api/transcribe", {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            throw new Error("Transcription failed");
          }

          const data = await res.json();

          const segment: AudioSegment = {
            id: Date.now().toString(),
            blob: fixedBlob,
            url,
            duration: durationSnapshot,
            transcript: data.text || "",
          };

          dispatch(addAudioSegment(segment));
          toast.success("Transcript generated");
        } catch (error) {
          toast.error("Failed to generate transcript");
          console.error(error);
        } finally {
          setIsTranscribing(false);
          dispatch(setRecordingTime(0));
          recordingSecondsRef.current = 0;
          audioChunksRef.current = [];
        }
      };

      recorder.start();
      dispatch(startRecording());
      startTimer();

      toast.success("Recording started");
    } catch (err) {
      toast.error("Microphone permission denied");
    }
  };

  const pauseRecordingHandler = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.pause();
      dispatch(pauseRecording());
      stopTimer();
    }
  };

  const resumeRecordingHandler = () => {
    if (mediaRecorderRef.current?.state === "paused") {
      mediaRecorderRef.current.resume();
      dispatch(resumeRecording());
      startTimers();
    }
  };
  // Update startTimer to continue from current value, not reset
  const startTimers = () => {
    // Don't reset recordingSecondsRef here
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      recordingSecondsRef.current += 1;
      dispatch(setRecordingTime(recordingSecondsRef.current));
    }, 1000);
  };

  const stopRecordingHandler = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    stopTimer();
    dispatch(stopRecording());
  };

  const continueRecordingHandler = () => {
    stopRecordingHandler();
    setTimeout(() => {
      startRecordingHandler();
    }, 300);
  };

  // const formatTime = (seconds: number): string => {
  //   const mins = Math.floor(seconds / 60);
  //   const secs = seconds % 60;
  //   return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  // };
  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return "00:00";

    const totalSeconds = Math.floor(seconds); // remove decimals
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins
        .toString()
        .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }

    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };



  /* ---------------- CLEANUP ---------------- */
  useEffect(() => {
    return () => {
      stopTimer();

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      audioSegments.forEach((segment) => {
        URL.revokeObjectURL(segment.url);
      });

      dispatch(resetCreateLecture());
      dispatch(enhanceNotesReset());
      dispatch(saveLectureReset());
    };
  }, [dispatch]);

  // Handle enhance notes response
  useEffect(() => {
    if (enhanceResponse) {
      const enhancedData = enhanceResponse.enhanced_notes;

      if (enhancedData) {
        console.log(enhancedData, "<<<<<<<<<<enhance 1")
        dispatch(setEnhancedNotes(enhancedData.text || ""));
        if (enhancedData.title && enhancedData.title.trim() !== "") {
          console.log(enhancedData.title, "<<<<<<<<<<enhance 2")
          dispatch(setLectureTitle(enhancedData.title));
        }
      }
      setShowEnhanceModal(false);
      setActiveTab("enhanced");
      toast.success(enhanceResponse.detail || "Notes enhanced successfully!");
    }
  }, [enhanceResponse, dispatch]);

  // Handle save response
  useEffect(() => {
    if (saveResponse) {
      toast.success("Lecture saved successfully!");
      router.push(`/dashboard/live-lecture`);
    }
  }, [saveResponse, router]);

  useEffect(() => {
    if (saveError) {
      toast.error(saveError.data || "Failed to save lecture");
    }
  }, [saveError]);

  // const handleEnhanceNotes = () => {
  //   // Combine all transcripts
  //   const allTranscripts = audioSegments
  //     .map(seg => seg.transcript)
  //     .filter(t => t.trim() !== '')
  //     .join('\n\n');

  //   if (!allTranscripts) {
  //     toast.error("No transcripts available to enhance. Please add transcripts first.");
  //     return;
  //   }

  //   dispatch(EnhanceNotesApi({
  //     transcript_text: allTranscripts,
  //     note_type: selectedNoteType,
  //     skill_level_text: skillLevel || "Intermediate level"
  //   }));
  // };


  const handleEnhanceNotes = () => {

    const transcripts = audioSegments
      .map(seg => seg.transcript)
      .filter(t => t && t.trim() !== "")
      .join("\n\n");

    const notes = selfWrittenNotes?.trim() || "";

    // Nothing available
    if (!transcripts && !notes) {
      toast.error("Please add transcript or self written notes to enhance.");
      return;
    }

    let combinedContent = "";

    if (transcripts && notes) {
      combinedContent = `
Transcript:
${transcripts}

Self Written Notes:
${notes}
`;
    } else if (transcripts) {
      combinedContent = transcripts;
    } else if (notes) {
      combinedContent = notes;
    }

    dispatch(
      EnhanceNotesApi({
        transcript_text: combinedContent,
        note_type: selectedNoteType,
        skill_level_text: skillLevel || "Intermediate level",
      })
    );
  };


  const saveLectureHandler = async () => {
    // if (!lectureTitle.trim()) {
    //   toast.error("Please enter a lecture title");
    //   return;
    // }

    // // const libraryId = localStorage.getItem("selectedStudyLibraryId");
    // if (!selectedLibraryId) {
    //   toast.error("Please select a study library");
    //   return;
    // }

    // if (audioSegments.length === 0) {
    //   toast.error("Please record at least one audio segment");
    //   return;
    // }
    if (!lectureTitle || lectureTitle.trim() === "") {
      setTitleError("Please enter a lecture title");
      toast.error("Please add the lecture title")
      return;
    }

    setTitleError("");

    if (!selectedLibraryId) {
      toast.error("Please select a study library");
      return;
    }

    // if (audioSegments.length === 0) {
    //   toast.error("Please record at least one audio segment");
    //   return;
    // }

    // Prepare data
    const audioFiles: File[] = [];
    const audioTranscripts: string[] = [];
    const durations: number[] = [];

    audioSegments.forEach((segment) => {
      const file = new File([segment.blob], `audio_${Date.now()}.webm`, {
        type: "audio/webm",
      });
      audioFiles.push(file);
      audioTranscripts.push(segment.transcript);

      // Convert seconds to format "0:10" or "0.10"
      // const mins = Math.floor(segment.duration / 60);
      // const secs = segment.duration % 60;
      // durations.push(`${mins}:${secs.toString().padStart(2, '0')}`);
      durations.push(Number(segment.duration));

    });

    dispatch(SaveLectureApi({
      title_name: lectureTitle,
      study_library: selectedLibraryId,
      note_type: selectedNoteType,
      skill_level_text: skillLevel || "Intermediate",
      summarized_notes: enhancedNotes,
      self_written_notes: selfWrittenNotes,
      audio_files: audioFiles,
      audio_transcripts: audioTranscripts,
      audio_durations: durations,
      recorded_lecture_embedding_id: recordedLectureEmbeddingId || undefined,
    }));
  };

  // AI Assistant WebSocket (disabled until embedding ID exists)
  const {
    messages,
    sendMessage,
    connect,
    disconnect,
    connected,
    sessionId
  } = useLiveLectureChatWebSocket(
    recordedLectureEmbeddingId || undefined
  );

  useEffect(() => {
    if (recordedLectureEmbeddingId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [recordedLectureEmbeddingId, connect, disconnect]);

  return (
    <section className="main-section spacer-t-10 spacer-b">
      <div className="container">
        <div className="row gy-4">
          <div className="col-xl-12">

            {/* Breadcrumb */}
            <div className="common_main_heading_wrapper">
              <div className="vstack">
                <nav className="breadcrumb_nav">
                  <ul className="breadcrumb mb-0">
                    <li className="breadcrumb-item">
                      <Link href="/dashboard/live-lecture">Live Lecture</Link>
                    </li>
                    <li className="breadcrumb-item text-capitalize">
                      Create Lecture
                    </li>
                  </ul>
                </nav>
                <div className="hstack gap-2">
                  <div className="w-100">
                    <h1>Create Lecture</h1>
                  </div>
                </div>
              </div>
            </div>

            <div className="collapsible_wrapper">
              {/* Main Content */}
              <div className="slider_collapsible_div">
                <div className="common-outer-card position-relative">

                  {/* Header with Title */}
                  <div className="common_heading_flex">
                    <div className="vstack justify-content-start">

                      {titleError && (
                        <p
                          style={{
                            color: "#dc3545",
                            fontSize: "14px",
                            marginBottom: "6px"
                          }}
                        >
                          {titleError}
                        </p>
                      )}

                      <input
                        type="text"
                        className="form-control fs-5 fw-semibold heading-clr"
                        placeholder="Enter lecture title"
                        value={lectureTitle}
                        onChange={(e) => {
                          dispatch(setLectureTitle(e.target.value));
                          if (titleError) setTitleError("");
                        }}
                        style={{
                          maxWidth: "400px",
                          background: "transparent",

                          // ✅ CONDITIONAL BORDER
                          border: !lectureTitle?.trim()
                            ? "2px solid #86b7fe"
                            : "2px solid transparent",

                          borderRadius: "6px"
                        }}
                      />

                    </div>
                    <div className="hstack flex-wrap gap-2">
                      <button
                        className="primary-btn"
                        onClick={saveLectureHandler}
                      // disabled={saveLoading || isTranscribing}
                      // disabled={
                      //             saveLoading ||
                      //             isTranscribing ||
                      //             !lectureTitle ||
                      //             lectureTitle.trim().length === 0
                      //           }
                      >
                        {saveLoading ? <PulseLoader color="#ffffff" size={15} /> : (
                          <>
                            <i className="hgi hgi-stroke hgi-save-01" /> Save Lecture
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="pill_tab_wrapper mt-4">
                    <ul className="nav nav-pills gap-2 mb-3 flex-wrap" role="tablist">
                      <li className="nav-item">
                        <button
                          className={`nav-link bg_primary_outline_btn rounded-pill ${activeTab === 'self-written' ? 'active' : ''}`}
                          onClick={() => setActiveTab('self-written')}
                        >
                          <i className="hgi hgi-stroke hgi-edit-03 fs-5" /> Self Written Notes
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          className={`nav-link bg_primary_outline_btn rounded-pill ${activeTab === 'enhanced' ? 'active' : ''}`}
                          onClick={() => setActiveTab('enhanced')}
                        >
                          <i className="hgi hgi-stroke hgi-magic-wand-01 fs-5" /> Enhanced Notes
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          className={`nav-link bg_primary_outline_btn rounded-pill ${activeTab === 'transcript' ? 'active' : ''}`}
                          onClick={() => setActiveTab('transcript')}
                        >
                          <i className="hgi hgi-stroke hgi-clock-01 fs-5" /> Transcript
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          className={`nav-link bg_primary_outline_btn rounded-pill ${activeTab === 'audio' ? 'active' : ''}`}
                          onClick={() => setActiveTab('audio')}
                        >
                          <i className="hgi hgi-stroke hgi-headphones fs-5" /> Audio Files
                        </button>
                      </li>
                    </ul>

                    {/* Tab Content */}
                    <div className="tab-content">
                      {/* Self Written Notes Tab */}
                      {activeTab === 'self-written' && (
                        <div className="tab-pane fade show active">
                          <ContentEditor
                            value={selfWrittenNotes}
                            onChange={(value) => dispatch(setSelfWrittenNotes(value))}
                          />
                          <div className="tab_footer hstack flex-wrap gap-2 mt-5">
                            {!isRecording ? (
                              <button
                                className="for_btn_icon primary-btn"
                                onClick={startRecordingHandler}
                                disabled={isTranscribing}
                              >
                                <i className="hgi hgi-stroke hgi-mic-01" /> Start Recording
                              </button>
                            ) : (
                              <>
                                {!isPaused ? (
                                  <button
                                    className="for_btn_icon bg_primary_outline_btn"
                                    onClick={pauseRecordingHandler}
                                  >
                                    <i className="hgi hgi-stroke hgi-pause" /> Pause
                                  </button>
                                ) : (
                                  <button
                                    className="for_btn_icon bg_primary_outline_btn"
                                    onClick={resumeRecordingHandler}
                                  >
                                    <i className="hgi hgi-stroke hgi-play" /> Resume
                                  </button>
                                )}
                                <button
                                  className="for_btn_icon primary-btn"
                                  onClick={continueRecordingHandler}
                                >
                                  <i className="hgi hgi-stroke hgi-recording-01" /> Continue
                                </button>
                                <button
                                  className="for_btn_icon white-outline-btn"
                                  onClick={stopRecordingHandler}
                                >
                                  <i className="hgi hgi-stroke hgi-stop" /> Stop
                                </button>
                              </>
                            )}
                            <span className="ms-3 text-primary fw-medium">
                              {formatTime(recordingTime)}
                            </span>
                            {isTranscribing && (
                              <span className="ms-3 text-warning fw-medium">
                                <PulseLoader size={8} color="#f59e0b" /> Transcribing...
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Enhanced Notes Tab */}
                      {/* {activeTab === 'enhanced' && (
                        <div className="tab-pane fade show active">
                          <ContentEditor 
                            value={enhancedNotes}
                            onChange={(value) => dispatch(setEnhancedNotes(value))}
                          />
                          <div className="tab_footer hstack flex-wrap gap-2 mt-5">
                            <button 
                              className="for_btn_icon primary-btn"
                              onClick={() => setShowEnhanceModal(true)}
                              disabled={audioSegments.length === 0}
                            >
                              <i className="hgi hgi-stroke hgi-magic-wand-01" /> Enhance Notes
                            </button>
                            <button 
                              className="for_btn_icon white-outline-btn"
                              onClick={saveLectureHandler}
                            >
                              <i className="hgi hgi-stroke hgi-save-01" /> Save
                            </button>
                          </div>
                        </div>
                      )} */}

                      {activeTab === 'enhanced' && (
                        <div className="tab-pane fade show active">
                          {enhancedNotes ? (
                            <div className="markdown-content p-3">
                              <ReactMarkdown>
                                {enhancedNotes}
                              </ReactMarkdown>
                            </div>
                          ) : (
                            <p className="text-clr">No enhanced notes available. Click Enhance Notes to generate.</p>
                          )}
                          <div className="tab_footer hstack flex-wrap gap-2 mt-5">
                            <button
                              className="for_btn_icon primary-btn"
                              onClick={() => setShowEnhanceModal(true)}
                              // disabled={audioSegments.length === 0}
                              disabled={audioSegments.length === 0 && !selfWrittenNotes?.trim()}
                            >
                              <i className="hgi hgi-stroke hgi-magic-wand-01" /> Enhance Notes
                            </button>
                            <button
                              className="for_btn_icon white-outline-btn"
                              onClick={saveLectureHandler}
                            >
                              <i className="hgi hgi-stroke hgi-save-01" /> Save
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Transcript Tab - Using Whisper transcriptions */}
                      {activeTab === "transcript" && (
                        <div>
                          {audioSegments.length === 0 ? (
                            <p className="text-clr">No recordings yet. Start recording to generate transcript.</p>
                          ) : (
                            audioSegments.map((segment, index) => (
                              <div key={segment.id} className="mb-4 p-3 common-inner-card">
                                <h6 className="fw-semibold heading-clr mb-2">
                                  Segment {index + 1} ({formatTime(segment.duration)})
                                </h6>

                                {/* <audio
                                  src={segment.url}
                                  controls
                                  className="w-100 mb-3"
                                /> */}

                                <audio
                                  src={segment.url}
                                  controls
                                  preload="auto"
                                  className="w-100 mb-3"
                                // onLoadedMetadata={(e) => {
                                //   const audio = e.currentTarget;

                                //   if (!audio.duration || audio.duration === Infinity) {
                                //     audio.currentTime = 999999;

                                //     audio.onseeked = () => {
                                //       audio.currentTime = 0;
                                //     };
                                //   }
                                // }}
                                />
                                <div className="p-3 bg-light rounded transcript-text">
                                  {segment.transcript || "No transcript available for this segment."}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* Audio Tab */}
                      {activeTab === "audio" && (
                        <div>
                          {audioSegments.length === 0 ? (
                            <p className="text-clr">No audio files yet. Start recording to create audio files.</p>
                          ) : (
                            audioSegments.map((segment, index) => (
                              <div key={segment.id} className="mb-3 p-3 common-inner-card">
                                <h6 className="fw-semibold heading-clr mb-2">
                                  Segment {index + 1} ({formatTime(segment.duration)})
                                </h6>

                                <audio
                                  src={segment.url}
                                  controls
                                  className="w-100 mb-2"
                                />

                                <button
                                  className="mt-2 primary-outline-btn"
                                  onClick={() => {
                                    const a = document.createElement("a");
                                    a.href = segment.url;
                                    a.download = `segment-${index + 1}.webm`;
                                    a.click();
                                  }}
                                >
                                  Download Audio
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Chat Section */}
              {/* <div className="ai_wrapper mt-4">
                <h2 className="fs-5 heading-clr fw-semibold mb-0">Chat History</h2>
                <button className="close_ai_bot">
                  <i className="hgi hgi-stroke hgi-cancel-01 text-clr d-none" />
                </button>
                <div className="ai_top_blk">
                  <div className="ai_bot">
                    <img src="/assets/images/cute-tiger.gif" alt="AI" width={80} height={80} />
                  </div>
                  <h2 className="ai_welcome_quote heading-clr fw-semibold text-center mb-0">
                    Hello, I'm AI Assistant
                  </h2>
                  <div className="ai_welcome_action_blk mt-4">
                    <button className="common_lgt_primary_card material_card mw-100">
                      <span className="common_icon_box w-auto h-auto">
                        <i className="hgi hgi-stroke hgi-magic-wand-01 text-primary fs-4" />
                      </span>
                      <div>
                        <p className="fs-14 text-clr fw-medium mb-0">Create a new event for tomorrow</p>
                      </div>
                    </button>
                    <button className="common_lgt_primary_card material_card mw-100">
                      <span className="common_icon_box w-auto h-auto">
                        <i className="hgi hgi-stroke hgi-task-01 text-primary fs-4" />
                      </span>
                      <div>
                        <p className="fs-14 text-clr fw-medium mb-0">Show me my upcoming events</p>
                      </div>
                    </button>
                    <button className="common_lgt_primary_card material_card mw-100">
                      <span className="common_icon_box w-auto h-auto">
                        <i className="hgi hgi-stroke hgi-brain-03 text-primary fs-4" />
                      </span>
                      <div>
                        <p className="fs-14 text-clr fw-medium mb-0">Schedule a study session</p>
                      </div>
                    </button>
                  </div>
                  <div className="hstack justify-content-center gap-2 mt-3">
                    <button className="for_btn_icon primary-btn">View More</button>
                  </div>
                  <div className="hstack justify-content-center gap-2 mt-3">
                    <button className="for_btn_icon bg_primary_outline_btn">
                      <i className="hgi hgi-stroke hgi-magic-wand-01 text-primary fs-4" /> Personalities & Skillsets
                    </button>
                  </div>
                </div>
                <div className="ai_chat_action_blk">
                  <div className="ai_chat_fields border border-1">
                    <div className="attach_file_blk">
                      <input type="file" id="attachFileToAI" className="d-none" />
                      <label htmlFor="attachFileToAI">
                        <i className="hgi hgi-stroke hgi-attachment fs-4" />
                      </label>
                    </div>
                    <div className="ai_chat_input">
                      <input type="text" placeholder="Ask your AI tutor anything..." />
                    </div>
                    <button className="ai_chat_send_btn">
                      <svg width="28" height="22" viewBox="0 0 28 22" fill="none">
                        <path d="M6.61816 4.47192C5.40917 1.75275 8.27438 -0.983604 10.9375 0.346924L25.9121 7.82935C28.2512 8.99822 28.251 12.3341 25.9121 13.5032L10.9375 20.9866C8.27432 22.317 5.40888 19.5798 6.61816 16.8606L8.7998 11.9543C8.84183 11.8598 8.8788 11.7635 8.91113 11.6663H14.333C14.8853 11.6663 15.333 11.2185 15.333 10.6663C15.3328 10.1141 14.8852 9.66626 14.333 9.66626H8.91113C8.87879 9.56904 8.84183 9.47267 8.7998 9.37817L6.61816 4.47192ZM3.66602 12.3333C4.21829 12.3333 4.666 12.781 4.66602 13.3333C4.66602 13.8855 4.2183 14.3333 3.66602 14.3333H1C0.447715 14.3333 0 13.8855 0 13.3333C1.44517e-05 12.781 0.447724 12.3333 1 12.3333H3.66602ZM3.66602 7.00024C4.2183 7.00024 4.66602 7.44796 4.66602 8.00024C4.66585 8.55239 4.2182 9.00024 3.66602 9.00024H1C0.447816 9.00024 0.00016261 8.55239 0 8.00024C0 7.44796 0.447715 7.00024 1 7.00024H3.66602Z" fill="#FF7427"/>
                      </svg>
                    </button>
                  </div>
                  <p className="fs-12 text-clr mt-2">Using {audioSegments.length} material(s)</p>
                </div>
              </div> */}
              <AiChatBoat
                sessionId={sessionId}
                messages={messages}
                sendMessage={sendMessage}
              />

            </div>
          </div>
        </div>
      </div>

      {/* Enhance Notes Modal */}
      <div className={`modal fade ${showEnhanceModal ? 'show' : ''}`} style={{ display: showEnhanceModal ? 'block' : 'none' }} tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered modal-696">
          <div className="modal-content secondary-bg p-4">
            <button
              type="button"
              className="close_modal"
              onClick={() => setShowEnhanceModal(false)}
            >
              <i className="hgi hgi-stroke hgi-cancel-01" />
            </button>
            <div className="modal-header p-0 border-0">
              <div className="w-100">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr">
                  Enhance Notes
                </h2>
              </div>
            </div>
            <div className="modal-body px-0">
              <div className="modal_content_wrapper">
                <div className="mt-0">
                  <p className="heading-clr fw-medium mb-3">
                    Generate AI-powered notes based on your live lecture
                  </p>
                  <div className="hstack justify-content-between gap-2">
                    <h3 className="fs-6 heading-clr fw-semibold mb-0">
                      What type of notes would you like to generate?
                    </h3>
                  </div>
                  <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
                    {[
                      { id: 1, name: "Summarized Notes", value: "summarized", icon: "hgi-audio-wave-01" },
                      { id: 2, name: "In-Depth Notes", value: "in_depth", icon: "hgi-teaching" },
                      { id: 3, name: "Comprehensive Notes", value: "comprehensive", icon: "hgi-teaching" },
                    ].map((item) => (
                      <div key={item.id} className="study_act_card">
                        <input
                          type="radio"
                          className="d-none"
                          name="noteType"
                          id={`noteType_${item.id}`}
                          checked={selectedNoteType === item.value}
                          onChange={() => dispatch(setSelectedNoteType(item.value as any))}
                        />
                        <label htmlFor={`noteType_${item.id}`}>
                          <span className="sac_check_icon">
                            <i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" />
                          </span>
                          <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2 px-2">
                            <span className="common_icon_box primary-lgt-bg">
                              <i className={`hgi hgi-stroke ${item.icon} text-primary fs-4`} />
                            </span>
                            <h3 className="fs-6 fw-medium heading-clr mb-0">{item.name}</h3>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4">
                  <div className="vstack justify-content-between gap-2">
                    <h3 className="fs-6 heading-clr fw-semibold mb-0">Skill Level</h3>
                    <h3 className="fs-14 text-clr fw-medium mb-0">
                      How much of this subject do you already know?
                    </h3>
                  </div>
                  <div className="input_field mt-12">
                    <textarea
                      className="form-control"
                      rows={4}
                      placeholder="Tell us how well versed you already are in this subject, so we can tailor the notes to your needs"
                      value={skillLevel}
                      onChange={(e) => dispatch(setSkillLevel(e.target.value))}
                    />
                  </div>
                </div>
                <div className="hstack flex-wrap gap-2 mt-10">
                  <span className="text-clr fs-14 fw-medium">Examples:</span>
                  <span className="custom_badge yellow_st">Basic level</span>
                  <span className="custom_badge light_orange">Advanced Level</span>
                </div>
              </div>
            </div>
            <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
              <button
                type="button"
                className="bg_primary_outline_btn m-0 px-md-4"
                onClick={() => setShowEnhanceModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn m-0 px-md-4"
                onClick={handleEnhanceNotes}
                disabled={enhanceLoading}
              >
                {enhanceLoading ? <PulseLoader color="#ffffff" size={15} /> : (
                  <>
                    <i className="hgi hgi-stroke hgi-magic-wand-01 fs-5" /> Enhanced Notes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .transcript-text {
          white-space: pre-wrap;
          word-wrap: break-word;
          font-size: 0.95rem;
          line-height: 1.6;
        }
        
        .modal.show {
          display: block;
          background: rgba(0,0,0,0.5);
        }
      `}</style>
    </section>
  );
}