"use client"

import { create } from "zustand";

type ViewType = "notes" | "pdf" | "split";

interface MaterialViewState {
    activeView: ViewType;
    setActiveView: (view: ViewType) => void;
    source: '';
    setSource: (source: '') => void;
}

export const useMaterialViewStore = create<MaterialViewState>((set) => ({
    activeView: "split",
    setActiveView: (view) => set({ activeView: view }),
    source: '',
    setSource: (source) => set({ source: source }),
}));
