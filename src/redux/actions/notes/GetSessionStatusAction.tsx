import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import {
    sessionStatusRequest,
    sessionStatusSuccess,
    sessionStatusError,
} from "../../slices/notes/GetSessionStatusSlice";

export const GetSessionStatusAPI = (session_id: string) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(sessionStatusRequest());
            const response = await api.get(
                `/study/file-upload/session_status?session_id=${session_id}`
            );
            return dispatch(sessionStatusSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(sessionStatusError(_error));
        }
    };
};