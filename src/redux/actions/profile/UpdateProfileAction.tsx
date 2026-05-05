import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { updateProfileRequest, updateProfileRequestError, updateProfileRequestSuccess } from "../../slices/profile/UpdateProfileSlice";

export const UpdateProfileAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(updateProfileRequest());
            const response = await api.patch(
                endpoints.updateProfile,
                data,
                {
                    headers: {
                        "Content-Type": `multipart/form-data`,
                    },
                }
            );
            return dispatch(updateProfileRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(updateProfileRequestError(_error));
        }
    };
};
