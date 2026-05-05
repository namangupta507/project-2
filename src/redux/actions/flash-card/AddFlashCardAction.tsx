import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { addFlashCardRequest, addFlashCardRequestError, addFlashCardRequestSuccess } from "../../slices/flash-card/AddFlashCardSlice";

export const AddFlashCardAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(addFlashCardRequest());
            const response = await api.post(
                endpoints.addFlashCards,
                data,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );
            return dispatch(addFlashCardRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(addFlashCardRequestError(_error));
        }
    };
};
