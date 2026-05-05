import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { createEssayAssignmentRequest, createEssayAssignmentRequestError, createEssayAssignmentRequestSuccess } from "../../slices/essay-grading/CreateAssignmentSlice";

export const CreateEssayAssignmentAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createEssayAssignmentRequest());
            const response = await api.post(
                endpoints.createEssayAssignment,
                data,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );
            return dispatch(createEssayAssignmentRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(createEssayAssignmentRequestError(_error));
        }
    };
};
