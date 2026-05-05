import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { changePasswordRequest, changePasswordRequestError, changePasswordRequestSuccess } from "../../slices/auth/ChangePasswordSlice";
import { getErrorMessage } from "@/src/lib/constants";

export const ChangePasswordAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(changePasswordRequest());
            const response = await api.patch(
                endpoints.changePassword,
                data
            );
            return dispatch(changePasswordRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(changePasswordRequestError(_error));
        }
    };
};
