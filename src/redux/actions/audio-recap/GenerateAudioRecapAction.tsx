import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { generateAudioRecapRequest, generateAudioRecapRequestError, generateAudioRecapRequestSuccess } from "../../slices/audio-recap/GenerateAudioRecap";
import { getErrorMessage } from "@/src/lib/constants";

export const GenerateAudioRecapAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {

        try {
            dispatch(generateAudioRecapRequest());
            const response = await api.post(
                endpoints.generateAudioRecap,
                data
            );
            localStorage.removeItem("selectedFolderId");
            return dispatch(generateAudioRecapRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(generateAudioRecapRequestError(_error));
        }
    };
};
