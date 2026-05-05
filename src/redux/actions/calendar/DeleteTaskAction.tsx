import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { DeleteTaskRequest, DeleteTaskRequestError, DeleteTaskRequestSuccess } from "../../slices/calendar/DeleteTaskSlice";

export const DeleteTaskAPI = (id: string) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(DeleteTaskRequest());
            const response = await api.delete(
                `${endpoints.deleteTask}${id}/`
            );
            return dispatch(DeleteTaskRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(DeleteTaskRequestError(_error));
        }
    };
};
