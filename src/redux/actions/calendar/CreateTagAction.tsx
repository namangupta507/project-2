import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { createTagRequest, createTagRequestError, createTagRequestSuccess } from "../../slices/calendar/CreateTagSlice";

export const CreateTagAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createTagRequest());
            const response = await api.post(
                endpoints.createTag,
                data,
            );
            return dispatch(createTagRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(createTagRequestError(_error));
        }
    };
};
