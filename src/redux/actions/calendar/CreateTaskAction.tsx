import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { createTaskRequest, createTaskRequestError, createTaskRequestSuccess } from "../../slices/calendar/CreateTaskSlice";

export const CreateTaskAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createTaskRequest());
            const response = await api.post(
                endpoints.createTask,
                data,
            );
            return dispatch(createTaskRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(createTaskRequestError(_error));
        }
    };
};
