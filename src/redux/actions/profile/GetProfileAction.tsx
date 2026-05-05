
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getProfileRequest, getProfileRequestError, getProfileRequestSuccess } from "../../slices/profile/GetProfileSlice";

export const GetUserProfileApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getProfileRequest());
        api.get(
            endpoints.userProfile,
        )
            .then((resp) => {
                return dispatch(getProfileRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getProfileRequestError(_error));
            });
    } catch (error) { }
};
