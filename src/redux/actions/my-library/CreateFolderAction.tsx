import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { createFolderRequest, createFolderRequestError, createFolderRequestSuccess } from "../../slices/my-library/CreateFolderSlice";

export const CreateFolderAPI = (data: any, type?: string) => {
    return async (dispatch: AppDispatch) => {
        const url = type === 'audio-recap' ? `${endpoints.audioRecapCreateFolder}` : type === 'flash-cards' ? `${endpoints.createFlashCardFolder}` : type === 'tests' ? `${endpoints.createTestFolder}` : `${endpoints.createFolder}`
        try {
            dispatch(createFolderRequest());
            const response = await api.post(
                url,
                data
            );
            return dispatch(createFolderRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(createFolderRequestError(_error));
        }
    };
};
