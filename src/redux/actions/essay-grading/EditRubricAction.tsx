import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { editRubricAssignmentRequest, editRubricAssignmentRequestError, editRubricAssignmentRequestSuccess } from "../../slices/essay-grading/EditRubricSlice";

export const EditRubricAPI = (essayId: string, attemptId: string, rubricId: string, rubricData: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(editRubricAssignmentRequest());
            const response = await api.patch(
                `/essay-grade/${essayId}/attempt/${attemptId}/rubric/${rubricId}/update-score-levels/`,
                rubricData,
            );
            return dispatch(editRubricAssignmentRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(editRubricAssignmentRequestError(_error));
        }
    };
};
