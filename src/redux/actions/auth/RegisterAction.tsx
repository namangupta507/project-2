import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { registerRequest, registerRequestError, registerRequestSuccess } from "../../slices/auth/RegisterSlice";
import { getErrorMessage } from "@/src/lib/constants";

export const RegisterAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(registerRequest());
            const response = await api.post(
                endpoints.register,
                data
            );
            return dispatch(registerRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(registerRequestError(_error));
        }
    };
};
