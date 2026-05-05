
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getTaskDetailRequest, getTaskDetailRequestError, getTaskDetailRequestSuccess } from "../../slices/calendar/TaskDetailSlice";

export const TaskDetailApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getTaskDetailRequest());
        api.get(
            `${endpoints.taskDetail}${id}/`
        )
            .then((resp) => {
                return dispatch(getTaskDetailRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getTaskDetailRequestError(_error));
            });
    } catch (error) { }
};
