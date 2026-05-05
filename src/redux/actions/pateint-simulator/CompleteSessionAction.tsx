import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { completeSessionRequest, completeSessionRequestError, completeSessionRequestSuccess } from "../../slices/patient-simulator/CompleteSessionSlice";

export const CompleteSessionAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(completeSessionRequest());
            const response = await api.post(
                endpoints.completeSession,
                data
            );
            return dispatch(completeSessionRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(completeSessionRequestError(_error));
        }
    };
};
