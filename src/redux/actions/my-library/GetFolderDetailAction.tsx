
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getFolderDetailRequest, getFolderDetailRequestError, getFolderDetailRequestSuccess } from "../../slices/my-library/GetFolderDetailSlice";

export const GetFolderDetailApi = (id: string, from?: string) => async (dispatch: AppDispatch) => {
    const url = from === 'flashcards' ? `${endpoints.getFlashcardsFolderDetail}` : from === 'audio-recap' ? `${endpoints.getAudioRecapFolderDetail}` : from === 'tests' ? `${endpoints?.getTestsFolderDetail}` : `${endpoints?.getNotesFolderDetail}`
    try {
        dispatch(getFolderDetailRequest());
        api.get(
            `${url}${id}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getFolderDetailRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getFolderDetailRequestError(_error));
            });
    } catch (error) { }
};
