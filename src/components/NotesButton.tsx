"use client"

import { useMaterialViewStore } from "@/src/zustand/materialViewStore";

export default function NotesButton() {
    const { activeView, setActiveView, source } = useMaterialViewStore();

    return (
        <div className="material_preview_btn_blk">
            <button
                className={`mat-pre-btn ${activeView === "notes" ? "active" : ""}`}
                onClick={() => setActiveView("notes")}
            >
                Notes
            </button>

            <button
                className={`mat-pre-btn ${activeView === "pdf" ? "active" : ""}`}
                onClick={() => setActiveView("pdf")}
            >
                View {source}
            </button>

            <button
                className={`mat-pre-btn ${activeView === "split" ? "active" : ""}`}
                onClick={() => setActiveView("split")}
            >
                Split Screen
            </button>
        </div>
    );
}
