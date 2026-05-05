import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { generateAccessTokenRequest, generateAccessTokenRequestError, generateAccessTokenRequestSuccess } from "../../slices/auth/GenerateAccessTokenSlice";

export const GenerateAccessTokenAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(generateAccessTokenRequest());
            const response = await api.post(
                endpoints.generateAccessToken,
                data
            );
            return dispatch(generateAccessTokenRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(generateAccessTokenRequestError(_error));
        }
    };
};
