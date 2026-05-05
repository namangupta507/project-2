import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { quizCloneRequest, quizCloneRequestError, quizCloneRequestSuccess } from "../../slices/test-and-quizes/QuizCloneSlice";

export const QuizCloneAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(quizCloneRequest());
            const response = await api.post(
                endpoints.quizClone,
                data,
            );
            return dispatch(quizCloneRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(quizCloneRequestError(_error));
        }
    };
};
