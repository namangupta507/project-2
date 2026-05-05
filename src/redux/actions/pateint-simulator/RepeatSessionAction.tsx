import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { repeatSessionRequest, repeatSessionRequestError, repeatSessionRequestSuccess } from "../../slices/patient-simulator/RepeatSessionSlice";

export const RepeatSessionAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(repeatSessionRequest());
            const response = await api.post(
                endpoints.repeatSession,
                data
            );
            return dispatch(repeatSessionRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(repeatSessionRequestError(_error));
        }
    };
};
