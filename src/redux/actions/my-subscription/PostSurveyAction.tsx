
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { PostSurveyRequest, PostSurveyRequestError, PostSurveyRequestSuccess } from "../../slices/my-subcription/PostSurveySlice";

export const PostSurveyApi = (data: any) => async (dispatch: AppDispatch) => {

    try {
        dispatch(PostSurveyRequest());
        api.post(
            `${endpoints.postSurvey}`, data
        )
            .then((resp) => {
                return dispatch(PostSurveyRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(PostSurveyRequestError(_error));
            });
    } catch (error) { }
};
