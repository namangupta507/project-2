
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getTutorMeDetailRequest, getTutorMeDetailRequestError, getTutorMeDetailRequestSuccess } from "../../slices/tutor-me/GetParticularSessionSlice";

export const GetTutorMeDetailApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getTutorMeDetailRequest());
        api.get(
            `${endpoints.getTutorMeDetail}${id}/`,
        )
            .then((resp) => {
                return dispatch(getTutorMeDetailRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getTutorMeDetailRequestError(_error));
            });
    } catch (error) { }
};
