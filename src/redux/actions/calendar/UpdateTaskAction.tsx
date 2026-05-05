import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { UpdateTaskRequest, UpdateTaskRequestError, UpdateTaskRequestSuccess } from "../../slices/calendar/UpdateTaskSlice";

export const UpdateTaskAPI = (data: any, id: string) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(UpdateTaskRequest());
            const response = await api.patch(
                `${endpoints.updateTask}${id}/`,
                data,
            );
            return dispatch(UpdateTaskRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(UpdateTaskRequestError(_error));
        }
    };
};
