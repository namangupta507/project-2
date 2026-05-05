import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { DeleteMainTaskRequest, DeleteMainTaskRequestError, DeleteMainTaskRequestSuccess } from "../../slices/calendar/DeleteMainTaskSlice";

export const DeleteMainTaskAPI = (id: string) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(DeleteMainTaskRequest());
            const response = await api.delete(
                `${endpoints.deleteMainTask}${id}/`
            );
            return dispatch(DeleteMainTaskRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(DeleteMainTaskRequestError(_error));
        }
    };
};
