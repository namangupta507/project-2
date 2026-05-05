"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { baseURL } from "../lib/api";

interface QRCodeProps {
    userId: string; // user ID to generate QR for
}

export default function UserQRCode({ userId }: QRCodeProps) {
    const [qrUrl, setQrUrl] = useState<string>("");

    useEffect(() => {
        if (!userId) return;

        // Generate QR code pointing to a page for the user
        const url = `${process.env.NEXT_PUBLIC_FRONTEND_PROD_URL}/assignment/upload/${userId}`;
        QRCode.toDataURL(url)
            .then((dataUrl) => setQrUrl(dataUrl))
            .catch((err) => console.error("Error generating QR code:", err));
    }, [userId]);

    return (
        <div className="common-outer-card m-0 flex-grow-1 py-md-5">
            <div className="vstack align-items-center gap-1">
                <span className="qr_box">
                    {qrUrl ? (
                        <img src={qrUrl} alt="QR Code" />
                    ) : (
                        <span>Loading QR...</span>
                    )}
                </span>
                <span className="heading-clr fs-6 fw-semibold">
                    Scan QR code with your phone
                </span>
                <span className="text-clr fs-14 text-center">
                    Use your phone's camera to scan this QR code. This will open a page where you can take pictures of your assignment.
                </span>
            </div>
        </div>
    );
}