import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { createTutorMeRequest, createTutorMeRequestError, createTutorMeRequestSuccess } from "../../slices/tutor-me/CreateSessionSlice"

export const CreateTutorMeAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createTutorMeRequest());
            const response = await api.post(
                endpoints.createTutorMe,
                data,
            );
            return dispatch(createTutorMeRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(createTutorMeRequestError(_error));
        }
    };
};
