"use client"

import { AudioRecapValidationErrors } from "@/src/app/interfaces/Interfaces";
import { IMAGE_URL } from "@/src/lib/api";
import { GenerateAudioRecapAPI } from "@/src/redux/actions/audio-recap/GenerateAudioRecapAction";
import { GetConfigurationDataApi } from "@/src/redux/actions/audio-recap/GetConfigurationDataAction";
import { generateAudioRecapStateReset } from "@/src/redux/slices/audio-recap/GenerateAudioRecap";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useMaterialStore } from "@/src/zustand/store";
import Link from "next/link"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

export default function Page() {
    const dispatch = useDispatch<AppDispatch>()
    const router = useRouter();
    const { selectedLibraryId, selectedFolderId, setSelectedFolder } = useLibraryStore()
    const { materialId, clearMaterialId, fromPath, clearFromPath, audio_topic, theme, webSearch, clearAudioTopic, clearTheme, clearWebSearch, setGeneratedRecap } = useMaterialStore()
    const [configuration, setConfiguration] = useState('');
    const [title, setTitle] = useState('');
    const [topic, setTopic] = useState('');
    const [length, setLength] = useState('');
    const [lengthToShow, setLengthToShow] = useState('');
    const [type, setType] = useState('');
    const [typeToShow, setTypeToShow] = useState('')
    const [languageToShow, setLanguageToShow] = useState('');
    const [voice, setVoice] = useState('');
    const [voice1, setVoice1] = useState('');
    const [voice2, setVoice2] = useState('');
    const [voice1ToShow, setVoice1ToShow] = useState('');
    const [voice2ToShow, setVoice2ToShow] = useState('');
    const [language, setLanguage] = useState('');
    const { response, error, loading } = useSelector((state: RootState) => state.getConfigurationData)
    const { response: generateAudioRecapResponse, error: generateAudioRecapError, loading: generateAudioRecapLoading } = useSelector((state: RootState) => state.generateAudioRecap)

    const { response: profileResponse } = useSelector((state: RootState) => state.userProfile)

    const [validationErrors, setValidationErrors] = useState<AudioRecapValidationErrors>({});

    console.log(materialId, "materialId")

    const validateForm = () => {
        const newErrors: AudioRecapValidationErrors = {};

        if (!title) {
            newErrors.title = 'Title is required';
        }
        if (!topic) {
            newErrors.topic = 'Topic is required';
        }
        if (!type) {
            newErrors.type = 'Type is required';
        }
        if (!length) {
            newErrors.length = 'Length is required';
        }

        if (!language) {
            newErrors.language = 'Language is required';
        }
        if (typeToShow === 'Podcast' && !configuration) {
            newErrors.configuration = 'Configuration is required';
        }

        // Voice validation logic
        if (typeToShow === 'Podcast' && configuration === 'multiple') {
            if (!voice1) newErrors.voice1 = 'Voice 1 is required';
            if (!voice2) newErrors.voice2 = 'Voice 2 is required';
        } else if (typeToShow !== 'Podcast' && typeToShow !== 'Music') {
            // Only require the single voice select for other types
            if (!voice) newErrors.voice = 'Voice is required';
        }
        setValidationErrors(newErrors);

        return Object.keys(newErrors).length === 0; // returns true if no errors
    };

    const getRecapIconClass = (name: string) => {
        switch (name) {
            case "Summary":
                return "hgi-dashboard-square-01";
            case "Lecture":
                return "hgi-file-02";
            case "Podcast":
                return "hgi-podcast";
            case "Audio Book":
                return "hgi-audio-book-01";
            case "Music":
                return "hgi-podcast";
            default:
                return "hgi-file-02";
        }
    };

    const handleGenerate = async () => {
        try {
            console.log("Generate clicked");
            if (!validateForm()) {
                console.log("Validation failed", validationErrors);
                return;
            }

            // Determine voice
            const voiceToSend = (typeToShow === 'Podcast' && configuration === 'multiple') ? voice1 : voice;
            const folderId = localStorage.getItem("selectedFolderId");
            // Build payload dynamically
            const payload: any = {};
            if (selectedLibraryId) payload.library = selectedLibraryId;
            if (title) payload.title = title;
            if (topic) payload.focus_topic = topic;
            if (type) payload.type = type;
            if (folderId) payload.folder = folderId
            if (language) payload.language = language;
            if (voiceToSend) payload.voice = voiceToSend;
            if (length) payload.length = length;
            if (materialId) payload.material = materialId;
            if (typeToShow === 'Podcast' && voice2) payload.podcast_voice = voice2;
            if (audio_topic) payload.topic = audio_topic;
            if (theme) payload.theme = theme;
            if (webSearch) payload.is_web_search = webSearch;

            if (selectedFolderId) payload.folder = selectedFolderId

            if (!materialId && fromPath === 'step-one') {
                toast.error('please select material first');
                router.push('/dashboard/audio-recap/generate-audio-recap/step-one');
                return
            }
            if (!topic && fromPath === 'topic') {
                toast.error('please add topic first');
                router.push('/dashboard/audio-recap/generate-audio-recap/topics');
                return
            }

            await dispatch(GenerateAudioRecapAPI(payload));
        } catch (error: any) {
            toast.error(error?.detail)
        }
    }

    useEffect(() => {
        dispatch(GetConfigurationDataApi())
    }, [])

    useEffect(() => {
        if (generateAudioRecapResponse) {
            toast.success(generateAudioRecapResponse?.detail);
            dispatch(generateAudioRecapStateReset());
            setTitle('');
            setTopic('');
            setLength('');
            setType('');
            setTypeToShow('');
            setVoice('');
            setConfiguration('');
            setLengthToShow('')
            setLanguageToShow('');
            setVoice1ToShow('');
            setVoice2ToShow('');
            setVoice1('');
            setVoice2('')
            clearMaterialId()
            clearFromPath()
            clearAudioTopic();
            clearTheme();
            clearWebSearch()
            setGeneratedRecap(generateAudioRecapResponse?.data)
            // router.push(`/dashboard/audio-recap/media-summary/${generateAudioRecapResponse?.data?.id}`)
            if (selectedFolderId) {
                router.push(`/dashboard/audio-recap/folder-detail/${selectedFolderId}`)
            } else {
                router.push(`/dashboard/audio-recap`)
            }
        }
    }, [generateAudioRecapResponse])

    useEffect(() => {
        if (generateAudioRecapError) {
            toast.error(generateAudioRecapError?.data);
            dispatch(generateAudioRecapStateReset());
        }
    }, [generateAudioRecapError])

    useEffect(() => {
        setSelectedFolder(null)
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
                                <Link href="/dashboard/audio-recap" className="for_btn_icon bg_primary_outline_btn"><i className="hgi hgi-stroke hgi-cancel-circle" /> Exit</Link>
                            </div>
                        </div>
                        {
                            loading ? (
                                // Show loading spinner while data is being fetched
                                <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                                    <PulseLoader size={25} color="#ff7427" />
                                </div >
                            ) : error ? (
                                // Display error message if there is an issue fetching data
                                <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center'>
                                    <p className='text-danger'>Something went wrong</p>
                                </div>
                            ) :
                                <div className="common_card_wrapper">
                                    <div className="row row-cols-1 row-cols-md-2 g-2 g-sm-4">
                                        <div className="col">
                                            <div className="common-outer-card position-relative p-0 vstack justify-content-between h-100">
                                                <div className="steps_box">
                                                    <div className="mb-20">
                                                        <p className="text-clr fw-medium mb-12">Step <span className="text-primary">3</span> of 3</p>
                                                        <h2 className="fs-5 fw-semibold heading-clr mb-1">Customize your Audio Recap</h2>
                                                        <p className="text-clr fw-medium mb-0">Choose how you want your audio recap to sound</p>
                                                    </div>
                                                    <div className="common_card_wrapper">
                                                        <div className=''>
                                                            <div className="form_field">
                                                                <label htmlFor="name">Title your Audio Recap</label>
                                                                <div className="input_field">
                                                                    <input type="text" className="form-control" name="Title your Audio Recap" placeholder="e.g., Complete Chapter 5 Review" value={title} onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (value.length === 1 && value === ' ') return;
                                                                        setTitle(value);
                                                                        if (validationErrors.title) {
                                                                            setValidationErrors(prev => ({ ...prev, title: undefined }));
                                                                        }
                                                                    }} />
                                                                </div>
                                                                <span className={`error ${validationErrors.title}?'d-block':'d-none`}>{validationErrors.title}</span>
                                                            </div>
                                                            <div className="form_field">
                                                                <label htmlFor="name">Focus Topic</label>
                                                                <div className="input_field">
                                                                    <input type="text" className="form-control" name="Focus Topic" placeholder="e.g., Key concepts" value={topic} onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (value.length === 1 && value === ' ') return;
                                                                        setTopic(value);
                                                                        if (validationErrors.topic) {
                                                                            setValidationErrors(prev => ({ ...prev, topic: undefined }));
                                                                        }
                                                                    }} />
                                                                </div>
                                                                <span className="text-clr fs-14 fw-medium d-block mt-2">Specify what the audio recap should focus on from your materials</span>
                                                                <span className={`error ${validationErrors.topic}?'d-block':'d-none`}>{validationErrors.topic}</span>
                                                            </div>
                                                            <div className="form_field">
                                                                <label htmlFor="RecapLength">Recap Type</label>
                                                                <div className="icon_text_bg_check_wrapper">
                                                                    {/* {[
                                                                        { id: 'summary_RTYP', title: 'Summary', desc: 'Summarize the material into a digestible Audio Recap.', icon: 'hgi-dashboard-square-01' },
                                                                        { id: 'lecture_RTYP', title: 'Lecture', desc: 'Turns your material into a Lecture Audio Recap.', icon: 'hgi-file-02' },
                                                                        { id: 'podcast_RTYP', title: 'Podcast', desc: 'Turns your material into a Podcast Audio Recap.', icon: 'hgi-podcast' },
                                                                        { id: 'audioBook_RTYP', title: 'Audio Book', desc: 'Turns your material into a Audio Book Audio Recap.', icon: 'hgi-audio-book-01' },
                                                                        { id: 'music_RTYP', title: 'Music', desc: 'Generate music with vocals based on your materials.', icon: 'hgi-podcast' }
                                                                    ].map((option) => { */}
                                                                    {response?.data?.recap_types?.map((option) => {
                                                                        const isSelected = type === option.id;
                                                                        return (
                                                                            <div className="icon_text_bg_check_item" key={option.id}>
                                                                                <input
                                                                                    type="radio"
                                                                                    name="recapType"
                                                                                    className="d-none"
                                                                                    id={option.id}
                                                                                    value={option.id}
                                                                                    checked={isSelected}
                                                                                    onChange={() => {
                                                                                        setType(option.id);
                                                                                        setTypeToShow(option.name)
                                                                                        if (validationErrors.type) {
                                                                                            setValidationErrors(prev => ({ ...prev, type: undefined }));
                                                                                        }
                                                                                    }}
                                                                                />
                                                                                <label
                                                                                    htmlFor={option.id}
                                                                                    className={`checkbox_card common_lgt_primary_card justify-content-start flex-row mw-100 p-3 mb-0 ${isSelected ? 'active' : ''}`}
                                                                                >
                                                                                    <span className="common_icon_box bg-white">
                                                                                        <i className={`hgi hgi-stroke ${getRecapIconClass(option.name)} text-primary fs-4`} />
                                                                                    </span>
                                                                                    <div>
                                                                                        <h3 className="fs-6 fw-medium heading-clr mb-0">{option.name}</h3>
                                                                                        <p className="fs-14 text-clr mb-0">{option.description}</p>
                                                                                    </div>
                                                                                </label>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                                <span className={`error ${validationErrors.type ? 'd-block' : 'd-none'}`}>{validationErrors.type}</span>
                                                            </div>
                                                            <div className="form_field">
                                                                <label htmlFor="RecapLength">Recap Length</label>
                                                                <div className="wtline_check_list hstack recap_length">
                                                                    {/* {['Short', 'Medium', 'Long', 'Extended', 'Complete', 'Ultra'].map((option) => ( */}
                                                                    {
                                                                        typeToShow === 'Music' ? response?.data?.music_durations?.map((option) => {
                                                                            return (
                                                                                <div className="wtline_check" key={option.id}>
                                                                                    <input
                                                                                        type="radio"
                                                                                        name="recapLength"
                                                                                        className="d-none"
                                                                                        id={option.id}
                                                                                        value={option.duration}
                                                                                        checked={length === `${String(option.duration)} ${option.unit}`}
                                                                                        onChange={() => {
                                                                                            setLength(`${String(option.duration)} ${option.unit}`);
                                                                                            setLengthToShow(`${String(option.duration)} ${option.unit}`)

                                                                                            if (validationErrors.length) {
                                                                                                setValidationErrors(prev => ({ ...prev, length: undefined }));
                                                                                            }
                                                                                        }}
                                                                                    />
                                                                                    <label
                                                                                        htmlFor={option.id}
                                                                                        className={`primary-lgt-bg ${length === `${String(option.duration)} ${option.unit}` ? 'active' : ''}`}
                                                                                    >
                                                                                        {option.duration} {option.unit}
                                                                                    </label>
                                                                                </div>
                                                                            )
                                                                        }) : response?.data?.audio_durations.map((option) => (
                                                                            <div className="wtline_check" key={option.id}>
                                                                                <input
                                                                                    type="radio"
                                                                                    name="recapLength"
                                                                                    className="d-none"
                                                                                    id={option.id}
                                                                                    value={option.duration}
                                                                                    checked={length === option.duration}
                                                                                    onChange={() => {
                                                                                        setLength(option.duration);
                                                                                        setLengthToShow(option.duration)
                                                                                        if (validationErrors.length) {
                                                                                            setValidationErrors(prev => ({ ...prev, length: undefined }));
                                                                                        }
                                                                                    }}
                                                                                />
                                                                                <label
                                                                                    htmlFor={option.id}
                                                                                    className={`primary-lgt-bg ${length === option.duration ? 'active' : ''}`}
                                                                                >
                                                                                    {option.duration}
                                                                                </label>
                                                                            </div>
                                                                        ))
                                                                    }
                                                                    {validationErrors.length && (
                                                                        <span className="text-danger fs-14 mt-1">{validationErrors.length}</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            {
                                                                typeToShow === 'Podcast' &&
                                                                <div className="form_field">
                                                                    <label htmlFor="configuration">Voice Configuration</label>
                                                                    <div className="input_field">
                                                                        <select
                                                                            className="form-select"
                                                                            value={configuration}
                                                                            onChange={(e) => {
                                                                                setConfiguration(e.target.value);

                                                                                // Clear validation error when user selects a value
                                                                                if (validationErrors.configuration) {
                                                                                    setValidationErrors(prev => ({ ...prev, configuration: undefined }));
                                                                                }
                                                                            }}
                                                                        >
                                                                            <option value="">Select</option>
                                                                            <option value="single">Single</option>
                                                                            <option value="multiple">Multiple</option>
                                                                        </select>
                                                                    </div>

                                                                    <span className={`error ${validationErrors.configuration ? 'd-block' : 'd-none'}`}>{validationErrors.configuration}</span>
                                                                </div>
                                                            }


                                                            {typeToShow !== 'Podcast' && typeToShow !== 'Music' && <div className="form_field">
                                                                <label htmlFor="name">Voice</label>
                                                                <div className="input_field">
                                                                    <select className="form-select" value={voice}
                                                                        onChange={(e) => {
                                                                            setVoice(e.target.value);

                                                                            // Clear validation error when user selects a value
                                                                            if (validationErrors.voice) {
                                                                                setValidationErrors(prev => ({ ...prev, voice: undefined }));
                                                                            }
                                                                        }}>
                                                                        <option value="">Select</option>
                                                                        {response?.data?.audio_voices?.map((v, index) => {
                                                                            return (
                                                                                <option value={v.id} key={index}>{v.name}</option>
                                                                            )
                                                                        })}
                                                                    </select>
                                                                </div>
                                                                <span className={`error ${validationErrors.voice ? 'd-block' : 'd-none'}`}>{validationErrors.voice}</span>
                                                            </div>}

                                                            <div className="form_field">
                                                                <label htmlFor="name">What language would you like your audio recap to be in?</label>
                                                                <div className="input_field">
                                                                    <select className="form-select" value={language}
                                                                        onChange={(e) => {
                                                                            const selectedCode = e.target.value;

                                                                            setLanguage(selectedCode);

                                                                            const selectedLanguage = response?.data?.languages?.find(
                                                                                (l) => l.code === selectedCode
                                                                            );

                                                                            console.log(selectedLanguage, "selected");

                                                                            setLanguageToShow(selectedLanguage?.label ?? "");

                                                                            // Clear validation error when user selects a value
                                                                            if (validationErrors.language) {
                                                                                setValidationErrors(prev => ({ ...prev, language: undefined }));
                                                                            }
                                                                        }}>
                                                                        <option value="">Select</option>
                                                                        {
                                                                            response?.data?.languages?.map((l, index) => {
                                                                                return (
                                                                                    <option value={l.code} key={index}>{l.label}</option>
                                                                                )
                                                                            })
                                                                        }
                                                                    </select>
                                                                </div>
                                                                <span className={`error ${validationErrors.language ? 'd-block' : 'd-none'}`}>{validationErrors.language}</span>
                                                            </div>
                                                            {configuration !== '' &&
                                                                <div className="form_field hstack gap-3">
                                                                    {
                                                                        configuration === 'single' && (typeToShow === 'Podcast') ?
                                                                            <div className="flex-grow-1">
                                                                                <label htmlFor="name">Voice 1</label>
                                                                                <div className="input_field">
                                                                                    <select className="form-select" value={voice1}
                                                                                        onChange={(e) => {
                                                                                            setVoice1(e.target.value);
                                                                                            const selectedVoice = e.target.value
                                                                                            const result = response?.data?.audio_voices?.find(
                                                                                                (l) => l.id === selectedVoice
                                                                                            );

                                                                                            setVoice1ToShow(result?.name || '')
                                                                                            if (validationErrors.voice1) {
                                                                                                setValidationErrors(prev => ({ ...prev, voice1: undefined }));
                                                                                            }
                                                                                        }}>
                                                                                        <option value="">Select</option>
                                                                                        {response?.data?.audio_voices?.map((v, index) => {
                                                                                            return (
                                                                                                <option value={v.id} key={index}>{v.name}</option>
                                                                                            )
                                                                                        })}
                                                                                    </select>
                                                                                </div>
                                                                                <span className={`error ${validationErrors.voice1 ? 'd-block' : 'd-none'}`}>{validationErrors.voice1}</span>
                                                                            </div>
                                                                            : configuration === 'multiple' && (typeToShow === 'Podcast') ?
                                                                                <>
                                                                                    <div className="flex-grow-1">
                                                                                        <label htmlFor="name">Voice 1</label>
                                                                                        <div className="input_field">
                                                                                            <select className="form-select" value={voice1}
                                                                                                onChange={(e) => {
                                                                                                    setVoice1(e.target.value);
                                                                                                    const selectedVoice = e.target.value
                                                                                                    const result = response?.data?.audio_voices?.find(
                                                                                                        (l) => l.id === selectedVoice
                                                                                                    );

                                                                                                    setVoice1ToShow(result?.name || '')
                                                                                                    if (e.target.value === voice2) {
                                                                                                        setValidationErrors(prev => ({
                                                                                                            ...prev,
                                                                                                            voice1: "Voice 1 must be different from Voice 2",
                                                                                                        }));
                                                                                                        return;
                                                                                                    }
                                                                                                    if (validationErrors.voice1) {
                                                                                                        setValidationErrors(prev => ({ ...prev, voice1: undefined }));
                                                                                                    }
                                                                                                }}>
                                                                                                <option value="">Select</option>
                                                                                                {response?.data?.audio_voices?.map((v, index) => {
                                                                                                    return (
                                                                                                        <option value={v.id} key={index}>{v.name}</option>
                                                                                                    )
                                                                                                })}
                                                                                            </select>
                                                                                        </div>
                                                                                        <span className={`error ${validationErrors.voice1 ? 'd-block' : 'd-none'}`}>{validationErrors.voice1}</span>
                                                                                    </div>
                                                                                    <div className="flex-grow-1">
                                                                                        <label htmlFor="name">Voice 2</label>
                                                                                        <div className="input_field">
                                                                                            <select className="form-select" value={voice2}
                                                                                                onChange={(e) => {
                                                                                                    setVoice2(e.target.value);
                                                                                                    const selectedVoice = e.target.value
                                                                                                    const result = response?.data?.audio_voices?.find(
                                                                                                        (l) => l.id === selectedVoice
                                                                                                    );

                                                                                                    setVoice2ToShow(result?.name || '')
                                                                                                    if (e.target.value === voice1) {
                                                                                                        setValidationErrors(prev => ({
                                                                                                            ...prev,
                                                                                                            voice2: "Voice 2 must be different from Voice 1",
                                                                                                        }));
                                                                                                        return;
                                                                                                    }
                                                                                                    if (validationErrors.voice2) {
                                                                                                        setValidationErrors(prev => ({ ...prev, voice2: undefined }));
                                                                                                    }
                                                                                                }}>
                                                                                                <option value="">Select</option>
                                                                                                {response?.data?.audio_voices?.map((v, index) => {
                                                                                                    return (
                                                                                                        <option value={v.id} key={index}>{v.name}</option>
                                                                                                    )
                                                                                                })}
                                                                                            </select>
                                                                                        </div>
                                                                                        <span className={`error ${validationErrors.voice2 ? 'd-block' : 'd-none'}`}>{validationErrors.voice2}</span>
                                                                                    </div>
                                                                                </>
                                                                                : ''
                                                                    }
                                                                </div>
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="steps_box_action main_action_blk hstack justify-content-between mt-0">
                                                    <Link href={
                                                        fromPath === 'step-one'
                                                            ? '/dashboard/audio-recap/generate-audio-recap/step-one'
                                                            : '/dashboard/audio-recap/generate-audio-recap/topics'
                                                    } className="bg_primary_outline_btn fw-medium px-md-4">Back</Link>
                                                    <button className="primary-btn fw-medium px-md-4" onClick={() => { handleGenerate() }}>{generateAudioRecapLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Generate Audio Recap'}</button>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col">
                                            <div className="common-outer-card position-relative w-100 sher_ki_taqat">
                                                <div className="audio_recap_detail common-inner-card p-3">
                                                    <div className="audio_recap_header hstack gap-2">
                                                        <span className="ar_top_img">
                                                            <img src="/assets/images/tiger-3.png" alt="tiger" />
                                                        </span>
                                                        <div>
                                                            <h3 className="fs-5 fw-semibold heading-clr mb-0">{title}</h3>
                                                            <div className="hstack gap-2 mt-1">
                                                                <span className="your_img">
                                                                    <img src={profileResponse?.profile_pic ? profileResponse?.profile_pic : '/assets/images/user-profile.png'} alt='' />
                                                                </span>
                                                                <span className="fs-6 fw-medium text-clr">{profileResponse?.name || 'You'}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="audio_recap_info">
                                                        <div className="audio_recap_info_item hstack justify-content-between flex-wrap gap-2">
                                                            <h4 className="fs-6 fw-semibold heading-clr mb-0">Language</h4>
                                                            <div className="info_tile hstack flex-wrap gap-2">
                                                                {
                                                                    languageToShow && language &&
                                                                    < span className="ar_card_info_tile primary-lgt-bg fs-6 fw-medium heading-clr">{languageToShow}</span>
                                                                }
                                                            </div>
                                                        </div>
                                                        <div className="audio_recap_info_item hstack justify-content-between flex-wrap gap-2">
                                                            <h4 className="fs-6 fw-semibold heading-clr mb-0">Length</h4>
                                                            <div className="info_tile hstack flex-wrap gap-2">
                                                                {
                                                                    length && lengthToShow &&
                                                                    < span className="ar_card_info_tile primary-lgt-bg fs-6 fw-medium heading-clr">{lengthToShow}</span>
                                                                }
                                                            </div>
                                                        </div>
                                                        <div className="audio_recap_info_item hstack justify-content-between flex-wrap gap-2">
                                                            <h4 className="fs-6 fw-semibold heading-clr mb-0">Type</h4>
                                                            <div className="info_tile hstack flex-wrap gap-2">
                                                                {
                                                                    typeToShow && type &&

                                                                    <span className="ar_card_info_tile primary-lgt-bg fs-6 fw-medium heading-clr" style={{ padding: 6, borderRadius: 24 }}>

                                                                        <span className="hstack justify-content-start flex-row mw-100 mb-0 gap-2">
                                                                            <span className="common_icon_box bg-white" style={{ borderRadius: 16 }}>
                                                                                <i className="hgi hgi-stroke hgi-dashboard-square-01 text-primary fs-4" />
                                                                            </span>

                                                                            <span>
                                                                                <h3 className="fs-6 fw-medium heading-clr mb-0">{typeToShow}</h3>
                                                                                {/* <p className="fs-14 text-clr mb-0">Single Narrative</p> */}
                                                                            </span>
                                                                        </span>
                                                                    </span>
                                                                }
                                                            </div>
                                                        </div>
                                                        {
                                                            typeToShow === 'Podcast' &&
                                                            <div className="audio_recap_info_item hstack justify-content-between flex-wrap gap-2">
                                                                <h4 className="fs-6 fw-semibold heading-clr mb-0">Speaker</h4>

                                                                <div className="info_tile hstack flex-wrap gap-2">

                                                                    {
                                                                        configuration === 'single' && (typeToShow === 'Podcast') ?
                                                                            <span className="ar_card_info_tile primary-lgt-bg fs-6 fw-medium heading-clr">{voice1ToShow}</span>
                                                                            :
                                                                            configuration === 'multiple' && (typeToShow === 'Podcast') ?
                                                                                <>
                                                                                    <span className="ar_card_info_tile primary-lgt-bg fs-6 fw-medium heading-clr">{voice1ToShow}</span>
                                                                                    <span className="ar_card_info_tile primary-lgt-bg fs-6 fw-medium heading-clr">{voice2ToShow}</span>
                                                                                </>
                                                                                : ''
                                                                    }
                                                                </div>
                                                            </div>
                                                        }

                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                        }
                    </div>
                </div>
            </div>
        </section >
    )
}