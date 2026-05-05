
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getTestAndQuizesDetailRequest, getTestAndQuizesDetailRequestError, getTestAndQuizesDetailRequestSuccess } from "../../slices/test-and-quizes/TestAndQuizDetailSlice";

export const GetTestAndQuizesDetailApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getTestAndQuizesDetailRequest());
        api.get(
            `${endpoints.getTestAndQuizesDetail}${id}/`,
        )
            .then((resp) => {
                return dispatch(getTestAndQuizesDetailRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getTestAndQuizesDetailRequestError(_error));
            });
    } catch (error) { }
};
