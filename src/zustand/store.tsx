import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AudioRecapData } from "../app/interfaces/Interfaces";

interface MaterialStore {
    materialId: string | null;
    audio_topic: string | null;
    theme: string | null;
    webSearch: boolean | null;
    libraryChanged: boolean | null
    fromPath: string | null;
    selectedMaterial: any,

    generatedRecap: AudioRecapData | null;

    setMaterialId: (id: string) => void;
    setFromPath: (path: string) => void;
    setAudioTopic: (audio_topic: string) => void;
    setAudioTheme: (id: string) => void;
    setLibraryChanged: (libraryChanged: boolean) => void;
    setAudioWebSearch: (id: boolean) => void;
    setSelectedMaterial: (material: any) => void;

    setGeneratedRecap: (data: AudioRecapData) => void;

    clearMaterialId: () => void;
    clearFromPath: () => void;
    clearAudioTopic: () => void;
    clearTheme: () => void;
    clearWebSearch: () => void;
    clearLibraryChanged: () => void;
    clearGeneratedRecap: () => void;
    clearSelectedMaterial: () => void;

    clearAll: () => void; // 🔥 for logout
}

export const useMaterialStore = create<MaterialStore>()(
    persist(
        (set) => ({
            materialId: null,
            fromPath: null,
            audio_topic: null,
            theme: null,
            webSearch: null,
            generatedRecap: null,
            libraryChanged: null,
            selectedMaterial: null,

            setMaterialId: (id) => set({ materialId: id }),
            setAudioTopic: (id) => set({ audio_topic: id }),
            setAudioTheme: (id) => set({ theme: id }),
            setAudioWebSearch: (id) => set({ webSearch: id }),
            setFromPath: (path) => set({ fromPath: path }),
            setLibraryChanged: (libraryChanged) => set({ libraryChanged: libraryChanged }),
            setSelectedMaterial: (selectedMaterial) => set({ selectedMaterial: selectedMaterial }),

            setGeneratedRecap: (data) => set({ generatedRecap: data }),

            clearMaterialId: () => set({ materialId: null }),
            clearFromPath: () => set({ fromPath: null }),
            clearAudioTopic: () => set({ audio_topic: null }),
            clearTheme: () => set({ theme: null }),
            clearWebSearch: () => set({ webSearch: null }),
            clearGeneratedRecap: () => set({ generatedRecap: null }),
            clearLibraryChanged: () => set({ libraryChanged: null }),
            clearSelectedMaterial: () => set({ selectedMaterial: null }),

            // 🚪 Logout / reset everything
            clearAll: () =>
                set({
                    materialId: null,
                    fromPath: null,
                    audio_topic: null,
                    theme: null,
                    webSearch: null,
                    generatedRecap: null,
                    libraryChanged: null,
                    selectedMaterial: null
                }),
        }),
        {
            name: "audio-recap-store", // localStorage key
        }
    )
);
