import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { ImportCalendarRequest, ImportCalendarRequestError, ImportCalendarRequestSuccess } from "../../slices/calendar/ImportCalendarSlice";

export const ImportCalendarAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(ImportCalendarRequest());
            const response = await api.post(
                `${endpoints.importCalendar}`,
                data,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );
            return dispatch(ImportCalendarRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(ImportCalendarRequestError(_error));
        }
    };
};
