import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { socialLoginRequest, socialLoginRequestError, socialLoginRequestSuccess } from "../../slices/auth/SocialLoginSlice";

export const SocialLoginAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(socialLoginRequest());
            const response = await api.post(
                endpoints.socialLogin,
                data
            );
            return dispatch(socialLoginRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(socialLoginRequestError(_error));
        }
    };
};
