"use client"

import ContentEditor from "@/src/components/ContentEditor"
import UserQRCode from "@/src/components/QRCode"
import { GetQRImagesApi } from "@/src/redux/actions/essay-grading/GetQRImagesAction"
import { AppDispatch, RootState } from "@/src/redux/store"
import { useAssignmentStore } from "@/src/zustand/useAssignmentStore"
import { error } from "console"
import { set } from "lodash"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChangeEvent, use, useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "react-toastify"

export default function Page() {
    const router = useRouter()
    const dispatch = useDispatch<AppDispatch>()
    const [user, setUser] = useState<any>(null)
    const { setFile, uploadedFile, clearFile, reset, qrImageUrl, setQrImageUrl, editorContent, setEditorContent } = useAssignmentStore()
    const [isDragging, setIsDragging] = useState(false)
    const [stopPolling, setStopPolling] = useState(false)

    // const [images, setImages] = useState<any>(null)

    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    const { response, loading, error } = useSelector((state: RootState) => state.getQRImages)

    // Allowed file types: PDF, DOCX, PPT, PPTX, and Images
    const allowedTypes = ".pdf,.docx,.doc,.ppt,.pptx,image/*"

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0]
            // Basic validation for drag and drop
            const isImage = file.type.startsWith('image/')
            const isDoc = /\.(pdf|docx|doc|ppt|pptx)$/i.test(file.name)

            if (isImage || isDoc) {
                setFile(file)
            } else {
                toast.error("Invalid file type. Please upload PDF, Word, PPT, or Images.")
            }
        }
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = () => {
        setIsDragging(false)
    }

    const handleNext = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        const plainText = editorContent?.replace(/<(.|\n)*?>/g, "").trim() || ""
        const isEditorValid = plainText.length >= 200
        if (uploadedFile || qrImageUrl || isEditorValid) {
            router.push("/dashboard/essay-grading/new-assignment/step-three")
        } else if (editorContent && !isEditorValid) {
            toast.error(
                "Please enter at least 200 characters in the essay text before proceeding."
            )
        } else {
            toast.error("Please upload a file or enter essay text before proceeding to the next step.")
        }
    }

    const fetchImages = async () => {
        try {
            await dispatch(GetQRImagesApi(user?.id))
        } catch (error) {
            console.error("Error fetching images", error)
        }
    }

    // Generate a preview URL whenever the uploadedFile changes
    useEffect(() => {
        if (uploadedFile && uploadedFile.type.startsWith('image/')) {
            const url = URL.createObjectURL(uploadedFile)
            setPreviewUrl(url)
            return () => URL.revokeObjectURL(url) // Cleanup memory
        } else {
            setPreviewUrl(null)
        }
    }, [uploadedFile])

    useEffect(() => {
        const path = localStorage.getItem("previousPath")
        if (path === '/dashboard/essay-grading') {
            reset()
            setPreviewUrl(null)
            setQrImageUrl(null)
        }
    }, [])

    useEffect(() => {
        const userData = localStorage.getItem("userData")
        setUser(userData ? JSON.parse(userData) : null)
    }, [])

    useEffect(() => {
        const closed = localStorage.getItem("qrImageClosed")

        if (!user?.id || qrImageUrl || stopPolling || closed) return

        fetchImages()

        const interval = setInterval(() => {
            fetchImages()
        }, 5000)

        return () => clearInterval(interval)
    }, [user, qrImageUrl, stopPolling])

    useEffect(() => {
        if (response?.data?.file_url && !stopPolling) {
            setQrImageUrl(response.data.file_url)
        }
    }, [response, stopPolling])

    useEffect(() => {
        if (error) {
            console.error("Error fetching images")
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
                                        <li className="breadcrumb-item"><Link href="/dashboard/essay-grading">Essay Grading</Link></li>
                                        <li className="breadcrumb-item text-capitalize">Grade New Assignment</li>
                                    </ul>
                                </nav>
                                <div className="hstack gap-2">
                                    <div className="w-100">
                                        <h1>Grade New Assignment</h1>
                                    </div>
                                </div>
                                <div className="common_heading_flex mt-4 mb-0">
                                    <div className="w-100">
                                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Step 1: Submit the assignment you want to grade. You can upload files, or paste in some text.</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="common_card_wrapper">
                            <div className="grade_new_blk">
                                <div className="grade_btns_blk hstack flex-wrap gap-3" id="pills-tab" role="tablist">
                                    <button className="common-outer-card m-0 flex-grow-1 active" id="pills-btn-1-tab" data-bs-toggle="pill" data-bs-target="#pills-btn-1" type="button" role="tab" aria-controls="pills-btn-1" aria-selected="true">
                                        <div className="vstack align-items-center gap-1">
                                            <span><img src="/assets/images/upload-icon-with-bg.png" /></span>
                                            <span className="heading-clr fs-5 fw-medium">Upload Files</span>
                                            <span className="text-clr">Upload files/documents from your computer</span>
                                        </div>
                                    </button>
                                    <button className="common-outer-card m-0 flex-grow-1" id="pills-btn-2-tab" data-bs-toggle="pill" data-bs-target="#pills-btn-2" type="button" role="tab" aria-controls="pills-btn-2" aria-selected="false">
                                        <div className="vstack align-items-center gap-1">
                                            <span className="common_icon_box primary-lgt-bg"><i className="hgi hgi-stroke hgi-edit-04 text-primary fs-5" /></span>
                                            <span className="heading-clr fs-5 fw-medium">Use Text Editor</span>
                                            <span className="text-clr">Upload files/documents from your computer</span>
                                        </div>
                                    </button>
                                    <button className="common-outer-card m-0 flex-grow-1" id="pills-btn-3-tab" data-bs-toggle="pill" data-bs-target="#pills-btn-3" type="button" role="tab" aria-controls="pills-btn-3" aria-selected="false">
                                        <div className="vstack align-items-center gap-1">
                                            <span className="common_icon_box primary-lgt-bg"><i className="hgi hgi-stroke hgi-camera-01 text-primary fs-5" /></span>
                                            <span className="heading-clr fs-5 fw-medium">Phone Camera</span>
                                            <span className="text-clr">Take pictures of your assignment using your phone</span>
                                        </div>
                                    </button>
                                </div>
                                <div className="grade_content tab-content mt-4" id="pills-tabContent">
                                    <div className="tab-pane fade show active" id="pills-btn-1" role="tabpanel" aria-labelledby="pills-btn-1-tab" tabIndex={0}>
                                        <div className={`main_upload_file`} onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                        >
                                            <input type="file" className="d-none" id="dragDropFile" accept={allowedTypes}
                                                onChange={handleFileChange} />
                                            <label htmlFor="dragDropFile" className="py-md-5" style={{
                                                border: isDragging ? '2px solid #ff7427' : '',
                                                transition: 'all 0.2s ease' // Smooths the transition
                                            }}>
                                                <span className="vstack align-items-center gap-1">
                                                    {previewUrl ? (
                                                        <div className="position-relative">
                                                            <img src={previewUrl} alt="Preview" style={{ maxWidth: '200px', borderRadius: '8px', marginBottom: '10px' }} />
                                                            <button
                                                                className="btn btn-danger btn-sm position-absolute top-0 end-0"
                                                                onClick={(e) => { e.preventDefault(); clearFile(); }}
                                                            >✕</button>
                                                        </div>
                                                    ) : uploadedFile ? (
                                                        <div className="text-center">
                                                            <i className="hgi hgi-file-01 fs-1 text-primary"></i>
                                                            <p className="mt-2 fw-bold">{uploadedFile.name}</p>
                                                            <button className="btn btn-link btn-sm text-danger" onClick={(e) => { e.preventDefault(); clearFile(); }}>Remove</button>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <span><img src="/assets/images/upload-icon-with-bg.png" alt="icon" /></span>
                                                            <span className="heading-clr fw-medium">Drop your file here</span>
                                                            <span className="text-clr text-center px-3">Upload PDF, Word, PPT or Images</span>
                                                            <span className="primary-btn fs-14 py-2 mt-12">Browse file</span>
                                                        </>
                                                    )}
                                                </span>
                                            </label>
                                        </div>
                                    </div>
                                    <div className="tab-pane fade" id="pills-btn-2" role="tabpanel" aria-labelledby="pills-btn-2-tab" tabIndex={0}>
                                        <div className="common-outer-card m-0 flex-grow-1 py-md-5">
                                            <ContentEditor
                                                value={editorContent}
                                                onChange={setEditorContent}
                                            />
                                            {/* <div className="vstack align-items-center gap-1">
                                                <span className="common_icon_box primary-lgt-bg"><i className="hgi hgi-stroke hgi-edit-04 text-primary fs-5" /></span>
                                                <span className="heading-clr fs-6 fw-medium">You’ll be able to write your essay in our text editor after setting up the assignment.</span>
                                                <span className="text-clr fs-14 text-center">First , complete the assignment setup and provide your rubric in  the next tep.</span>
                                            </div> */}
                                        </div>
                                    </div>
                                    {/* <div className="tab-pane fade" id="pills-btn-3" role="tabpanel" aria-labelledby="pills-btn-3-tab" tabIndex={0}>
                                        <div className="common-outer-card m-0 flex-grow-1 py-md-5">
                                            <div className="vstack align-items-center gap-1">
                                                <span className="qr_box"><img src="/assets/images/qr.png" alt="QR" /></span>
                                                <span className="heading-clr fs-6 fw-semibold">Scan QR  code with your phone</span>
                                                <span className="text-clr fs-14 text-center">Use your phone's camera to scan this QR code. This will open a page where you can take pictures of your assignment.</span>
                                            </div>
                                        </div>
                                        <UserQRCode userId={user?.id || 0} />
                                    </div> */}
                                    <div
                                        className="tab-pane fade"
                                        id="pills-btn-3"
                                        role="tabpanel"
                                        aria-labelledby="pills-btn-3-tab"
                                        tabIndex={0}
                                    >
                                        <div className="row">
                                            {!qrImageUrl ? (
                                                <div className="col-12 text-center">
                                                    <UserQRCode userId={user?.id || 0} />
                                                </div>
                                            ) : (

                                                <div className="col-md-12 mb-3 position-relative">

                                                    {/* ❌ Cross Button */}
                                                    <button
                                                        className="btn btn-danger btn-sm position-absolute"
                                                        style={{ top: 10, right: 10, zIndex: 10 }}
                                                        onClick={() => {
                                                            setQrImageUrl(null)
                                                            setStopPolling(true)
                                                            localStorage.setItem("qrImageClosed", "true")
                                                        }}
                                                    >
                                                        ✕
                                                    </button>

                                                    <img
                                                        src={qrImageUrl}
                                                        alt="uploaded"
                                                        className="img-fluid rounded shadow-sm"
                                                    />

                                                </div>
                                            )
                                            }
                                        </div>
                                        {/* <div className="row">
                                            {images.length === 0 ? (
                                                <p className="text-center">No images uploaded yet</p>
                                            ) : (
                                                images.map((img, index) => (
                                                    <div key={index} className="col-md-3 mb-3">
                                                        <img
                                                            src={img.preview}
                                                            alt="uploaded"
                                                            className="img-fluid rounded shadow-sm"
                                                        />
                                                    </div>
                                                ))
                                            )}
                                        </div> */}
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <p className="text-clr fs-6 fw-medium mb-0">If you have a rubric as well, you'll have a chance to provide it in the next step</p>
                                </div>
                                <div className="main_action_blk hstack justify-content-start mt-4">
                                    <button className="bg_primary_outline_btn px-md-5" onClick={() => router.push("/dashboard/essay-grading")}>Cancel</button>
                                    <button className="primary-btn px-md-5" onClick={handleNext}>Next</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}