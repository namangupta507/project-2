"use client"

import { useState, ChangeEvent, useEffect, useRef } from "react"
import { useParams } from "next/navigation"
import axios from "axios"
import { toast } from "react-toastify"
import { baseURL } from "@/src/lib/api"

type ImageType = {
    file: File
    preview: string
}

export default function UploadPage() {
    const { id } = useParams<{ id: string }>();

    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const [images, setImages] = useState<ImageType[]>([])
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    // ✅ Show preview immediately after file selection
    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return

        const file = e.target.files[0]
        setSelectedFile(file)

        const url = URL.createObjectURL(file)
        setPreviewUrl(url)
    }

    const handleUpload = async () => {
        if (!selectedFile) return

        // Allowed types
        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
        ]

        // Validate file type
        if (!allowedTypes.includes(selectedFile.type)) {
            toast.error("Only JPG, JPEG, PNG, WEBP images are allowed")
            return
        }

        const formData = new FormData()
        formData.append("image", selectedFile)
        // formData.append("userId", userId as string)

        try {
            const res = await axios.post(
                `${baseURL}/essay-grade/upload-image/${id}/`,
                formData
            )
            if (res.status === 200) {
                // ✅ Move selected preview to images list
                setImages((prev) => [...prev, { file: selectedFile, preview: previewUrl! }])

                // Clear selection
                setSelectedFile(null)
                setPreviewUrl(null)

                if (fileInputRef.current) {
                    fileInputRef.current.value = ""
                }
                console.log(res.data, "response")
                toast.success("Image uploaded successfully")
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Upload failed")
        }
    }

    // Clean memory when preview changes
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    return (
        <div className="container py-5">
            <h2 className="mb-4 text-center">
                Upload Image for User {id}
            </h2>

            {/* FILE INPUT */}
            <div className="mb-3">
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="form-control"
                    ref={fileInputRef}
                />
            </div>

            {/* ✅ Preview BEFORE upload */}
            {previewUrl && (
                <div className="mb-3 text-center">
                    <img
                        src={previewUrl}
                        alt="Preview"
                        className="img-fluid rounded shadow"
                        style={{ maxHeight: "200px" }}
                    />
                </div>
            )}

            {/* UPLOAD BUTTON */}
            <div className="mb-4">
                <button
                    className="btn btn-primary w-100"
                    onClick={handleUpload}
                    disabled={!selectedFile}
                >
                    Upload Image
                </button>
            </div>

            {/* Uploaded Images */}
            <div className="row">
                {images.map((img, index) => (
                    <div key={index} className="col-6 mb-3">
                        <img
                            src={img.preview}
                            alt="uploaded"
                            className="img-fluid rounded"
                        />
                    </div>
                ))}
            </div>
        </div>
    )
}