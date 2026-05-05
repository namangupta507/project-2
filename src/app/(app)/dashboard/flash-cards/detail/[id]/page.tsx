"use client"
declare var Swiper: any;
import AiChatWrapper from "@/src/components/ai-assistant/AiChatWrapper";
import { useFlashCardSetDetailChatWebSocket } from "@/src/hooks/websocket";
import { GetFlashCardDetailApi } from "@/src/redux/actions/flash-card/GetFlashCardDetailAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Page() {
    const router = useRouter()
    const { id } = useParams<{ id: string }>();
    const swiperRef = useRef<any>(null);
    const { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId } = useFlashCardSetDetailChatWebSocket(id);
    const dispatch = useDispatch<AppDispatch>()
    const { response, loading, error } = useSelector((state: RootState) => state.getFlashCardDetail)
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
        {}
    );
    const [volume, setVolume] = useState(1);
    const [fillAnswers, setFillAnswers] = useState<Record<string, string[]>>({});
    const [fillCorrectCount, setFillCorrectCount] = useState<Record<string, number | null>>({});

    const [clozeAnswers, setClozeAnswers] = useState<Record<string, string>>({});
    const [clozeCorrectCount, setClozeCorrectCount] = useState<
        Record<string, number | null>
    >({});

    // const audioRef = useRef<HTMLAudioElement | null>(null);
    const audioRefs = useRef<Record<string, HTMLAudioElement>>({});
    const [isPlaying, setIsPlaying] = useState<Record<string, boolean>>({});

    const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
    const [activeCardId, setActiveCardId] = useState<string | null>(null);
    const handleFlip = (id: string) => {
        setFlippedCards(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const sortedFlashcards = useMemo(() => {
        const flashcards = response?.data?.flashcards ?? [];
        return [...flashcards].sort((a, b) => a.order - b.order);
    }, [response?.data?.flashcards]);

    const handleRestart = () => {
        // reset all states
        setSelectedAnswers({});
        setFillAnswers({});
        setFillCorrectCount({});
        setClozeAnswers({});
        setClozeCorrectCount({});
        // stop audio if playing
        // if (audioRef.current) {
        //     audioRef.current.pause();
        //     audioRef.current.currentTime = 0;
        // }

        Object.values(audioRefs.current).forEach(audio => {
            audio.pause();
            audio.currentTime = 0;
        });

        setIsPlaying({});

        // move swiper to first slide
        swiperRef.current?.slideTo(0);
    };

    const handleCardClick = (id: string) => {
        setActiveCardId(prev => (prev === id ? null : id));
    };

    const renderSlide = (card: any) => {
        switch (card.flashcard_type) {
            case "term_definition":
                return (
                    <div className="swiper-slide" key={card.id}>
                        <div
                            className={`common-inner-card p-20 flip-card ${activeCardId === card.id ? "active-card" : ""
                                }`}
                            onClick={() => handleCardClick(card.id)}
                        >
                            <div className="flash_slide_inner">
                                <div className="flash_slide_content flash_slide_front">
                                    <div className="hstack justify-content-between gap-3 mb-1">

                                        {/* <div className="bookmark_div">
                                        <input type="checkbox" name="bookmark" className="d-none" id="bookmark_1" />
                                        <label htmlFor="bookmark_1" className="bookmark_label">
                                            <svg width={29} height={27} viewBox="0 0 29 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M13.4524 1.14319C13.5108 1.02514 13.6011 0.925768 13.713 0.856292C13.8249 0.786816 13.954 0.75 14.0857 0.75C14.2175 0.75 14.3466 0.786816 14.4585 0.856292C14.5704 0.925768 14.6606 1.02514 14.7191 1.14319L17.7991 7.38186C18.002 7.79248 18.3015 8.14774 18.6719 8.41713C19.0423 8.68652 19.4726 8.86201 19.9257 8.92852L26.8137 9.93653C26.9442 9.95544 27.0669 10.0105 27.1677 10.0955C27.2686 10.1804 27.3436 10.2919 27.3844 10.4173C27.4252 10.5427 27.4301 10.6771 27.3985 10.8051C27.3669 10.9331 27.3002 11.0498 27.2057 11.1419L22.2244 15.9925C21.8959 16.3127 21.6501 16.7078 21.5082 17.144C21.3663 17.5802 21.3325 18.0444 21.4097 18.4965L22.5857 25.3499C22.6088 25.4803 22.5947 25.6146 22.5451 25.7374C22.4954 25.8603 22.4123 25.9667 22.3051 26.0445C22.1979 26.1224 22.071 26.1685 21.9389 26.1777C21.8067 26.1869 21.6747 26.1588 21.5577 26.0965L15.4004 22.8592C14.9947 22.6462 14.5433 22.5349 14.0851 22.5349C13.6268 22.5349 13.1754 22.6462 12.7697 22.8592L6.61373 26.0965C6.49684 26.1584 6.36493 26.1862 6.233 26.1769C6.10107 26.1675 5.97442 26.1213 5.86746 26.0435C5.7605 25.9657 5.67751 25.8594 5.62794 25.7368C5.57837 25.6142 5.56421 25.4801 5.58707 25.3499L6.76173 18.4979C6.83933 18.0455 6.80571 17.5811 6.66378 17.1446C6.52186 16.7081 6.27588 16.3127 5.94707 15.9925L0.965733 11.1432C0.870525 11.0512 0.803057 10.9344 0.771016 10.806C0.738975 10.6775 0.743649 10.5427 0.784505 10.4168C0.82536 10.2909 0.900756 10.179 1.0021 10.0938C1.10345 10.0087 1.22667 9.95372 1.35773 9.93519L8.2444 8.92852C8.69807 8.86252 9.12892 8.68727 9.49984 8.41784C9.87077 8.14841 10.1707 7.79289 10.3737 7.38186L13.4524 1.14319Z" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </label>
                                    </div> */}
                                    </div>
                                    <h3 className="fs-6 fw-medium text-clr mb-0">Term</h3>
                                    <p className="fs-5 fw-medium heading-clr mb-0">{card.term}</p>
                                </div>
                                <div className="flash_slide_content flash_slide_back">
                                    <h3 className="fs-6 fw-medium text-clr mb-1">Definition</h3>
                                    <p className="fs-5 fw-medium heading-clr mb-0">{card.definition}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case "multiple_choice": {
                const selectedIndex = selectedAnswers[card.id];
                const correctIndex = card.options.findIndex((opt: any) => opt.is_correct);

                const handleSelect = (index: number) => {
                    if (selectedIndex !== undefined) return; // prevent reselection

                    setSelectedAnswers((prev) => ({
                        ...prev,
                        [card.id]: index,
                    }));
                };

                return (
                    <div className="swiper-slide" key={card.id}>
                        <div
                            className={`common-inner-card p-20 flip-card ${activeCardId === card.id ? "active-card" : ""
                                }`}
                            onClick={() => handleCardClick(card.id)}
                        >
                            <div className="flash_slide_content">
                                <div className="hstack justify-content-between gap-3 mb-1">
                                    {/* <h3 className="fs-6 fw-medium text-clr mb-0">{card?.term}</h3> */}
                                    {/* <div className="bookmark_div">
                                        <input
                                            type="checkbox"
                                            name="bookmark"
                                            className="d-none"
                                            id={`bookmark_${card.id}`}
                                        />
                                        <label
                                            htmlFor={`bookmark_${card.id}`}
                                            className="bookmark_label"
                                        >
                                            <svg width={29} height={27} viewBox="0 0 29 27" fill="none">
                                                <path d="..." stroke="black" strokeWidth="1.5" />
                                            </svg>
                                        </label>
                                    </div> */}
                                </div>
                            </div>
                            <div className="flash_slide_inner">
                                <div className="flash_slide_content flash_slide_front">
                                    <div className="question_quiz">
                                        <h2 className="fs-4 fw-medium heading-clr text-center mb-0">
                                            {card.term}
                                        </h2>
                                    </div>
                                </div>
                                <div className="flash_slide_content flash_slide_back">
                                    <div className="option_checkbox_wrapper hstack justify-content-center">
                                        {card.options.map((option: any, index: number) => {
                                            const optionId = `options_${card.id}_${index}`;
                                            const isSelected = selectedIndex === index;
                                            const isCorrect = option.is_correct;
                                            const showResult = selectedIndex !== undefined;
                                            return (
                                                <div
                                                    className={`option_checkbox ${showResult ? !isCorrect ? "show-icon incorrect" : "show-icon correct" : ''
                                                        }`}
                                                    key={optionId}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        name={`Option_${card.id}`}
                                                        className="d-none"
                                                        id={optionId}
                                                        data-correct={isCorrect}
                                                        checked={isSelected}
                                                        onChange={() => handleSelect(index)}
                                                    // readOnly
                                                    />
                                                    <label
                                                        htmlFor={optionId}
                                                    >
                                                        <span className="opt_check_icons">
                                                            {selectedIndex !== undefined && (
                                                                <i
                                                                    className={`hgi hgi-stroke ${isCorrect
                                                                        ? "hgi-tick-01"
                                                                        : "hgi-cancel-01"
                                                                        }`}
                                                                />
                                                            )}
                                                        </span>
                                                        <span>{option.option_text}</span>
                                                    </label>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {selectedIndex !== undefined && (
                                        <div className="vstack justify-content-center gap-1 mb-3">
                                            <p className="fs-5 fw-medium text-clr text-center mb-0">
                                                {selectedIndex === correctIndex
                                                    ? "You are correct!"
                                                    : "Incorrect answer."}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>


                );
            }

            // case "fill_blank": {
            //     const parts = card.term.split("_______");

            //     const correctAnswers = card.blank_answers
            //         ?.split(",")
            //         .map((a: string) => a.trim().toLowerCase());

            //     const userInputs =
            //         fillAnswers[card.id] || new Array(parts.length - 1).fill("");

            //     const correctCount = fillCorrectCount[card.id];
            //     const totalBlanks = correctAnswers?.length || 0;

            //     const handleChange = (value: string, index: number) => {
            //         setFillAnswers((prev) => {
            //             const inputs =
            //                 prev[card.id] || new Array(parts.length - 1).fill("");

            //             const updated = [...inputs];
            //             updated[index] = value;

            //             return {
            //                 ...prev,
            //                 [card.id]: updated,
            //             };
            //         });
            //     };

            //     const handleCheck = () => {
            //         if (!correctAnswers) return;

            //         const inputs = fillAnswers[card.id] || [];

            //         let correctCount = 0;

            //         correctAnswers.forEach((answer: string, index: number) => {
            //             if (inputs[index]?.trim().toLowerCase() === answer) {
            //                 correctCount++;
            //             }
            //         });

            //         setFillCorrectCount((prev) => ({
            //             ...prev,
            //             [card.id]: correctCount,
            //         }));
            //     };

            //     return (
            //         <div className="swiper-slide" key={card.id}>
            //             <div className="common-inner-card p-20">
            //                 <div className="flash_slide_content">
            //                     <div className="hstack justify-content-between gap-3 mb-1">
            //                         <h3 className="fs-6 fw-medium text-clr mb-0">{card?.term}</h3>
            //                     </div>
            //                 </div>

            //                 <div className="flash_slide_content">
            //                     <div className="fill_in_blank fs-4 fw-medium heading-clr mb-0">
            //                         {parts.map((text: string, index: number) => (
            //                             <span key={`${card.id}-${index}`}>
            //                                 {text}
            //                                 {index < parts.length - 1 && (
            //                                     <input
            //                                         key={`${card.id}-input-${index}`}
            //                                         type="text"
            //                                         className="form-control"
            //                                         placeholder="___"
            //                                         value={userInputs[index] || ""}
            //                                         onChange={(e) => handleChange(e.target.value, index)}
            //                                     />
            //                                 )}
            //                             </span>
            //                         ))}
            //                     </div>

            //                     <div className="vstack justify-content-center gap-1 mb-3">
            //                         {correctCount !== undefined && (
            //                             <p className="fs-5 fw-medium text-clr text-center mb-0">
            //                                 {correctCount === totalBlanks
            //                                     ? "You got all the answers correct!"
            //                                     : `You got ${correctCount} out of ${totalBlanks} correct.`}
            //                             </p>
            //                         )}
            //                     </div>

            //                     <div className="hstack justify-content-center gap-3">
            //                         <button
            //                             className="for_btn_icon primary-btn w-100"
            //                             style={{ maxWidth: 380 }}
            //                             onClick={handleCheck}
            //                         >
            //                             Check Answers
            //                         </button>
            //                     </div>
            //                 </div>
            //             </div>
            //         </div>
            //     );
            // }

            case "fill_blank": {

                const parts = card.term.split(/_+/);
                const correctAnswers = card.blank_answers
                    ?.split(",")
                    .map((a: string) => a.trim().toLowerCase());

                const totalBlanks = parts.length - 1;

                const userInputs =
                    fillAnswers[card.id] || new Array(totalBlanks).fill("");

                const correctCount = fillCorrectCount[card.id];

                const handleChange = (value: string, index: number) => {
                    setFillAnswers((prev) => {

                        const inputs =
                            prev[card.id] || new Array(totalBlanks).fill("");

                        const updated = [...inputs];
                        updated[index] = value;

                        return {
                            ...prev,
                            [card.id]: updated,
                        };
                    });
                };

                const handleCheck = () => {

                    if (!correctAnswers) return;

                    const inputs = fillAnswers[card.id] || [];

                    let correct = 0;

                    correctAnswers.forEach((answer: string, index: number) => {
                        if (inputs[index]?.trim().toLowerCase() === answer) {
                            correct++;
                        }
                    });

                    setFillCorrectCount((prev) => ({
                        ...prev,
                        [card.id]: correct,
                    }));
                };

                return (
                    <div className="swiper-slide" key={card.id}>
                        <div
                            className={`common-inner-card p-20 flip-card ${activeCardId === card.id ? "active-card" : ""
                                }`}
                            onClick={() => handleCardClick(card.id)}
                        >
                            <div className="flash_slide_inner">
                                <div className="flash_slide_content flash_slide_front">
                                    <h3 className="fs-6 fw-medium text-clr mb-0">
                                        {card?.term}
                                    </h3>
                                </div>

                                <div className="flash_slide_content flash_slide_back">

                                    <div className="fill_in_blank fs-4 fw-medium heading-clr mb-0">
                                        {parts.map((text: string, index: number) => (
                                            <span key={`${card.id}-${index}`}>

                                                {text}

                                                {index < totalBlanks && (
                                                    <input
                                                        type="text"
                                                        className="form-control d-inline-block mx-2"
                                                        style={{ width: 120 }}
                                                        placeholder="___"
                                                        value={userInputs[index] || ""}
                                                        onClick={(e) => e.stopPropagation()}   // ✅ ADD THIS
                                                        onChange={(e) =>
                                                            handleChange(e.target.value, index)
                                                        }
                                                    />
                                                )}

                                            </span>
                                        ))}

                                    </div>
                                    {correctCount !== undefined &&
                                        <div className="d-flex my-4">
                                            {correctCount !== undefined && (
                                                <p className="fs-5 fw-medium text-clr text-center mb-0">
                                                    {correctCount === totalBlanks
                                                        ? "You got all the answers correct!"
                                                        : `You got ${correctCount} out of ${totalBlanks} correct.`}
                                                </p>
                                            )}
                                        </div>
                                    }

                                    <div className="hstack justify-content-center gap-3">
                                        <button
                                            className="for_btn_icon primary-btn w-100"
                                            style={{ maxWidth: 380 }}
                                            onClick={(e) => {
                                                e.stopPropagation();   // ✅ ADD THIS
                                                handleCheck();
                                            }}
                                        >
                                            Check Answers
                                        </button>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>
                );
            }

            // case "cloze": {
            //     const correctAnswer = card.hidden_words?.trim().toLowerCase();
            //     const userInput = clozeAnswers[card.id] || "";
            //     const correctCount = clozeCorrectCount[card.id];

            //     const handleChange = (value: string) => {
            //         setClozeAnswers((prev) => ({
            //             ...prev,
            //             [card.id]: value,
            //         }));
            //     };

            //     const handleCheck = () => {
            //         if (!correctAnswer) return;

            //         const isCorrect =
            //             userInput.trim().toLowerCase() === correctAnswer;

            //         setClozeCorrectCount((prev) => ({
            //             ...prev,
            //             [card.id]: isCorrect ? 1 : 0,
            //         }));
            //     };

            //     return (
            //         <div className="swiper-slide" key={card.id}>
            //             <div className="common-inner-card p-20">
            //                 <div className="flash_slide_content">
            //                     <div className="hstack justify-content-between gap-3 mb-1">
            //                         <h3 className="fs-6 fw-medium text-clr mb-0">{card?.term}</h3>
            //                     </div>
            //                 </div>

            //                 <div className="flash_slide_content">
            //                     <div className="fill_in_blank fs-4 fw-medium heading-clr mb-0">
            //                         {card.term.split("[...]").map((text: string, index: number, arr: string[]) => (
            //                             <span key={index}>
            //                                 {text}
            //                                 {index < arr.length - 1 && (
            //                                     <input
            //                                         type="text"
            //                                         className="form-control"
            //                                         placeholder="___"
            //                                         value={userInput}
            //                                         onChange={(e) =>
            //                                             handleChange(e.target.value)
            //                                         }
            //                                     />
            //                                 )}
            //                             </span>
            //                         ))}
            //                     </div>

            //                     <div className="vstack justify-content-center gap-1 mb-3">
            //                         {correctCount !== undefined && (
            //                             <p className="fs-5 fw-medium text-clr text-center mb-0">
            //                                 {correctCount === 1
            //                                     ? "You got all the answers correct!"
            //                                     : "You got 0 out of 1 correct."}
            //                             </p>
            //                         )}
            //                     </div>

            //                     <div className="hstack justify-content-center gap-3">
            //                         <button
            //                             className="for_btn_icon primary-btn w-100"
            //                             style={{ maxWidth: 380 }}
            //                             onClick={handleCheck}
            //                         >
            //                             Check Answers
            //                         </button>
            //                     </div>
            //                 </div>
            //             </div>
            //         </div>
            //     );
            // }

            case "cloze": {

                const correctAnswers = card.hidden_words
                    ?.split(",")
                    .map((a: string) => a.trim().toLowerCase());

                const parts = card.term.split(/\{\{.*?\}\}/);

                const userInputs =
                    clozeAnswers[card.id] || new Array(parts.length - 1).fill("");

                const correctCount = clozeCorrectCount[card.id];
                const totalBlanks = correctAnswers?.length || 0;

                const handleChange = (value: string, index: number) => {
                    setClozeAnswers((prev) => {
                        const inputs =
                            prev[card.id] || new Array(parts.length - 1).fill("");

                        const updated = [...inputs];
                        updated[index] = value;

                        return {
                            ...prev,
                            [card.id]: updated,
                        };
                    });
                };

                const handleCheck = () => {
                    if (!correctAnswers) return;

                    const inputs = clozeAnswers[card.id] || [];

                    let correct = 0;

                    correctAnswers.forEach((answer: string, index: number) => {
                        if (inputs[index]?.trim().toLowerCase() === answer) {
                            correct++;
                        }
                    });

                    setClozeCorrectCount((prev) => ({
                        ...prev,
                        [card.id]: correct,
                    }));
                };

                return (
                    <div className="swiper-slide" key={card.id}>
                        <div
                            className={`common-inner-card p-20 flip-card ${activeCardId === card.id ? "active-card" : ""
                                }`}
                            onClick={() => handleCardClick(card.id)}
                        >

                            <div className="flash_slide_inner">
                                <div className="flash_slide_content flash_slide_front">
                                    <h3 className="fs-6 fw-medium text-clr mb-0">
                                        {parts.map((text: string, index: number) => (
                                            <span key={index}>
                                                {text}
                                                {index < parts.length - 1 && " _____ "}
                                            </span>
                                        ))}
                                    </h3>
                                </div>

                                <div className="flash_slide_content flash_slide_back">

                                    <div className="fill_in_blank fs-4 fw-medium heading-clr">

                                        {parts.map((text: string, index: number) => (
                                            <span key={index}>
                                                {text}

                                                {index < parts.length - 1 && (
                                                    <input
                                                        type="text"
                                                        className="form-control d-inline-block mx-2"
                                                        style={{ width: 120 }}
                                                        placeholder="___"
                                                        value={userInputs[index] || ""}
                                                        onClick={(e) => e.stopPropagation()}
                                                        onChange={(e) =>
                                                            handleChange(e.target.value, index)
                                                        }
                                                    />
                                                )}
                                            </span>
                                        ))}

                                    </div>
                                    {correctCount !== undefined && (
                                        <div className="d-flex mb-4 ">
                                            {correctCount !== undefined && (
                                                <p className="fs-5 fw-medium text-clr text-center mb-0">
                                                    {correctCount === totalBlanks
                                                        ? "You got all the answers correct!"
                                                        : `You got ${correctCount} out of ${totalBlanks} correct.`}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <div className="hstack justify-content-center">
                                        <button
                                            type="button"
                                            className="for_btn_icon primary-btn w-100"
                                            style={{ maxWidth: 380 }}
                                            onClick={(e) => {
                                                e.stopPropagation();   // ✅ ADD THIS
                                                handleCheck();
                                            }}
                                        >
                                            Check Answers
                                        </button>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>
                );
            }

            case "audio": {
                const audioUrl = card.definition_audio;
                const playing = isPlaying[card.id] || false;

                // const handlePlayPause = () => {
                //     if (!audioUrl) return;

                //     if (!audioRef.current) {
                //         audioRef.current = new Audio(audioUrl);
                //         audioRef.current.volume = volume;
                //     }

                //     if (playing) {
                //         audioRef.current.pause();
                //         setIsPlaying((prev) => ({
                //             ...prev,
                //             [card.id]: false,
                //         }));
                //     } else {
                //         audioRef.current.play();
                //         setIsPlaying((prev) => ({
                //             ...prev,
                //             [card.id]: true,
                //         }));
                //     }

                //     audioRef.current.onended = () => {
                //         setIsPlaying((prev) => ({
                //             ...prev,
                //             [card.id]: false,
                //         }));
                //     };
                // };

                const handlePlayPause = () => {
                    if (!audioUrl) return;

                    if (!audioRefs.current[card.id]) {
                        audioRefs.current[card.id] = new Audio(audioUrl);
                        audioRefs.current[card.id].volume = volume;

                        audioRefs.current[card.id].onended = () => {
                            setIsPlaying(prev => ({
                                ...prev,
                                [card.id]: false
                            }));
                        };
                    }

                    const audio = audioRefs.current[card.id];

                    if (playing) {
                        audio.pause();
                    } else {
                        audio.play();
                    }

                    setIsPlaying(prev => ({
                        ...prev,
                        [card.id]: !playing
                    }));
                };

                // const handleForward = () => {
                //     const audio = audioRef.current;
                //     if (!audio) return;

                //     audio.currentTime = Math.min(
                //         audio.currentTime + 30,
                //         audio.duration
                //     );
                // };

                const handleForward = () => {
                    const audio = audioRefs.current[card.id];
                    if (!audio) return;

                    audio.currentTime = Math.min(
                        audio.currentTime + 30,
                        audio.duration - 0.1
                    );
                };

                // const handlePrevious = () => {
                //     const audio = audioRef.current;
                //     if (!audio) return;

                //     audio.currentTime = Math.max(
                //         0,
                //         audio.currentTime - 15
                //     );
                // };

                const handlePrevious = () => {
                    const audio = audioRefs.current[card.id];
                    if (!audio) return;

                    audio.currentTime = Math.max(
                        0,
                        audio.currentTime - 15
                    );
                };

                // const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
                //     const vol = Number(e.target.value);

                //     setVolume(vol);

                //     if (audioRef.current) {
                //         audioRef.current.volume = vol;
                //     }
                // };

                const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
                    const vol = Number(e.target.value);
                    setVolume(vol);

                    const audio = audioRefs.current[card.id];
                    if (audio) {
                        audio.volume = vol;
                    }
                };

                return (
                    <div className="swiper-slide" key={card.id}>
                        <div
                            className={`common-inner-card p-20 flip-card ${activeCardId === card.id ? "active-card" : ""
                                }`}
                            onClick={() => handleCardClick(card.id)}
                        >

                            <div className="flash_slide_inner">
                                <div className="flash_slide_content flash_slide_front">

                                    <h3 className="fs-6 fw-medium text-clr mb-0">
                                        {card.term}
                                    </h3>
                                </div>


                                <div className="flash_slide_content flash_slide_back">
                                    {!audioUrl ?
                                        <div className="common_loading_box">
                                            <div className="loading_img">
                                                <img src="/assets/images/tiger-udas-transparent-v2-croped.gif" alt="Loading" />
                                            </div>
                                            <p className="fs-5 fw-medium text-clr mb-0">No
                                                audio.....</p>
                                        </div>
                                        :
                                        <div className="flash_audio_preview py-5">
                                            <div className="ap_btn_blk">
                                                {/* <button className="sound_btn common_icon_box border-0 primary-lgt-bg">
                                                <img src="/assets/images/volume-high.svg" alt="volume" />
                                            </button> */}
                                                <div className="sound_blk hstack gap-2 position-static mt-0 flash_volume_div" style={{ transform: "none" }}>
                                                    <button className="volume_btn">
                                                        <img src="/assets/images/volume-high.svg" alt="volume" />
                                                    </button>

                                                    <input
                                                        type="range"
                                                        min={0}
                                                        max={1}
                                                        step={0.01}
                                                        value={volume}
                                                        onClick={(e) => e.stopPropagation()}   // 🔥 IMPORTANT
                                                        onChange={(e) => {
                                                            e.stopPropagation();                 // 🔥 ALSO HERE
                                                            handleVolume(e);
                                                        }}
                                                        className="rangeslider"
                                                        style={{ background: "#ffd3bf !important" }}
                                                    />
                                                </div>
                                                <button className="play_previous_btn" onClick={(e) => {
                                                    e.stopPropagation();
                                                    handlePrevious();
                                                }}>
                                                    <svg width={32} height={32} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M2.66732 16.0003C2.66732 23.3641 8.63692 29.3337 16.0007 29.3337C23.3645 29.3337 29.334 23.3641 29.334 16.0003C29.334 8.63653 23.3645 2.66699 16.0007 2.66699C11.9456 2.66699 8.31332 4.47722 5.86785 7.33366" stroke="#5B5A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M5.33333 3.33301V7.99967H10" stroke="#5B5A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M12.346 21V13.542L10.72 14.526V13.332L12.346 12.36H13.432V21H12.346ZM18.271 21.18C17.827 21.18 17.413 21.088 17.029 20.904C16.649 20.72 16.323 20.468 16.051 20.148C15.783 19.824 15.591 19.452 15.475 19.032L16.501 18.756C16.573 19.04 16.701 19.286 16.885 19.494C17.069 19.698 17.283 19.858 17.527 19.974C17.775 20.086 18.033 20.142 18.301 20.142C18.653 20.142 18.969 20.058 19.249 19.89C19.533 19.718 19.757 19.492 19.921 19.212C20.085 18.928 20.167 18.618 20.167 18.282C20.167 17.934 20.081 17.62 19.909 17.34C19.741 17.056 19.515 16.832 19.231 16.668C18.947 16.504 18.637 16.422 18.301 16.422C17.921 16.422 17.595 16.502 17.323 16.662C17.055 16.818 16.843 17.01 16.687 17.238L15.739 16.878L16.003 12.36H20.641V13.374H16.519L16.993 12.93L16.771 16.548L16.537 16.242C16.777 15.986 17.063 15.788 17.395 15.648C17.731 15.508 18.073 15.438 18.421 15.438C18.957 15.438 19.437 15.564 19.861 15.816C20.285 16.064 20.621 16.404 20.869 16.836C21.117 17.264 21.241 17.746 21.241 18.282C21.241 18.814 21.105 19.3 20.833 19.74C20.561 20.176 20.199 20.526 19.747 20.79C19.299 21.05 18.807 21.18 18.271 21.18Z" fill="#5B5A5A" />
                                                    </svg>
                                                </button>
                                                <button className="play_pause_btn" onClick={(e) => {
                                                    e.stopPropagation();
                                                    handlePlayPause();
                                                }}>
                                                    <img
                                                        src={
                                                            playing
                                                                ? "/assets/images/pause-white-icon.svg"
                                                                : "/assets/images/play-white-icon.svg"
                                                        }
                                                        alt="PlayPause"
                                                    />
                                                </button>
                                                <button className="play_forward_btn" onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleForward();
                                                }}>
                                                    <svg width={32} height={32} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M29.3327 16.0003C29.3327 23.3641 23.3631 29.3337 15.9993 29.3337C8.63555 29.3337 2.66602 23.3641 2.66602 16.0003C2.66602 8.63653 8.63555 2.66699 15.9993 2.66699C20.0544 2.66699 23.6867 4.47722 26.1321 7.33366" stroke="#5B5A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M26.6667 3.33301V7.99967H22" stroke="#5B5A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M12.346 21V13.542L10.72 14.526V13.332L12.346 12.36H13.432V21H12.346ZM18.271 21.18C17.827 21.18 17.413 21.088 17.029 20.904C16.649 20.72 16.323 20.468 16.051 20.148C15.783 19.824 15.591 19.452 15.475 19.032L16.501 18.756C16.573 19.04 16.701 19.286 16.885 19.494C17.069 19.698 17.283 19.858 17.527 19.974C17.775 20.086 18.033 20.142 18.301 20.142C18.653 20.142 18.969 20.058 19.249 19.89C19.533 19.718 19.757 19.492 19.921 19.212C20.085 18.928 20.167 18.618 20.167 18.282C20.167 17.934 20.081 17.62 19.909 17.34C19.741 17.056 19.515 16.832 19.231 16.668C18.947 16.504 18.637 16.422 18.301 16.422C17.921 16.422 17.595 16.502 17.323 16.662C17.055 16.818 16.843 17.01 16.687 17.238L15.739 16.878L16.003 12.36H20.641V13.374H16.519L16.993 12.93L16.771 16.548L16.537 16.242C16.777 15.986 17.063 15.788 17.395 15.648C17.731 15.508 18.073 15.438 18.421 15.438C18.957 15.438 19.437 15.564 19.861 15.816C20.285 16.064 20.621 16.404 20.869 16.836C21.117 17.264 21.241 17.746 21.241 18.282C21.241 18.814 21.105 19.3 20.833 19.74C20.561 20.176 20.199 20.526 19.747 20.79C19.299 21.05 18.807 21.18 18.271 21.18Z" fill="#5B5A5A"></path>
                                                    </svg>
                                                </button>

                                                {/* <button className="suffle_btn common_icon_box border-0 primary-lgt-bg">
                                                <img src="assets/images/suffle.svg" alt="suffle" />
                                            </button> */}
                                            </div>
                                        </div>

                                        // <div className="flash_audio_preview py-5">
                                        //     <div className="ap_btn_blk d-flex justify-content-center gap-3">

                                        //         {/* Play / Pause */}
                                        //         <button
                                        //             className="play_pause_btn common_icon_box primary-lgt-bg border-0"
                                        //             onClick={handlePlayPause}
                                        //             disabled={!audioUrl}
                                        //         >
                                        //             {playing ? "Pause" : "Play"}
                                        //         </button>

                                        //     </div>

                                        // </div>
                                    }
                                </div>
                            </div>
                        </div >
                    </div >
                );
            }

            default:
                return null
        }
    };


    useEffect(() => {
        if (id) {
            dispatch(GetFlashCardDetailApi(id))
        }
    }, [id])

    // useEffect(() => {
    //     if (sortedFlashcards.length > 0) {
    //         swiperRef.current = new Swiper(".flashcard-slider", {
    //             slidesPerView: 1,
    //             spaceBetween: 20,

    //             navigation: {
    //                 nextEl: ".swiper-button-next",
    //                 prevEl: ".swiper-button-prev",
    //             },

    //             pagination: {
    //                 el: ".swiper-pagination-progress",
    //                 type: "progressbar",
    //             },

    //             on: {
    //                 init(swiper: any) {
    //                     updateFraction(swiper);
    //                 },
    //                 slideChange(swiper: any) {
    //                     updateFraction(swiper);

    //                     Object.values(audioRefs.current).forEach((audio) => {
    //                         audio.pause();
    //                     });

    //                     setIsPlaying({});
    //                 },
    //             },
    //         });

    //         function updateFraction(swiper: any) {
    //             const fractionEl = document.querySelector(
    //                 ".swiper-pagination-fraction"
    //             );

    //             if (fractionEl) {
    //                 const totalSlides = swiper.slides.length; // includes end slide
    //                 fractionEl.innerHTML = `${swiper.realIndex + 1} / ${totalSlides}`;
    //             }
    //         }

    //         return () => {
    //             swiperRef.current?.destroy(true, true);
    //             swiperRef.current = null;
    //         }
    //     }
    // }, [sortedFlashcards]);

    useEffect(() => {
        if (sortedFlashcards.length > 0) {

            if (swiperRef.current) {
                swiperRef.current.destroy(true, true);
            }

            swiperRef.current = new Swiper(".flashcard-slider", {
                slidesPerView: 1,
                spaceBetween: 20,

                navigation: {
                    nextEl: ".swiper-button-next",
                    prevEl: ".swiper-button-prev",
                },

                pagination: {
                    el: ".swiper-pagination-progress",
                    type: "progressbar",
                },

                on: {
                    init(swiper: any) {
                        updateFraction(swiper);
                    },

                    slideChange(swiper: any) {
                        updateFraction(swiper);

                        Object.values(audioRefs.current).forEach((audio) => {
                            audio.pause();
                        });

                        setIsPlaying({});
                    },
                },
            });

            function updateFraction(swiper: any) {
                const fractionEl = document.querySelector(".swiper-pagination-fraction");

                if (fractionEl) {
                    const totalSlides = swiper.slides.length;
                    fractionEl.innerHTML = `${swiper.realIndex + 1} / ${totalSlides}`;
                }
            }

            return () => {
                swiperRef.current?.destroy(true, true);
                swiperRef.current = null;
            };
        }
    }, [sortedFlashcards]);

    useEffect(() => {
        connect()

        return () => {
            disconnect()
        }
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
                                        <li className="breadcrumb-item"><Link href="/dashboard/flash-cards">Flashcard</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Create Flashcard Set</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>{response?.data?.title} {response?.data?.created_at.split(',').slice(0, 2).join(',')}</h1>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="collapsible_wrapper">
                            <div className="slider_collapsible_div">
                                <div className="common-outer-card position-relative">
                                    <div className="common_card_wrapper position-relative">
                                        <div className="swiper_progress_fraction">
                                            <div className="swiper-pagination swiper-pagination-progress" />
                                            <div className="swiper-pagination swiper-pagination-fraction" />
                                        </div>
                                        <div className="swiper flashcard-slider">
                                            <div className="swiper-wrapper">
                                                {/* Slides */}

                                                {sortedFlashcards.map((card, index) => renderSlide(card))}
                                                <div className="swiper-slide">
                                                    <div className="common-inner-card p-20">
                                                        <div className="flash_slide_content">
                                                            <div className="hstack justify-content-between gap-3 mb-1">
                                                                <h3 className="fs-6 fw-medium text-clr mb-0">Term</h3>
                                                                {/* <div className="bookmark_div">
                                                                    <input
                                                                        type="checkbox"
                                                                        name="bookmark"
                                                                        className="d-none"
                                                                        id="bookmark_end"
                                                                    />
                                                                    <label htmlFor="bookmark_end" className="bookmark_label">
                                                                        <svg width={29} height={27} viewBox="0 0 29 27" fill="none">
                                                                            <path
                                                                                d="M13.4524 1.14319C13.5108 1.02514..."
                                                                                stroke="black"
                                                                                strokeWidth="1.5"
                                                                                strokeLinecap="round"
                                                                                strokeLinejoin="round"
                                                                            />
                                                                        </svg>
                                                                    </label>
                                                                </div> */}
                                                            </div>
                                                        </div>

                                                        <div className="flash_slide_content">
                                                            <h2 className="fs-4 fw-medium heading-clr text-center mb-0">
                                                                You reached the end of this set!
                                                            </h2>

                                                            <div className="hstack justify-content-center gap-3 mt-4">
                                                                <button className="for_btn_icon bg_primary_outline_btn" onClick={() => {
                                                                    router.push("/dashboard/flash-cards")
                                                                }}>
                                                                    Return to home
                                                                </button>
                                                                <button
                                                                    className="for_btn_icon primary-btn"
                                                                    // onClick={() => swiperRef.current?.slideTo(0)}
                                                                    onClick={() => handleRestart()}
                                                                >
                                                                    Restart
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="pagination_slider flashcard_pagination_btns_blk hstack justify-content-center gap-2 position-relative mt-4">
                                            <div className="swiper-button-prev" />
                                            <div className="swiper-button-next" />
                                        </div>
                                    </div>
                                </div>
                                {/* <div className="hstack justify-content-center gap-3 mt-0">
                                    <button className="white-outline-btn text-clr"><i className="hgi hgi-stroke hgi-shuffle fs-5" /> Shuffle</button>
                                    <button className="white-outline-btn text-clr"><i className="hgi hgi-stroke hgi-star fs-5" /> Saved Bookmark</button>
                                </div> */}
                            </div>
                            {/* AI chat */}
                            <AiChatWrapper
                                sessionId={sessionId}
                                messages={messages}
                                sendMessage={sendMessage}
                                type={'flashcards'}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}