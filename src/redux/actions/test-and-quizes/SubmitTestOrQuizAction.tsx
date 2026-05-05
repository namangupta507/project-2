import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { submitTestsAndQuizesRequest, submitTestsAndQuizesRequestError, submitTestsAndQuizesRequestSuccess } from "../../slices/test-and-quizes/SubmitTestOrQuizSlice";

export const SubmitTestAndQuizesAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(submitTestsAndQuizesRequest());
            const response = await api.post(
                endpoints.submitTestAndQuizes,
                data,
            );
            return dispatch(submitTestsAndQuizesRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(submitTestsAndQuizesRequestError(_error));
        }
    };
};
