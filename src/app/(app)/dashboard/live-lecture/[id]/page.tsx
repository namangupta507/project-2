// app/dashboard/live-lecture/[id]/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { GetLectureDetailApi } from "@/src/redux/actions/live-lecture/GetLectureDetailAction";
import { UpdateLectureApi } from "@/src/redux/actions/live-lecture/update-lecture-action";
import { updateLectureReset } from "@/src/redux/slices/live-lecture/update-lecture-slice";
import { PulseLoader } from "react-spinners";
import ReactMarkdown from "react-markdown";
import { marked } from "marked";
import AiChatBoat from "@/src/components/ai-assistant/AiChatBoat";
import { useLiveLectureChatWebSocket } from "@/src/hooks/websocket";
import ContentEditor from "@/src/components/ContentEditor";
import { toast } from "react-toastify";
import {
  setSelectedNoteType,
  setSkillLevel,
} from "@/src/redux/slices/live-lecture/enhance-notes-slice";
import { EnhanceNotesApi } from "@/src/redux/actions/live-lecture/enhance-notes-action";

interface AudioFile {
  id: string;
  audio_file: string;
  audio_transcript: string;
  duration: number;
  created_at: string;
  updated_at: string;
}

interface LectureData {
  id: string;
  recorded_lecture_embedding_id: string;
  study_library: string;
  study_library_name: string;
  user: string;
  user_email: string;
  title_name: string;
  note_type: NoteType;
  note_type_display: string;
  skill_level_text: string;
  summarized_notes: string;
  self_written_notes: string;
  audio_files: AudioFile[];
  created_at: string;
  updated_at: string;
}

interface TranscriptLine {
  timestamp: number;
  text: string;
  originalTime: string;
}

interface AudioSegment {
  id: string;
  blob: Blob;
  url: string;
  duration: number;
  transcript: string;
}
type NoteType = "summarized" | "in_depth" | "comprehensive";

export default function LectureDetailsPage() {
  const params = useParams();
  const lectureId = params.id as string;
  const dispatch = useDispatch<AppDispatch>();

  const [activeTab, setActiveTab] = useState("self-written");
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("00:00");
  const [duration, setDuration] = useState<number>(0);
  const [formattedDuration, setFormattedDuration] = useState("00:00");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingFileId, setPlayingFileId] = useState<string | null>(null);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [parsedTranscripts, setParsedTranscripts] = useState<{ [key: string]: TranscriptLine[] }>({});
  const [activeTranscriptLine, setActiveTranscriptLine] = useState<number>(-1);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);

  // Edit mode states
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedSelfNotes, setEditedSelfNotes] = useState("");
  const [editedEnhancedNotes, setEditedEnhancedNotes] = useState("");
  const [editedSkillLevel, setEditedSkillLevel] = useState("");

  const [editedNoteType, setEditedNoteType] = useState<NoteType>("summarized");
  const [newAudioSegments, setNewAudioSegments] = useState<AudioSegment[]>([]);
  const [showEnhanceModal, setShowEnhanceModal] = useState(false);

  // Recording states for edit mode
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingSecondsRef = useRef<number>(0);

  // Use your custom WebSocket hook
  const [embeddingId, setEmbeddingId] = useState<string | undefined>();
  const { messages, sendMessage, connect, disconnect, sessionId } = useLiveLectureChatWebSocket(embeddingId);

  const { response, loading, error } = useSelector(
    (state: RootState) => state.getLectureDetail
  );

  const { loading: updateLoading, response: updateResponse, error: updateError } = useSelector(
    (state: RootState) => state.updateLecture
  );

  const {
    loading: enhanceLoading,
    response: enhanceResponse,
  } = useSelector((state: RootState) => state.enhanceNotes);

  const lectureData = response?.data as LectureData | undefined;

  // Set initial edit values when lecture data loads
  useEffect(() => {
    if (lectureData) {
      setEditedTitle(lectureData.title_name);
      setEditedSelfNotes(lectureData.self_written_notes || "");

      setEditedEnhancedNotes(
        marked.parse(lectureData.summarized_notes || "") as string
      );

      setEditedSkillLevel(lectureData.skill_level_text || "");
      setEditedNoteType(lectureData.note_type);
    }
  }, [lectureData]);

  // Set embedding ID and connect WebSocket when data loads
  useEffect(() => {
    if (lectureData?.recorded_lecture_embedding_id) {
      setEmbeddingId(lectureData.recorded_lecture_embedding_id);
    }
  }, [lectureData]);

  // Connect WebSocket when embeddingId is available
  useEffect(() => {
    if (embeddingId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [embeddingId, connect, disconnect]);

  // Handle update response
  useEffect(() => {
    if (updateResponse) {
      toast.success("Lecture updated successfully!");
      dispatch(updateLectureReset());
      setIsEditMode(false);
      setNewAudioSegments([]);
      dispatch(GetLectureDetailApi(lectureId));
    }
  }, [updateResponse, dispatch, lectureId]);

  useEffect(() => {
    if (updateError) {
      toast.error(updateError.data || "Failed to update lecture");
      dispatch(updateLectureReset());
    }
  }, [updateError, dispatch]);

  // Handle enhance notes response
  useEffect(() => {
    if (enhanceResponse) {
      const enhancedData = enhanceResponse.enhanced_notes;
      if (enhancedData) {
        setEditedEnhancedNotes(enhancedData.text || "");
        if (enhancedData.title && enhancedData.title.trim() !== "") {
          setEditedTitle(enhancedData.title);
        }
      }
      setShowEnhanceModal(false);
      toast.success(enhanceResponse.detail || "Notes enhanced successfully!");
    }
  }, [enhanceResponse]);

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const parseTranscript = (transcript: string, totalDuration: number): TranscriptLine[] => {
    if (!transcript || transcript.trim().length === 0) return [];

    const words = transcript.trim().split(/\s+/);
    const chunkSize = 10;
    const chunks: string[] = [];

    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize).join(" "));
    }

    const durationPerChunk = totalDuration / chunks.length;

    return chunks.map((chunk, index) => {
      const timestamp = Math.floor(durationPerChunk * index);
      return {
        timestamp,
        text: chunk,
        originalTime: formatTime(timestamp),
      };
    });
  };

  // Parse transcript when data loads
  useEffect(() => {
    if (lectureData?.audio_files) {
      const parsed: { [key: string]: TranscriptLine[] } = {};
      lectureData.audio_files.forEach((file: AudioFile) => {
        if (file.audio_transcript) {
          parsed[file.id] = parseTranscript(file.audio_transcript, file.duration);
        }
      });
      setParsedTranscripts(parsed);
    }
  }, [lectureData]);

  useEffect(() => {
    if (lectureId) {
      dispatch(GetLectureDetailApi(lectureId));
    }
  }, [lectureId, dispatch]);

  // Set initial duration from API when audio files load
  useEffect(() => {
    if (lectureData?.audio_files && lectureData.audio_files.length > 0) {
      const firstFile = lectureData.audio_files[0];
      setDuration(firstFile.duration);
      setFormattedDuration(formatTime(firstFile.duration));
    }
  }, [lectureData]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Update active transcript line based on current playback time
  useEffect(() => {
    if (playingFileId && parsedTranscripts[playingFileId] && audioRef.current) {
      const currentTimeSec = audioRef.current.currentTime;
      const lines = parsedTranscripts[playingFileId];

      let activeIndex = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].timestamp <= currentTimeSec) {
          activeIndex = i;
        } else {
          break;
        }
      }

      setActiveTranscriptLine(activeIndex);

      if (activeIndex !== -1 && transcriptContainerRef.current) {
        const activeElement = document.getElementById(`transcript-line-${playingFileId}-${activeIndex}`);
        if (activeElement) {
          activeElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    } else {
      setActiveTranscriptLine(-1);
    }
  }, [currentTime, playingFileId, parsedTranscripts]);

  // Audio player functions
  const togglePlayPause = (audioUrl: string, fileId: string, segmentIndex: number) => {
    // Check if it's a new audio segment or existing one
    const isNewSegment = newAudioSegments.some(s => s.id === fileId);

    if (isNewSegment) {
      const segment = newAudioSegments.find(s => s.id === fileId);
      if (segment) {
        setDuration(segment.duration);
        setFormattedDuration(formatTime(segment.duration));
      }
    } else {
      const fileData = lectureData?.audio_files.find(f => f.id === fileId);
      if (fileData) {
        setDuration(fileData.duration);
        setFormattedDuration(formatTime(fileData.duration));
      }
    }

    if (currentAudio === audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
        setIsPlaying(true);
      }
      return;
    }

    // Stop current audio if playing
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    // Create new audio element
    const audio = new Audio(audioUrl);
    audio.preload = "metadata";
    audioRef.current = audio;

    // Set up event listeners
    audio.addEventListener("timeupdate", updateProgress);

    audio.addEventListener("loadedmetadata", () => {
      const total = audio.duration;
      if (!isNaN(total) && total > 0 && total !== Infinity) {
        setDuration(total);
        setFormattedDuration(formatTime(total));
      } else if (isNewSegment) {
        // For blob URLs, use stored duration
        const segment = newAudioSegments.find(s => s.id === fileId);
        if (segment) {
          setDuration(segment.duration);
          setFormattedDuration(formatTime(segment.duration));
        }
      }
    });

    audio.addEventListener("ended", handleAudioEnded);
    audio.addEventListener("error", (e) => {
      console.error("Audio playback error:", e);
      toast.error("Failed to play audio");
    });

    // Start playback
    audio.play()
      .then(() => {
        setCurrentAudio(audioUrl);
        setPlayingFileId(fileId);
        setCurrentSegmentIndex(segmentIndex);
        setIsPlaying(true);
        setActiveTranscriptLine(-1);
        setCurrentTime("00:00");
        setAudioProgress(0);
      })
      .catch(e => {
        console.error("Playback failed:", e);
        toast.error("Failed to play audio");
      });
  };

  const handleAudioEnded = () => {
    const totalSegments = (lectureData?.audio_files?.length || 0) + newAudioSegments.length;
    if (currentSegmentIndex < totalSegments - 1) {
      const nextIndex = currentSegmentIndex + 1;
      let nextUrl: string | null = null;
      let nextId: string | null = null;

      if (nextIndex < (lectureData?.audio_files?.length || 0)) {
        const nextFile = lectureData?.audio_files[nextIndex];
        nextUrl = nextFile?.audio_file || null;
        nextId = nextFile?.id || null;
      } else {
        const newIndex = nextIndex - (lectureData?.audio_files?.length || 0);
        const nextSegment = newAudioSegments[newIndex];
        nextUrl = nextSegment?.url || null;
        nextId = nextSegment?.id || null;
      }

      if (nextUrl && nextId) {
        togglePlayPause(nextUrl, nextId, nextIndex);
      }
    } else {
      setIsPlaying(false);
      setPlayingFileId(null);
      setAudioProgress(0);
      setCurrentTime("00:00");
      setActiveTranscriptLine(-1);

      if (lectureData?.audio_files && lectureData?.audio_files?.length > 0) {
        setDuration(lectureData.audio_files[0].duration);
        setFormattedDuration(formatTime(lectureData.audio_files[0].duration));
      } else if (newAudioSegments.length > 0) {
        setDuration(newAudioSegments[0].duration);
        setFormattedDuration(formatTime(newAudioSegments[0].duration));
      } else {
        setDuration(0);
        setFormattedDuration("00:00");
      }
    }
  };

  // const updateProgress = () => {
  //   if (audioRef.current) {
  //     const progress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
  //     setAudioProgress(progress);
  //     setCurrentTime(formatTime(audioRef.current.currentTime));
  //   }
  // };

  const updateProgress = () => {
    if (!audioRef.current) return;

    const current = audioRef.current.currentTime;
    const total = audioRef.current.duration;

    // For blob URLs, total might be NaN or Infinity initially
    if (!total || isNaN(total) || total === Infinity) {
      // Use the stored duration from state
      if (duration > 0) {
        const progress = (current / duration) * 100;
        setAudioProgress(progress);
      }
      setCurrentTime(formatTime(current));
      return;
    }

    if (total > 0) {
      const progress = (current / total) * 100;
      setAudioProgress(progress);
      setCurrentTime(formatTime(current));
      setFormattedDuration(formatTime(total));
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>, fileId: string) => {
    if (!audioRef.current || playingFileId !== fileId) return;

    const seekValue = parseInt(e.target.value);
    const total = audioRef.current.duration;
    const isNewSegment = newAudioSegments.some(s => s.id === fileId);

    // For blob URLs, use stored duration if audio.duration is invalid
    if ((!total || isNaN(total) || total === Infinity) && isNewSegment) {
      const segment = newAudioSegments.find(s => s.id === fileId);
      if (segment && segment.duration > 0) {
        const newTime = (seekValue / 100) * segment.duration;
        audioRef.current.currentTime = newTime;
        setAudioProgress(seekValue);
        return;
      }
    }

    if (total && !isNaN(total) && total > 0) {
      const newTime = (seekValue / 100) * total;
      audioRef.current.currentTime = newTime;
      setAudioProgress(seekValue);
    }
  };

  const handleDownload = async (audioUrl: string, fileName: string) => {
    try {
      const response = await fetch(audioUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Failed to download audio file");
    }
  };

  const formatMarkdownContent = (content: string) => {
    return content.replace(/\\n/g, '\n');
  };

  const handleEditClick = () => {
    setIsEditMode(true);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    if (lectureData) {
      setEditedTitle(lectureData.title_name);
      setEditedSelfNotes(lectureData.self_written_notes || "");
      setEditedEnhancedNotes(lectureData.summarized_notes || "");
      setEditedSkillLevel(lectureData.skill_level_text || "");
      setEditedNoteType(lectureData.note_type || "summarized");
    }
    setNewAudioSegments([]);
  };

  const handleSaveChanges = async () => {
    if (!editedTitle.trim()) {
      toast.error("Please enter a lecture title");
      return;
    }

    const payload: any = {
      title_name: editedTitle,
      note_type: editedNoteType,
      skill_level_text: editedSkillLevel || "Intermediate",
      summarized_notes: editedEnhancedNotes,
      self_written_notes: editedSelfNotes,
      recorded_lecture_embedding_id: lectureData?.recorded_lecture_embedding_id,
    };

    // Prepare all audio files (existing + new)
    const audioFiles: File[] = [];
    const audioTranscripts: string[] = [];
    const audioDurations: number[] = [];

    // Add existing audio files - fetch them from URLs
    if (lectureData?.audio_files && lectureData.audio_files.length > 0) {
      for (const file of lectureData.audio_files) {
        try {
          const response = await fetch(file.audio_file);
          const blob = await response.blob();
          const audioFile = new File([blob], `existing_${file.id}.webm`, {
            type: "audio/webm",
          });
          audioFiles.push(audioFile);
          audioTranscripts.push(file.audio_transcript || "");
          audioDurations.push(Number(file.duration));
        } catch (error) {
          console.error("Failed to fetch existing audio file:", error);
          toast.error("Failed to process existing audio files");
          return;
        }
      }
    }

    // Add new audio segments
    newAudioSegments.forEach((segment) => {
      const file = new File([segment.blob], `new_${Date.now()}_${segment.id}.webm`, {
        type: "audio/webm",
      });
      audioFiles.push(file);
      audioTranscripts.push(segment.transcript);
      audioDurations.push(Number(segment.duration));
    });

    // Add to payload
    payload.audio_files = audioFiles;
    payload.audio_transcripts = audioTranscripts;
    payload.audio_durations = audioDurations;

    dispatch(UpdateLectureApi(lectureId, payload));
  };

  /* ---------------- RECORDING FUNCTIONS FOR EDIT MODE ---------------- */
  const startTimer = () => {
    recordingSecondsRef.current = 0;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      recordingSecondsRef.current += 1;
      setRecordingTime(recordingSecondsRef.current);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRecordingHandler = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // const recorder = new MediaRecorder(stream, {
      //   mimeType: "audio/webm",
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
        const durationSnapshot = recordingSecondsRef.current;

        try {
          setIsTranscribing(true);

          const blob = new Blob(audioChunksRef.current, {
            type: "audio/webm",
          });

          const url = URL.createObjectURL(blob);

          // Send for transcription
          const formData = new FormData();
          formData.append("file", blob, "recording.webm");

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
            blob,
            url,
            duration: durationSnapshot,
            transcript: data.text || "",
          };

          // Add to new audio segments
          setNewAudioSegments(prev => [...prev, segment]);

          // Parse and add transcript for this segment
          const parsedLines = parseTranscript(segment.transcript, segment.duration);
          setParsedTranscripts(prev => ({
            ...prev,
            [segment.id]: parsedLines
          }));

          toast.success("Transcript generated");
        } catch (error) {
          toast.error("Failed to generate transcript");
          console.error(error);
        } finally {
          setIsTranscribing(false);
          setRecordingTime(0);
          recordingSecondsRef.current = 0;
          audioChunksRef.current = [];
          setIsRecording(false);
        }
      };

      recorder.start();
      setIsRecording(true);
      setIsPaused(false);
      startTimer();

      toast.success("Recording started");
    } catch (err) {
      toast.error("Microphone permission denied");
    }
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
    setIsRecording(false);
  };

  const handleEnhanceNotes = () => {
    const allTranscripts = [
      ...(lectureData?.audio_files?.map(f => f.audio_transcript) || []),
      ...newAudioSegments.map(seg => seg.transcript)
    ]
      .filter(t => t && t.trim() !== '')
      .join('\n\n');

    if (!allTranscripts) {
      toast.error("No transcripts available to enhance");
      return;
    }

    dispatch(EnhanceNotesApi({
      transcript_text: allTranscripts,
      note_type: editedNoteType || "summarized",
      skill_level_text: editedSkillLevel || "Intermediate level"
    }));
  };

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
                      Lecture Details
                    </li>
                  </ul>
                </nav>
                <div className="hstack gap-2">
                  <div className="w-100">
                    <h1>Lecture Detail</h1>
                  </div>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="d-flex justify-content-center align-items-center" style={{ height: "40vh" }}>
                <PulseLoader size={25} color="#ff7427" />
              </div>
            ) : error ? (
              <div className="d-flex justify-content-center align-items-center" style={{ height: "40vh" }}>
                <p className="text-danger">Something went wrong</p>
              </div>
            ) : lectureData && (
              <div className="collapsible_wrapper">
                {/* Main Content */}
                <div className="slider_collapsible_div">
                  <div className="common-outer-card position-relative">

                    {/* Header with Title and Actions */}
                    <div className="common_heading_flex">
                      <div className="hstack justify-content-start">
                        {isEditMode ? (
                          <input
                            type="text"
                            className="form-control fs-5 fw-semibold heading-clr"
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                            style={{ maxWidth: "400px" }}
                          />
                        ) : (
                          <h2 className="fs-5 heading-clr fw-semibold mb-0">
                            {lectureData.title_name}
                          </h2>
                        )}
                        <div className="dropdown">
                          <button
                            className="dropdown-toggle border-0 m-0 px-2 py-0 bg-transparent"
                            type="button"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                          >
                            <i className="hgi hgi-stroke hgi-menu-01" />
                          </button>
                          <ul className="dropdown-menu dropdown-menu-end py-1" style={{ minWidth: "100px" }}>
                            <li>
                              <button
                                className="dropdown-item fs-12 fw-medium"
                                onClick={handleEditClick}
                              >
                                Edit
                              </button>
                            </li>
                          </ul>
                        </div>
                        {isEditMode && (
                          <div className="hstack gap-2 ms-3">
                            <button
                              className="primary-btn"
                              onClick={handleSaveChanges}
                              disabled={updateLoading || isTranscribing}
                            >
                              {updateLoading ? <PulseLoader size={15} color="#ffffff" /> : "Save Changes"}
                            </button>
                            <button
                              className="white-outline-btn"
                              onClick={handleCancelEdit}
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                      {/* <div className="hstack flex-wrap gap-2">
                        <button
                          className="for_btn_icon bg_primary_outline_btn"
                          data-bs-toggle="modal"
                          data-bs-target="#shareYTvideo"
                        >
                          <i className="hgi hgi-stroke hgi-upload-06" /> Share
                        </button>
                      </div> */}
                    </div>

                    {/* Skill Level Badge/Input */}
                    {isEditMode ? (
                      <div className="mb-3">
                        <input
                          type="text"
                          className="form-control"
                          value={editedSkillLevel}
                          onChange={(e) => setEditedSkillLevel(e.target.value)}
                          placeholder="Skill Level"
                          style={{ maxWidth: "300px" }}
                        />
                      </div>
                    ) : (
                      lectureData.skill_level_text && (
                        <div className="mb-3">
                          <span className="custom_badge light_orange">
                            {lectureData.skill_level_text}
                          </span>
                        </div>
                      )
                    )}

                    {/* Collaboration Tip */}
                    {/* <div className="common_lgt_primary_card hstack justify-content-between flex-row align-items-start position-relative mw-100 py-4">
                      <div>
                        <h3 className="hstack align-items-start fs-6 fw-semibold heading-clr mb-1 pe-5">
                          <span className="text-primary">Tip:</span>
                          <span className="ms-2">Collaborate with Your Study Group</span>
                        </h3>
                        <p className="fw-medium text-clr mb-0">
                          Share your study set and work together in real-time
                        </p>
                      </div>
                      <div>
                        <button className="primary-btn">Invite Classmates</button>
                      </div>
                    </div> */}

                    {/* Tabs */}
                    <div className="pill_tab_wrapper mt-4">
                      <ul className="nav nav-pills gap-2 mb-3 flex-nowrap overflow-auto" role="tablist">
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link bg_primary_outline_btn rounded-pill ${activeTab === 'self-written' ? 'active' : ''}`}
                            onClick={() => setActiveTab('self-written')}
                          >
                            <i className="hgi hgi-stroke hgi-edit-03 fs-5" /> Self Written Notes
                          </button>
                        </li>
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link bg_primary_outline_btn rounded-pill ${activeTab === 'enhanced' ? 'active' : ''}`}
                            onClick={() => setActiveTab('enhanced')}
                          >
                            <i className="hgi hgi-stroke hgi-magic-wand-01 fs-5" /> Enhanced Notes
                          </button>
                        </li>
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link bg_primary_outline_btn rounded-pill ${activeTab === 'transcript' ? 'active' : ''}`}
                            onClick={() => setActiveTab('transcript')}
                          >
                            <i className="hgi hgi-stroke hgi-clock-01 fs-5" /> Lecture Transcript
                          </button>
                        </li>
                        <li className="nav-item" role="presentation">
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
                        {activeTab === "self-written" && (
                          <div className={`tab-pane fade ${activeTab === "self-written" ? "show active" : ""}`}>

                            {isEditMode ? (
                              <>
                                <ContentEditor
                                  value={editedSelfNotes}
                                  onChange={setEditedSelfNotes}
                                />

                                {/* Recording Controls (same style as Create Lecture) */}
                                <div className="tab_footer hstack flex-wrap gap-2 mt-4">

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
                              </>
                            ) : (
                              <div className="markdown-content">
                                {lectureData.self_written_notes ? (
                                  <div
                                    className="markdown-content"
                                    dangerouslySetInnerHTML={{
                                      __html: lectureData.self_written_notes,
                                    }}
                                  />
                                ) : (
                                  <p className="text-clr">No self-written notes available</p>
                                )}
                              </div>
                            )}

                          </div>
                        )}

                        {/* Enhanced Notes Tab */}
                        {activeTab === 'enhanced' && (
                          <div className={`tab-pane fade ${activeTab === 'enhanced' ? 'show active' : ''}`}>
                            {isEditMode ? (
                              <>
                                <ContentEditor
                                  value={editedEnhancedNotes}
                                  onChange={setEditedEnhancedNotes}
                                />
                                <div className="mt-3 d-flex gap-3 align-items-center">
                                  <select
                                    className="form-select"
                                    value={editedNoteType}
                                    onChange={(e) => setEditedNoteType(e.target.value as NoteType)}
                                    style={{ maxWidth: "200px" }}
                                  >
                                    <option value="summarized">Summarized Notes</option>
                                    <option value="in_depth">In-Depth Notes</option>
                                    <option value="comprehensive">Comprehensive Notes</option>
                                  </select>
                                  <button
                                    className="primary-btn"
                                    onClick={handleEnhanceNotes}
                                    disabled={enhanceLoading}
                                  >
                                    {enhanceLoading ? <PulseLoader size={15} color="#ffffff" /> : "Enhance Notes"}
                                  </button>
                                </div>
                              </>
                            ) : (
                              <div className="markdown-content p-3">
                                {lectureData.summarized_notes?.includes("<") ? (
                                  <div
                                    dangerouslySetInnerHTML={{
                                      __html: lectureData.summarized_notes,
                                    }}
                                  />
                                ) : (
                                  <ReactMarkdown>
                                    {formatMarkdownContent(lectureData.summarized_notes || "")}
                                  </ReactMarkdown>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Lecture Transcript Tab */}



                        {activeTab === 'transcript' && (
                          <div className={`tab-pane fade ${activeTab === 'transcript' ? 'show active' : ''}`}>

                            <div className="row g-4">

                              {/* LEFT SIDE — Transcript */}
                              <div className="col-lg-7">

                                <div className="common-outer-card p-3">

                                  <h2 className="fs-6 fw-semibold heading-clr mb-3">
                                    Transcript
                                  </h2>

                                  <div className="transcript-container" ref={transcriptContainerRef}>

                                    {
                                      [
                                        ...(lectureData?.audio_files || []),
                                        ...newAudioSegments
                                      ].map((file: any) => (
                                        <div key={file.id}>

                                          {parsedTranscripts[file.id]?.map((line, lineIndex) => (

                                            <div
                                              id={`transcript-line-${file.id}-${lineIndex}`}
                                              key={`${file.id}-${lineIndex}`}
                                              className={`transcript-line hstack gap-3 p-2 ${playingFileId === file.id &&
                                                activeTranscriptLine === lineIndex
                                                ? "active-transcript"
                                                : ""
                                                }`}
                                              onClick={() => {
                                                if (audioRef.current && playingFileId === file.id) {
                                                  audioRef.current.currentTime = line.timestamp;
                                                }
                                              }}
                                            >

                                              <span
                                                className="timestamp text-primary fw-medium"
                                                style={{ minWidth: "50px" }}
                                              >
                                                {line.originalTime}
                                              </span>

                                              <span className="transcript-text text-clr">
                                                {line.text}
                                              </span>

                                            </div>

                                          ))}

                                        </div>
                                      ))
                                    }

                                  </div>

                                </div>

                              </div>


                              {/* RIGHT SIDE — Audio Recordings */}
                              <div className="col-lg-5">

                                <div className="recording_wrapper common-outer-card p-0">

                                  <div className="common_heading_flex mb-0 p-20 border-0 border-bottom">
                                    <h2 className="fs-6 fw-semibold heading-clr mb-0">
                                      Audio Recordings
                                    </h2>
                                  </div>

                                  <div className="recording_file_wrapper p-20">

                                    {lectureData?.audio_files?.map((file: AudioFile, index: number) => (

                                      <div
                                        key={file.id}
                                        className="recording_list common-inner-card primary-lgt-bg p-3 hstack gap-2"
                                      >

                                        <button
                                          className="media_theme_outline_btn"
                                          onClick={() =>
                                            togglePlayPause(file.audio_file, file.id, index)
                                          }
                                        >
                                          {playingFileId === file.id && isPlaying ? (
                                            <i className="hgi hgi-stroke hgi-pause text-primary fs-4" />
                                          ) : (
                                            <img
                                              src="/assets/images/play-theme-icon.svg"
                                              alt="play"
                                              width={24}
                                              height={24}
                                            />
                                          )}
                                        </button>

                                        <div className="recording_detail flex-grow-1">

                                          <div className="hstack gap-2 mb-1">

                                            <h3 className="fs-6 fw-semibold heading-clr mb-0 me-auto">
                                              Segment {index + 1}
                                            </h3>

                                            <button
                                              className="download_gr_btn text-clr"
                                              onClick={() =>
                                                handleDownload(file.audio_file, `segment-${index + 1}.webm`)
                                              }
                                            >
                                              <i className="hgi hgi-stroke hgi-download-01" />
                                            </button>

                                          </div>

                                          <div className="pe-md-4">

                                            <div
                                              className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3"
                                              style={{ maxWidth: "278px" }}
                                            >

                                              <span className="percentage_counter position-static text-clr">
                                                {playingFileId === file.id ? currentTime : "00:00"}
                                              </span>

                                              <div className="ai_progress_blk w-100 hstack gap-2">

                                                <div className="ai_progress w-100 position-relative">

                                                  <input
                                                    type="range"
                                                    min="0"
                                                    max="100"
                                                    value={playingFileId === file.id ? audioProgress : 0}
                                                    onChange={(e) => handleSeek(e, file.id)}
                                                    className="progress-range"
                                                    style={{ width: "100%" }}
                                                  />

                                                  <div className="progress bg-white" style={{ height: "8px" }}>
                                                    <div
                                                      className="progress-bar"
                                                      style={{
                                                        width: `${playingFileId === file.id ? audioProgress : 0}%`
                                                      }}
                                                    />
                                                  </div>

                                                </div>

                                              </div>

                                              <span className="percentage_counter position-static text-primary">
                                                {playingFileId === file.id
                                                  ? formattedDuration
                                                  : formatTime(file.duration)}
                                              </span>

                                            </div>

                                          </div>



                                        </div>

                                      </div>

                                    ))}

                                  </div>

                                </div>

                              </div>

                            </div>

                          </div>
                        )}
                        {/* Audio Files Tab */}
                        {activeTab === 'audio' && (
                          <div className={`tab-pane fade ${activeTab === 'audio' ? 'show active' : ''}`}>

                            <div className="recording_wrapper common-outer-card p-0">
                              <div>
                                <div className="common_heading_flex mb-0 p-20 border-0 border-bottom">
                                  <div className="w-100">
                                    <h2 className="fs-5 heading-clr fw-semibold mb-0">
                                      Audio Recordings
                                    </h2>
                                  </div>
                                </div>

                                <div className="recording_file_wrapper p-20">

                                  {/* Existing recordings */}
                                  {lectureData.audio_files && lectureData.audio_files.length > 0 && (
                                    <>
                                      {lectureData.audio_files.map((file: AudioFile, index: number) => (

                                        file.audio_file !== null ?
                                          <div key={file.id} className="recording_list common-inner-card primary-lgt-bg p-3 hstack gap-2">

                                            <button
                                              className="media_theme_outline_btn"
                                              onClick={() => togglePlayPause(file.audio_file, file.id, index)}
                                            >
                                              {playingFileId === file.id && isPlaying ? (
                                                <i className="hgi hgi-stroke hgi-pause text-primary fs-4" />
                                              ) : (
                                                <img src="/assets/images/play-theme-icon.svg" alt="play" width={24} height={24} />
                                              )}
                                            </button>

                                            <div className="recording_detail flex-grow-1">

                                              <div className="hstack gap-2 mb-1">
                                                <h3 className="fs-6 fw-semibold heading-clr mb-0 me-auto">
                                                  Segment {index + 1}
                                                </h3>

                                                <button
                                                  className="download_gr_btn text-clr"
                                                  onClick={() =>
                                                    handleDownload(file.audio_file, `segment-${index + 1}.webm`)
                                                  }
                                                >
                                                  <i className="hgi hgi-stroke hgi-download-01" />
                                                </button>
                                              </div>

                                              <div className="pe-md-4">
                                                <div className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3" style={{ maxWidth: "278px" }}>

                                                  <span className="percentage_counter position-static text-clr">
                                                    {playingFileId === file.id ? currentTime : "00:00"}
                                                  </span>

                                                  <div className="ai_progress_blk w-100 hstack gap-2">
                                                    <div className="ai_progress w-100 position-relative">

                                                      <input
                                                        type="range"
                                                        min="0"
                                                        max="100"
                                                        value={playingFileId === file.id ? audioProgress : 0}
                                                        onChange={(e) => handleSeek(e, file.id)}
                                                        className="progress-range"
                                                        style={{ width: "100%" }}
                                                      />

                                                      <div className="progress bg-white" style={{ height: "8px" }}>
                                                        <div
                                                          className="progress-bar"
                                                          style={{
                                                            width: `${playingFileId === file.id ? audioProgress : 0}%`
                                                          }}
                                                        />
                                                      </div>

                                                    </div>
                                                  </div>

                                                  <span className="percentage_counter position-static text-primary">
                                                    {playingFileId === file.id
                                                      ? formattedDuration
                                                      : formatTime(file.duration)}
                                                  </span>

                                                </div>
                                              </div>

                                            </div>
                                          </div>
                                          :
                                          (
                                            <p className="text-clr">No audio</p>
                                          )

                                      ))}
                                    </>
                                  )}

                                  {/* New recordings during edit */}
                                  {newAudioSegments.length > 0 && (
                                    <>
                                      {newAudioSegments.map((segment, index) => (
                                        <div key={segment.id} className="recording_list common-inner-card primary-lgt-bg p-3 hstack gap-2">

                                          <button
                                            className="media_theme_outline_btn"
                                            onClick={() =>
                                              togglePlayPause(
                                                segment.url,
                                                segment.id,
                                                (lectureData?.audio_files?.length || 0) + index
                                              )
                                            }
                                          >
                                            {playingFileId === segment.id && isPlaying ? (
                                              <i className="hgi hgi-stroke hgi-pause text-primary fs-4" />
                                            ) : (
                                              <img src="/assets/images/play-theme-icon.svg" alt="play" width={24} height={24} />
                                            )}
                                          </button>

                                          <div className="recording_detail flex-grow-1">

                                            {/* <h3 className="fs-6 fw-semibold heading-clr mb-0 me-auto">
                      Segment {(lectureData?.audio_files?.length || 0) + index + 1} (New)
                    </h3>

                    <audio src={segment.url} controls className="w-100 mt-2" /> */}
                                            <div className="hstack gap-2 mb-1">

                                              <h3 className="fs-6 fw-semibold heading-clr mb-0 me-auto">
                                                Segment {(lectureData?.audio_files?.length || 0) + index + 1}
                                              </h3>

                                            </div>

                                            <div className="pe-md-4">

                                              <div
                                                className="hstack justify-content-start align-items-center w-100 flex-wrap flex-lg-nowrap gap-3"
                                                style={{ maxWidth: "278px" }}
                                              >

                                                <span className="percentage_counter position-static text-clr">
                                                  {playingFileId === segment.id ? currentTime : "00:00"}
                                                </span>

                                                <div className="ai_progress_blk w-100 hstack gap-2">

                                                  <div className="ai_progress w-100 position-relative">

                                                    <input
                                                      type="range"
                                                      min="0"
                                                      max="100"
                                                      value={playingFileId === segment.id ? audioProgress : 0}
                                                      onChange={(e) => handleSeek(e, segment.id)}
                                                      className="progress-range"
                                                      style={{ width: "100%" }}
                                                    />

                                                    <div className="progress bg-white" style={{ height: "8px" }}>
                                                      <div
                                                        className="progress-bar"
                                                        style={{
                                                          width: `${playingFileId === segment.id ? audioProgress : 0}%`
                                                        }}
                                                      />
                                                    </div>

                                                  </div>

                                                </div>

                                                <span className="percentage_counter position-static text-primary">
                                                  {playingFileId === segment.id
                                                    ? formattedDuration
                                                    : formatTime(segment.duration)}
                                                </span>

                                              </div>

                                            </div>

                                          </div>
                                        </div>
                                      ))}
                                    </>
                                  )}

                                  {!lectureData?.audio_files?.length && newAudioSegments.length === 0 && (
                                    <p className="text-clr p-3">No audio recordings available</p>
                                  )}

                                </div>
                              </div>
                            </div>

                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Audio Recordings Section */}


                {/* Recording Controls in Edit Mode */}
                {/* {isEditMode && (
                  <div className="mt-3 p-3 common-inner-card">
                    <h4 className="fs-6 fw-semibold mb-2">Add New Recording</h4>
                    {!isRecording ? (
                      <button
                        className="for_btn_icon primary-btn"
                        onClick={startRecordingHandler}
                        disabled={isTranscribing}
                      >
                        <i className="hgi hgi-stroke hgi-mic-01" /> Start Recording
                      </button>
                    ) : (
                      <div className="hstack gap-2">
                        <span className="text-primary fw-medium">{formatTime(recordingTime)}</span>
                        <button
                          className="white-outline-btn"
                          onClick={stopRecordingHandler}
                        >
                          Stop
                        </button>
                      </div>
                    )}
                    {isTranscribing && (
                      <div className="mt-2">
                        <PulseLoader size={8} color="#f59e0b" /> Transcribing...
                      </div>
                    )}
                  </div>
                )} */}

                {/* AI Chat Section */}
                <AiChatBoat
                  sessionId={sessionId}
                  messages={messages}
                  sendMessage={sendMessage}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Share Modal */}
      <div className="modal fade" id="shareYTvideo" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered modal-520">
          <div className="modal-content secondary-bg p-4">
            <button type="button" className="close_modal" data-bs-dismiss="modal">
              <i className="hgi hgi-stroke hgi-cancel-01" />
            </button>
            <div className="modal-header p-0 border-0">
              <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr">
                Share Lecture
              </h2>
            </div>
            <div className="modal-body px-0">
              <div className="modal_content_wrapper">
                <div className="invite_friends_blk">
                  <div className="input_field w-100">
                    <input type="email" className="form-control" placeholder="Enter your email" />
                  </div>
                  <button className="primary-btn">Invite</button>
                </div>
                <div className="mt-4">
                  <h3 className="fs-6 fw-medium heading-clr mb-12">People with access</h3>
                  <div className="hstack justify-content-between gap-2 mb-10">
                    <span className="common_icon_box white-outline-btn">
                      <i className="hgi hgi-stroke hgi-user-03 text-primary fs-4" />
                    </span>
                    <div>
                      <h3 className="fs-6 fw-medium heading-clr mb-0">{lectureData?.user_email?.split('@')[0] || 'User'}</h3>
                      <p className="text-clr fs-14 fw-medium mb-0">@{lectureData?.user_email?.split('@')[0] || 'user'}</p>
                    </div>
                    <div className="hstack justify-content-end align-items-center gap-3 ms-auto">
                      <span className="text-clr fs-14 mb-0">Owner</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="fs-6 fw-medium heading-clr mb-12">Study Library Visibility</h3>
                  <div className="hstack justify-content-between gap-2 mb-10">
                    <span className="common_icon_box white-outline-btn">
                      <i className="hgi hgi-stroke hgi-internet text-primary fs-4" />
                    </span>
                    <div>
                      <h3 className="fs-6 fw-medium heading-clr mb-0">Anyone with the link</h3>
                      <p className="text-clr fs-14 fw-medium mb-0">People with the link can access the study set</p>
                    </div>
                    <div className="hstack justify-content-end align-items-end gap-3 ms-auto">
                      <div className="input_field">
                        <select className="form-select">
                          <option value="Public">Public</option>
                          <option value="Edit">Edit</option>
                          <option value="Visitor">Visitor</option>
                          <option value="Private">Private</option>
                          <option value="Owner">Owner</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer justify-content-between gap-2 m-0 px-0 pb-0 pt-2">
              <button type="button" className="primary-text-tsp-btn gap-1 fw-medium m-0">
                <i className="hgi hgi-stroke hgi-link-04 fs-4" /> Copy Link
              </button>
              <div className="hstack gap-2">
                <button type="button" className="whatsapp_btn">
                  <img src="/assets/images/whatsapp-white.svg" alt="Whatsapp" width={24} height={24} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .progress-range {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 8px;
          opacity: 0;
          cursor: pointer;
          z-index: 2;
        }
        .progress-range:hover {
          opacity: 0.3;
        }
        
        .transcript-container {
          max-height: 500px;
          overflow-y: auto;
          padding-right: 10px;
        }
        
        .transcript-line {
          cursor: pointer;
          border-radius: 4px;
          transition: background-color 0.2s;
          border-bottom: 1px solid var(--border-clr);
        }
        
        .transcript-line:hover {
          background-color: var(--primary-lgt-bg);
        }
        
        .active-transcript {
          background-color: var(--primary-lgt-bg);
          border-left: 3px solid var(--primary-clr);
        }
        
        .timestamp {
          font-family: monospace;
          font-size: 0.9rem;
        }
        
        .transcript-text {
          flex: 1;
          font-size: 0.95rem;
          line-height: 1.5;
        }
        
        /* Custom scrollbar */
        .transcript-container::-webkit-scrollbar {
          width: 6px;
        }
        
        .transcript-container::-webkit-scrollbar-track {
          background: var(--primary-lgt-bg);
          border-radius: 10px;
        }
        
        .transcript-container::-webkit-scrollbar-thumb {
          background: var(--primary-clr);
          border-radius: 10px;
        }
      `}</style>
    </section>
  );
}