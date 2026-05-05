import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { createSessionRequest, createSessionRequestError, createSessionRequestSuccess } from "../../slices/notes/CreateSessionSlice";

export const CreateSessionAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createSessionRequest());
            const response = await api.post(
                endpoints.createSession,
                data
            );
            return dispatch(createSessionRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(createSessionRequestError(_error));
        }
    };
};
