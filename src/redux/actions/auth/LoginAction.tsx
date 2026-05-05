import api from "@/src/lib/api";
import { loginRequest, loginRequestError, loginRequestSuccess } from "../../slices/auth/LoginSlice";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";

export const LoginAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(loginRequest());
            const response = await api.post(
                endpoints.login,
                data
            );
            return dispatch(loginRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(loginRequestError(_error));
        }
    };
};
