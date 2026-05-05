import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { createTestsAndQuizesRequest, createTestsAndQuizesRequestError, createTestsAndQuizesRequestSuccess } from "../../slices/test-and-quizes/CreateTestAndQuizesSlice";

export const CreateTestAndQuizesAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createTestsAndQuizesRequest());
            const response = await api.post(
                endpoints.createTestAndQuizes,
                data,
            );
            localStorage.removeItem("selectedFolderId");
            return dispatch(createTestsAndQuizesRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(createTestsAndQuizesRequestError(_error));
        }
    };
};
