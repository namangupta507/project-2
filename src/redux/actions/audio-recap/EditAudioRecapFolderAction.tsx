import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { updateAudioRecapFolderRequest, updateAudioRecapFolderRequestError, updateAudioRecapFolderRequestSuccess } from "../../slices/audio-recap/EditAudioRecapFolderSlice";


export const UpdateAudioRecapFolderAPI = (data: any, id: string, type?: string) => {

    const url = type === 'flash-cards' ? `${endpoints.updateFlashCardFolder}${id}/` : type === 'tests' ? `${endpoints.updateTestFolder}${id}/` : type === 'notes' ? `${endpoints.updateNotesFolder}${id}/` : `${endpoints.updateAudioRecapFolder}?id=${id}`

    return async (dispatch: AppDispatch) => {
        try {
            dispatch(updateAudioRecapFolderRequest());
            const response = await api.patch(
                url, data
            );
            return dispatch(updateAudioRecapFolderRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(updateAudioRecapFolderRequestError(_error));
        }
    };
};
