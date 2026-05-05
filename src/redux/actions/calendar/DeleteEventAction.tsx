import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { DeleteEventRequest, DeleteEventRequestError, DeleteEventRequestSuccess } from "../../slices/calendar/DeleteEventSlice";

export const DeleteEventAPI = (id: string) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(DeleteEventRequest());
            const response = await api.delete(
                `${endpoints.deleteEvent}${id}/`
            );
            return dispatch(DeleteEventRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(DeleteEventRequestError(_error));
        }
    };
};
