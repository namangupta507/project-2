import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { deleteFlashCardSetRequest, deleteFlashCardSetRequestError, deleteFlashCardSetRequestSuccess } from "../../slices/flash-card/DeleteFlashCardSetSlice";

export const DeleteFlashCardSetAPI = (data: any) => {

    return async (dispatch: AppDispatch) => {
        try {
            dispatch(deleteFlashCardSetRequest());
            const response = await api.delete(
                `${endpoints.deleteFlashCardSet}${data}/`
            );
            return dispatch(deleteFlashCardSetRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(deleteFlashCardSetRequestError(_error));
        }
    };
};
