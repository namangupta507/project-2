
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getCalendarDataRequest, getCalendarDataRequestError, getCalendarDataRequestSuccess } from "../../slices/calendar/GetCalendarDataSlice";

export const GetCalendarDataApi = ({
    libraryId = "",
    search = "",
    hide_completed = "",
    hide_past = "",
    tags = [],
    date = ""
}: {
    libraryId?: string;
    search?: string;
    hide_completed?: string;
    hide_past?: string;
    tags?: string[];
    date?: string
}) => async (dispatch: AppDispatch) => {
    try {
        dispatch(getCalendarDataRequest());

        // ✅ build query dynamically
        const queryParams = new URLSearchParams();

        if (libraryId) queryParams.append("library_id", libraryId);
        if (search) queryParams.append("q", search);

        if (hide_completed) queryParams.append("hide_completed", hide_completed);
        if (hide_past) queryParams.append("hide_past", hide_past);

        if (date) queryParams.append("date", date);

        if (tags.length) {
            queryParams.append("tags", tags.join(",")); // 👉 "1,2,3"
        }

        const url = `${endpoints.calendarData}?${queryParams.toString()}`;

        const resp = await api.get(url);

        dispatch(getCalendarDataRequestSuccess(resp?.data));
    } catch (error: any) {
        const _error = {
            data:
                error?.response?.data?.message ||
                error?.response?.data?.detail,
            status: error?.response?.status || error?.status,
        };

        dispatch(getCalendarDataRequestError(_error));
    }
};
