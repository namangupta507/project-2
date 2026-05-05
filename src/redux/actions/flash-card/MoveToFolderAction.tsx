import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { moveToFolderRequest, moveToFolderRequestError, moveToFolderRequestSuccess } from "../../slices/flash-card/MoveToFolderSlice";

export const MoveToFolderAPI = (data: any, type?: string) => {
    let url = "";
    let method = "post"; // default

    if (type === "notes") {
        url = endpoints.moveToNotesFolder;
    } else if (type === "audio") {
        url = endpoints.moveToAudioFolder;
    } else if (type === "tests") {
        url = endpoints.moveTestsToFolder;
        method = "patch"; // 👈 change only here
    } else {
        url = endpoints.moveToFolder;
    }
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(moveToFolderRequest());
            const response =
                method === "patch"
                    ? await api.patch(url, data)
                    : await api.post(url, data);
            return dispatch(moveToFolderRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(moveToFolderRequestError(_error));
        }
    };
};
