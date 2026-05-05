import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { logoutRequest, logoutRequestError, logoutRequestSuccess } from "../../slices/auth/LogoutSlice";
import { getErrorMessage } from "@/src/lib/constants";

export const LogoutAPI = () => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(logoutRequest());
            const response = await api.post(
                endpoints.logout,
            );
            return dispatch(logoutRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(logoutRequestError(_error));
        }
    };
};
