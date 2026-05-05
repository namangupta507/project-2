import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { deleteAudioRecapFolderRequest, deleteAudioRecapFolderRequestError, deleteAudioRecapFolderRequestSuccess } from "../../slices/audio-recap/DeleteAudioRecapFolderSlice";

export const DeleteAudioRecapFolderAPI = (data: any, type?: string) => {

    console.log(data, "data")

    const url = type === 'flash-cards' ? `${endpoints.deleteFlashcardFolder}${data}/` : type === 'tests' ? `${endpoints.deleteTestFolder}${data}/` : type === 'notes' ? `${endpoints.deleteNotesFolder}${data}/` : `${endpoints.deleteAudioRecapFolder}?id=${data}`

    return async (dispatch: AppDispatch) => {
        try {
            dispatch(deleteAudioRecapFolderRequest());
            const response = await api.delete(
                url
            );
            return dispatch(deleteAudioRecapFolderRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(deleteAudioRecapFolderRequestError(_error));
        }
    };
};
