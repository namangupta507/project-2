// src/zustand/useAssignmentStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface AssignmentState {
    uploadedFile: File | null;
    isRubric: boolean | null;
    qrImageUrl: string | null;   // ✅ ADD THIS
    editorContent: string;
    grade_id: string;

    // Actions
    setFile: (file: File | null) => void;
    setGradeId: (grade_id: string) => void;
    setIsRubric: (val: boolean | null) => void;
    setQrImageUrl: (url: string | null) => void;  // ✅ ADD THIS
    setEditorContent: (val: string) => void; // ✅ add setter
    clearFile: () => void;
    reset: () => void;
}

export const useAssignmentStore = create<AssignmentState>()(
    persist(
        (set) => ({
            uploadedFile: null,
            isRubric: null,
            qrImageUrl: null,
            editorContent: "", // default empty
            grade_id: "",

            setFile: (file) => set({ uploadedFile: file }),

            setGradeId: (grade_id) => set({ grade_id: grade_id }),

            setIsRubric: (val) => set({ isRubric: val }),

            setQrImageUrl: (url) => set({ qrImageUrl: url }),  // ✅

            setEditorContent: (val) => set({ editorContent: val }), // ✅

            clearFile: () => set({ uploadedFile: null }),

            reset: () => set({
                uploadedFile: null,
                isRubric: null,
                qrImageUrl: null,
                editorContent: "",
                grade_id: ""
            }),
        }),
        {
            name: "assignment-storage",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                isRubric: state.isRubric,
                qrImageUrl: state.qrImageUrl, // ✅ persist image URL
                editorContent: state.editorContent,
                grade_id: state.grade_id
            }),
        }
    )
);