import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import {
    deleteTutorMeRequest,
    deleteTutorMeRequestError,
    deleteTutorMeRequestSuccess,
} from "../../slices/tutor-me/DeleteSessionSlice";

export const DeleteTutorMeApi = (id: string) => async (dispatch: AppDispatch) => {
    try {
        dispatch(deleteTutorMeRequest());
        api.delete(`${endpoints.deleteTutorMe}${id}/delete/`)
            .then((resp) => {
                return dispatch(deleteTutorMeRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(deleteTutorMeRequestError(_error));
            });
    } catch (error) {}
};