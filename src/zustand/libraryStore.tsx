import { create } from "zustand";
import { persist } from "zustand/middleware";

interface LibraryStore {
    selectedLibraryId: string | null;
    selectedFolderId: string | null;
    screenType: string | null;
    selectedLibraryTitle: string;

    setSelectedLibrary: (id: string | null, title: string) => void;
    setSelectedFolder: (id: string | null) => void;
    setScreenType: (screenType: string | null) => void;
}

export const useLibraryStore = create<LibraryStore>()(persist(
    (set, get) => ({
        selectedLibraryId: null,
        selectedFolderId: null,
        selectedLibraryTitle: "All Study Library",
        selectedFolderTitle: "",
        screenType: null,

        setSelectedLibrary: (id, title) =>
            set({
                selectedLibraryId: id,
                selectedLibraryTitle: title,
            }),

        setSelectedFolder: (id) =>
            set({
                selectedFolderId: id,
            }),

        setScreenType: (id) =>
            set({
                screenType: id,
            }),
    }),
    {
        name: "library-storage"
    }
));