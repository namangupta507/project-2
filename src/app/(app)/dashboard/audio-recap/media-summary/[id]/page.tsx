"use client"

import { GetAudioRecapDetailApi } from "@/src/redux/actions/audio-recap/GetAudioRecapDetailAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useMaterialStore } from "@/src/zustand/store"
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Page() {
    const params = useParams();
    const id = Array.isArray(params.id) ? params.id[0] : params.id;

    const dispatch = useDispatch<AppDispatch>()

    const { generatedRecap, setGeneratedRecap, clearGeneratedRecap } = useMaterialStore();
    const { response, error, loading } = useSelector((state: RootState) => state.getAudioRecapDetail)

    const audioRef = useRef<HTMLAudioElement>(null);

    // State for audio controls
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1); // 0 to 1

    // Transcript toggle state
    const [showTranscript, setShowTranscript] = useState(false);
    console.log(generatedRecap, "generatedRecap")
    // Play/pause toggle
    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (audio.paused) {
            audio.play();
            setIsPlaying(true);
        } else {
            audio.pause();
            setIsPlaying(false);
        }
    };

    // Seek function
    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const audio = audioRef.current;
        if (!audio) return;
        const time = Number(e.target.value);
        audio.currentTime = time;
        setCurrentTime(time);
    };

    // Volume function
    const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
        const audio = audioRef.current;
        if (!audio) return;
        const vol = Number(e.target.value);
        audio.volume = vol;
        setVolume(vol);
    };

    // Format seconds to mm:ss
    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    };

    // // Jump backward 10 seconds
    // const handlePrevious = () => {
    //     const audio = audioRef.current;
    //     if (!audio) return;
    //     audio.currentTime = Math.max(0, audio.currentTime - 15);
    //     setCurrentTime(audio.currentTime);
    // };

    // // Jump forward 10 seconds
    // const handleForward = () => {
    //     const audio = audioRef.current;
    //     if (!audio) return;
    //     audio.currentTime = Math.min(audio.duration, audio.currentTime + 30);
    //     setCurrentTime(audio.currentTime);
    // };
    const handleForward = () => {
        const audio = audioRef.current;
        if (!audio || isNaN(audio.duration)) return;

        audio.currentTime = Math.min(
            audio.currentTime + 15,
            audio.duration
        );
    };

    const handlePrevious = () => {
        const audio = audioRef.current;
        if (!audio || isNaN(audio.duration)) return;

        audio.currentTime = Math.max(0, audio.currentTime - 15);
    };

    // Update currentTime as audio plays
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const timeUpdate = () => setCurrentTime(audio.currentTime);
        const loadedMetadata = () => setDuration(audio.duration);

        audio.addEventListener("timeupdate", timeUpdate);
        audio.addEventListener("loadedmetadata", loadedMetadata);

        return () => {
            audio.removeEventListener("timeupdate", timeUpdate);
            audio.removeEventListener("loadedmetadata", loadedMetadata);
        };
    }, [generatedRecap]);

    useEffect(() => {
        dispatch(GetAudioRecapDetailApi(id || ''))
    }, [id])

    useEffect(() => {
        if (response?.data) {
            setGeneratedRecap(response?.data);
        }
    }, [response]);

    return (
        <section className="main-section spacer-t-10 spacer-b">
            <div className="container">
                <div className="row gy-4">
                    <div className="col-xl-12">
                        <div className="common_main_heading_wrapper">
                            {/* <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><a href="#!">Pharmacology</a></li>
                                        <li className="breadcrumb-item text-capitalize">
                                            {generatedRecap?.title || "Summary"}
                                        </li>
                                    </ul>
                                </nav>
                            </div> */}
                            <div className="vstack">
                                <nav className="breadcrumb_nav">
                                    <ul className="breadcrumb mb-0">
                                        <li className="breadcrumb-item"><Link href="/dashboard/audio-recap">Audio Recap</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Media Summary</li>
                                    </ul>
                                </nav>
                            </div>
                        </div>

                        <div className="common_card_wrapper">
                            <div className="row g-2 g-sm-4">
                                <div className="col-md-8 col-xl-6">
                                    {/* Ask & Share */}
                                    {/* <div className="ask_action_blk hstack mb-4">
                                        <div className="input_field ask_input_field hstack">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="Ask"
                                                id="askInput"
                                                placeholder="Ask anything about this topic..."
                                            />
                                            <button className="mic_icon"><i className="hgi hgi-stroke hgi-mic-01" /></button>
                                        </div>
                                        <button className="for_btn_icon primary-btn">
                                            <i className="hgi hgi-stroke hgi-upload-06" /> Share
                                        </button>
                                    </div> */}

                                    {/* Audio Player */}
                                    {generatedRecap?.file_url &&
                                        <div className="audio_wrapper">
                                            <audio ref={audioRef} src={generatedRecap?.file_url} preload="metadata" />

                                            {/* Thumbnail */}
                                            <div className="audio_player_thumbnail">
                                                <img src={generatedRecap?.thumbnail || "/assets/images/tiger-mic.png"} alt="Thumb" />
                                            </div>

                                            {/* Progress */}
                                            <div className="audio_player_slider">
                                                <input
                                                    type="range"
                                                    min={0}
                                                    max={duration || 0}      // total length of audio
                                                    value={currentTime}       // current play time
                                                    onChange={handleSeek}     // seeking handler
                                                    className="rangeslider"
                                                />
                                            </div>

                                            {/* Time */}
                                            <div className="audio_player_counter hstack justify-content-between gap-2">
                                                <span>{formatTime(currentTime)}</span>
                                                <span>{formatTime(duration)}</span>
                                            </div>

                                            {/* Controls */}
                                            <div className="audio_player_controls">
                                                <div className="ap_btn_blk hstack gap-2">
                                                    <button className="play_previous_btn" onClick={handlePrevious}>  <svg width={32} height={32} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M2.66732 16.0003C2.66732 23.3641 8.63692 29.3337 16.0007 29.3337C23.3645 29.3337 29.334 23.3641 29.334 16.0003C29.334 8.63653 23.3645 2.66699 16.0007 2.66699C11.9456 2.66699 8.31332 4.47722 5.86785 7.33366" stroke="#5B5A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M5.33333 3.33301V7.99967H10" stroke="#5B5A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M12.346 21V13.542L10.72 14.526V13.332L12.346 12.36H13.432V21H12.346ZM18.271 21.18C17.827 21.18 17.413 21.088 17.029 20.904C16.649 20.72 16.323 20.468 16.051 20.148C15.783 19.824 15.591 19.452 15.475 19.032L16.501 18.756C16.573 19.04 16.701 19.286 16.885 19.494C17.069 19.698 17.283 19.858 17.527 19.974C17.775 20.086 18.033 20.142 18.301 20.142C18.653 20.142 18.969 20.058 19.249 19.89C19.533 19.718 19.757 19.492 19.921 19.212C20.085 18.928 20.167 18.618 20.167 18.282C20.167 17.934 20.081 17.62 19.909 17.34C19.741 17.056 19.515 16.832 19.231 16.668C18.947 16.504 18.637 16.422 18.301 16.422C17.921 16.422 17.595 16.502 17.323 16.662C17.055 16.818 16.843 17.01 16.687 17.238L15.739 16.878L16.003 12.36H20.641V13.374H16.519L16.993 12.93L16.771 16.548L16.537 16.242C16.777 15.986 17.063 15.788 17.395 15.648C17.731 15.508 18.073 15.438 18.421 15.438C18.957 15.438 19.437 15.564 19.861 15.816C20.285 16.064 20.621 16.404 20.869 16.836C21.117 17.264 21.241 17.746 21.241 18.282C21.241 18.814 21.105 19.3 20.833 19.74C20.561 20.176 20.199 20.526 19.747 20.79C19.299 21.05 18.807 21.18 18.271 21.18Z" fill="#5B5A5A" />
                                                    </svg>
                                                    </button>

                                                    <button className="play_pause_btn" onClick={togglePlay}>
                                                        <img
                                                            src={isPlaying ? "/assets/images/pause-white-icon.svg" : "/assets/images/play-white-icon.svg"}
                                                            alt="PlayPause"
                                                        />
                                                    </button>

                                                    <button className="play_forward_btn" onClick={handleForward}> <svg width={32} height={32} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M29.3327 16.0003C29.3327 23.3641 23.3631 29.3337 15.9993 29.3337C8.63555 29.3337 2.66602 23.3641 2.66602 16.0003C2.66602 8.63653 8.63555 2.66699 15.9993 2.66699C20.0544 2.66699 23.6867 4.47722 26.1321 7.33366" stroke="#5B5A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M26.6667 3.33301V7.99967H22" stroke="#5B5A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M12.346 21V13.542L10.72 14.526V13.332L12.346 12.36H13.432V21H12.346ZM18.271 21.18C17.827 21.18 17.413 21.088 17.029 20.904C16.649 20.72 16.323 20.468 16.051 20.148C15.783 19.824 15.591 19.452 15.475 19.032L16.501 18.756C16.573 19.04 16.701 19.286 16.885 19.494C17.069 19.698 17.283 19.858 17.527 19.974C17.775 20.086 18.033 20.142 18.301 20.142C18.653 20.142 18.969 20.058 19.249 19.89C19.533 19.718 19.757 19.492 19.921 19.212C20.085 18.928 20.167 18.618 20.167 18.282C20.167 17.934 20.081 17.62 19.909 17.34C19.741 17.056 19.515 16.832 19.231 16.668C18.947 16.504 18.637 16.422 18.301 16.422C17.921 16.422 17.595 16.502 17.323 16.662C17.055 16.818 16.843 17.01 16.687 17.238L15.739 16.878L16.003 12.36H20.641V13.374H16.519L16.993 12.93L16.771 16.548L16.537 16.242C16.777 15.986 17.063 15.788 17.395 15.648C17.731 15.508 18.073 15.438 18.421 15.438C18.957 15.438 19.437 15.564 19.861 15.816C20.285 16.064 20.621 16.404 20.869 16.836C21.117 17.264 21.241 17.746 21.241 18.282C21.241 18.814 21.105 19.3 20.833 19.74C20.561 20.176 20.199 20.526 19.747 20.79C19.299 21.05 18.807 21.18 18.271 21.18Z" fill="#5B5A5A"></path>
                                                    </svg>
                                                    </button>
                                                </div>

                                                {/* Volume */}
                                                <div className="sound_blk hstack gap-2">
                                                    <button className="volume_btn">
                                                        <img src="/assets/images/volume-high.svg" alt="volume" />
                                                    </button>
                                                    <input
                                                        type="range"
                                                        min={0}
                                                        max={1}
                                                        step={0.01}
                                                        value={volume}
                                                        onChange={handleVolume}
                                                        className="rangeslider"
                                                    />
                                                </div>
                                            </div>

                                            {/* Transcript */}
                                            <div className="show_hide_transcript_blk vstack justify-content-center align-items-center gap-3">
                                                <button
                                                    className="primary-lgt-btn"
                                                    type="button"
                                                    data-bs-toggle="collapse"
                                                    data-bs-target="#shTranscript"
                                                    aria-expanded="false"
                                                    aria-controls="shTranscript"
                                                    onClick={() => setShowTranscript(prev => !prev)}
                                                >
                                                    <i className="hgi hgi-stroke hgi-music-note-03 fs-5 text-primary" />{showTranscript ? " Hide Transcript" : " Show Transcript"}
                                                </button>
                                                <div className="collapse" id="shTranscript">
                                                    {showTranscript && (
                                                        <div className="common-outer-card p-3">
                                                            {generatedRecap?.transcript?.script?.map((item, index) => (
                                                                <p key={index} className="mb-2">
                                                                    <strong>Speaker {item.speaker}:</strong> {item.text}
                                                                </p>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>}
                                    {/* End Audio Player */}
                                </div>
                            </div>
                        </div>
                        {/* End Card Wrapper */}
                    </div>
                </div>
            </div>
        </section>

    )
}