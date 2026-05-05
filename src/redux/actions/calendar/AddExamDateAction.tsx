import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { AddExamDateRequest, AddExamDateRequestError, AddExamDateRequestSuccess } from "../../slices/calendar/AddExamDateSlice";

export const AddExamDateAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(AddExamDateRequest());
            const response = await api.post(
                `${endpoints.addExamDate}`,
                data
            );
            return dispatch(AddExamDateRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(AddExamDateRequestError(_error));
        }
    };
};
