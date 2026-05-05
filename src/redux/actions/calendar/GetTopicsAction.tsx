
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getCalendarTopicsRequest, getCalendarTopicsRequestError, getCalendarTopicsRequestSuccess } from "../../slices/calendar/GetTopicsSlice";

export const GetCalendarTopicsApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getCalendarTopicsRequest());
        api.get(
            `${endpoints.calendarTopics}`
        )
            .then((resp) => {
                return dispatch(getCalendarTopicsRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getCalendarTopicsRequestError(_error));
            });
    } catch (error) { }
};
