"use client";

import { useEffect } from "react";
import { startPendingUploads } from "@/src/lib/uploadManager";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/src/redux/store";

export default function UploadInitializer() {
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        startPendingUploads(dispatch);

        const interval = setInterval(() => {
            startPendingUploads(dispatch);
        }, 5000); // retry every 5s

        return () => clearInterval(interval);
    }, []);

    return null;
}