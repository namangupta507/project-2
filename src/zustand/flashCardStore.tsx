import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FlashCardState {
    topic: string;
    name: string;
    fromPath: string;
    language: string;
    materialId: string;

    // Step 3 (counts)
    termDefinition: number;
    audio: number;
    multipleChoice: number;
    fillBlank: number;
    cloze: number;
    flashCardId: string;

    quizMultipleChoice: number;
    true_false: number;
    quizFillBlank: number;
    freeResponse: number;
    shortAnswer: number;
    pre_med_1: number;
    pre_med_2: number;
    pre_med_3: number;
    pre_med_4: number;
    pre_med_5: number;
    pre_med_6: number;
    pre_med_7: number;
    pre_med_8: number;
    pre_med_9: number;
    pre_med_10: number;
    pre_med_11: number;
    pre_med_12: number;
    nursing_1: number;
    nursing_2: number;
    nursing_3: number;
    testOrQuizType: boolean,
    learning_mode: string,
    session_id: string;

    // Actions
    setTopic: (topic: string) => void;
    setTestOrQuizType: (testOrQuizType: boolean) => void;
    setName: (name: string) => void;
    setSessionId: (session_id: string) => void;
    setLearningMode: (learning_mode: string) => void;
    setMaterialId: (materialId: string) => void;
    setFlashCardId: (flashCardId: string) => void;
    setLanguage: (language: string) => void;
    setFromPath: (path: string) => void;
    setCount: (
        type: "termDefinition" | "audio" | "multipleChoice" | "fillBlank" | "cloze",
        value: number
    ) => void;

    setQuizCount: (
        type: "quizMultipleChoice" | "nursing_1" | "nursing_2" | "nursing_3" | "true_false" | "quizFillBlank" | "freeResponse" | "shortAnswer" | "pre_med_1" | "pre_med_2" | "pre_med_3" | "pre_med_4" | "pre_med_5" | "pre_med_6" | "pre_med_7" | "pre_med_8" | "pre_med_9" | "pre_med_10" | "pre_med_11" | "pre_med_12",
        value: number
    ) => void;

    reset: () => void;
    resetCounts: () => void;   // ✅ ADD THIS
}

export const useFlashcardStore = create<FlashCardState>()(
    persist(
        (set, get) => ({
            topic: "",
            name: "",
            fromPath: "",
            language: "",
            materialId: "",
            flashCardId: "",

            session_id: "",

            termDefinition: 0,
            audio: 0,
            multipleChoice: 0,
            fillBlank: 0,
            cloze: 0,
            testOrQuizType: false,
            learning_mode: "",

            quizMultipleChoice: 0,
            true_false: 0,
            quizFillBlank: 0,
            freeResponse: 0,
            shortAnswer: 0,
            pre_med_1: 0,
            pre_med_2: 0,
            pre_med_3: 0,
            pre_med_4: 0,
            pre_med_5: 0,
            pre_med_6: 0,
            pre_med_7: 0,
            pre_med_8: 0,
            pre_med_9: 0,
            pre_med_10: 0,
            pre_med_11: 0,
            pre_med_12: 0,
            nursing_1: 0,
            nursing_2: 0,
            nursing_3: 0,

            setTopic: (topic) => set({ topic }),

            setTestOrQuizType: (testOrQuizType) => set({ testOrQuizType }),

            setName: (name) => set({ name }),

            setSessionId: (session_id) => set({ session_id }),

            setLearningMode: (learning_mode) => set({ learning_mode }),

            setFlashCardId: (flashCardId) => set({ flashCardId }),

            setMaterialId: (materialId) => set({ materialId }),

            setLanguage: (language) => set({ language }),

            setFromPath: (path) => set({ fromPath: path }),

            // setCount: (type, value) => {
            //     const current = get()[type];
            //     const newValue = current + value;

            //     set({
            //         [type]: newValue < 0 ? 0 : newValue,
            //     } as Pick<FlashCardState, typeof type>);
            // },

            setCount: (type, value) => {
                const state = get()

                const current = state[type]
                const newValue = current + value

                // calculate current total
                const total =
                    state.termDefinition +
                    state.audio +
                    state.multipleChoice +
                    state.fillBlank +
                    state.cloze

                const newTotal = total + value

                // prevent exceeding 250
                if (value > 0 && newTotal > 250) {
                    return
                }

                set({
                    [type]: newValue < 0 ? 0 : newValue,
                } as Pick<FlashCardState, typeof type>)
            },

            setQuizCount: (type, value) => {
                const state = get()

                const current = state[type]
                const newValue = current + value

                // calculate current total
                const total =
                    state.quizMultipleChoice +
                    state.quizFillBlank +
                    state.shortAnswer +
                    state.freeResponse +
                    state.true_false +
                    state.nursing_1 + state.nursing_2 + state.nursing_3
                // state.pre_med_1 +
                // state.pre_med_2 + state.pre_med_3 + state.pre_med_4 + state.pre_med_5 + state.pre_med_6 + state.pre_med_7 + state.pre_med_8 + state.pre_med_9 + state.pre_med_10 + state.pre_med_11 + state.pre_med_12

                const newTotal = total + value

                // prevent exceeding 250
                if (value > 0 && newTotal > 250) {
                    return
                }

                set({
                    [type]: newValue < 0 ? 0 : newValue,
                } as Pick<FlashCardState, typeof type>)
            },
            reset: () =>
                set({
                    topic: "",
                    name: "",
                    language: "",
                    fromPath: "",
                    materialId: "",
                    termDefinition: 0,
                    audio: 0,
                    multipleChoice: 0,
                    fillBlank: 0,
                    cloze: 0,
                    quizMultipleChoice: 0,
                    true_false: 0,
                    quizFillBlank: 0,
                    freeResponse: 0,
                    shortAnswer: 0,
                    pre_med_1: 0,
                    pre_med_2: 0,
                    pre_med_3: 0,
                    pre_med_4: 0,
                    pre_med_5: 0,
                    pre_med_6: 0,
                    pre_med_7: 0,
                    pre_med_8: 0,
                    pre_med_9: 0,
                    pre_med_10: 0,
                    pre_med_11: 0,
                    pre_med_12: 0,
                    nursing_1: 0,
                    nursing_2: 0,
                    nursing_3: 0,
                    learning_mode: "",
                    testOrQuizType: false,
                    session_id: ""
                }),
            resetCounts: () =>
                set({
                    termDefinition: 0,
                    audio: 0,
                    multipleChoice: 0,
                    fillBlank: 0,
                    cloze: 0,
                    quizMultipleChoice: 0,
                    true_false: 0,
                    quizFillBlank: 0,
                    freeResponse: 0,
                    shortAnswer: 0,
                    pre_med_1: 0,
                    pre_med_2: 0,
                    pre_med_3: 0,
                    pre_med_4: 0,
                    pre_med_5: 0,
                    pre_med_6: 0,
                    pre_med_7: 0,
                    pre_med_8: 0,
                    pre_med_9: 0,
                    pre_med_10: 0,
                    pre_med_11: 0,
                    pre_med_12: 0,
                    nursing_1: 0,
                    nursing_2: 0,
                    nursing_3: 0,
                    session_id: ""
                }),
        }),
        {
            name: "flashcard-storage",
        }
    )
);
