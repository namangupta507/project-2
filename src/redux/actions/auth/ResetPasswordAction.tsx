import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { resetPasswordRequest, resetPasswordRequestError, resetPasswordRequestSuccess } from "../../slices/auth/ResetPasswordSlice";
import { getErrorMessage } from "@/src/lib/constants";

export const ResetPasswordAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(resetPasswordRequest());
            const response = await api.post(
                endpoints.resetPassword,
                data
            );
            return dispatch(resetPasswordRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(resetPasswordRequestError(_error));
        }
    };
};
