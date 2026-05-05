
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getTutorMeRequest, getTutorMeRequestError, getTutorMeRequestSuccess } from "../../slices/tutor-me/GetSessionsSlice";

interface query {
    search?: string;
    library?: string
}

export const GetTutorMeApi = ({ search, library }: query) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getTutorMeRequest());
        api.get(
            `${endpoints.getTutorMe}`,
            {
                params: {
                    q: search,
                    library: library
                }
            }
        )
            .then((resp) => {
                return dispatch(getTutorMeRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getTutorMeRequestError(_error));
            });
    } catch (error) { }
};
