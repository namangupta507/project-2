import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { deleteAudioRecapRequest, deleteAudioRecapRequestError, deleteAudioRecapRequestSuccess } from "../../slices/audio-recap/DeleteAudioRecapSlice";

export const DeleteAudioRecapAPI = (data: any) => {

    const url = `${endpoints.deleteAudioRecap}${data}/`

    return async (dispatch: AppDispatch) => {
        try {
            dispatch(deleteAudioRecapRequest());
            const response = await api.delete(
                url
            );
            return dispatch(deleteAudioRecapRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(deleteAudioRecapRequestError(_error));
        }
    };
};
