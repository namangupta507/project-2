import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { deleteEssayAssignmentRequest, deleteEssayAssignmentRequestError, deleteEssayAssignmentRequestSuccess } from "../../slices/essay-grading/DeleteEssayGradingSlice";

export const DeleteEssayAssignmentAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(deleteEssayAssignmentRequest());
            const response = await api.delete(
                `${endpoints.deleteEssayAssignment}${data}/`,
            );
            return dispatch(deleteEssayAssignmentRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(deleteEssayAssignmentRequestError(_error));
        }
    };
};
