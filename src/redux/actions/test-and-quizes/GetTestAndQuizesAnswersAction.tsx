
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getTestAndQuizesAnswersRequest, getTestAndQuizesAnswersRequestError, getTestAndQuizesAnswersRequestSuccess } from "../../slices/test-and-quizes/GetTestAndQuizesAnswersSlice";

export const GetTestAndQuizesAnswersApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getTestAndQuizesAnswersRequest());
        api.get(
            `${endpoints.getTestAndQuizesAnswers}`,
        )
            .then((resp) => {
                return dispatch(getTestAndQuizesAnswersRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getTestAndQuizesAnswersRequestError(_error));
            });
    } catch (error) { }
};
