import { endpoints } from "@/src/lib/endpoints";
import { sendOtpRequest, sendOtpRequestError, sendOtpRequestSuccess } from "../../slices/auth/SendOtpSlice";
import { AppDispatch } from "../../store";
import api from "@/src/lib/api";
import { getErrorMessage } from "@/src/lib/constants";

interface dataPayload {
    email: string;
};

export const SendOtpAPI = (data: dataPayload) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(sendOtpRequest());
            const response = await api.post(
                endpoints.sendOtp,
                data
            )
            return dispatch(sendOtpRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(sendOtpRequestError(_error));
        }
    };
};
