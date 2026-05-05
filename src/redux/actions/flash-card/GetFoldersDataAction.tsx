
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getFlashCardFoldersRequest, getFlashCardFoldersRequestError, getFlashCardFoldersRequestSuccess } from "../../slices/flash-card/GetFoldersDataSlice";

export const GetFlashCardFoldersApi = (search?: string) => async (dispatch: AppDispatch) => {
    const params: Record<string, string> = {};
    if (search) {
        params.q = search
    }
    try {
        dispatch(getFlashCardFoldersRequest());
        api.get(
            `${endpoints.getFlashCardFolders}`, {
            params: params
        }
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getFlashCardFoldersRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getFlashCardFoldersRequestError(_error));
            });
    } catch (error) { }
};
