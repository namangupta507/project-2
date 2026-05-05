import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { increementDecreementRequest, increementDecreementRequestError, increementDecreementRequestSuccess } from "../../slices/flash-card/IncreementDecreementSlice";

export const IncreeementDecreementAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(increementDecreementRequest());
            const response = await api.post(
                endpoints.increementDecreement,
                data,
            );
            localStorage.removeItem("selectedFolderId");
            return dispatch(increementDecreementRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(increementDecreementRequestError(_error));
        }
    };
};
