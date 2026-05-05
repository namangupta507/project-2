import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { UpdateDefaultLibraryRequest, UpdateDefaultLibraryRequestError, UpdateDefaultLibraryRequestSuccess } from "../../slices/auth/UpdateDefaultLibrarySlice";
import { getErrorMessage } from "@/src/lib/constants";

export const UpdateDefaultLibraryAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(UpdateDefaultLibraryRequest());
            const response = await api.patch(
                endpoints.updateDefaultLibrary(data),
                data
            );
            return dispatch(UpdateDefaultLibraryRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(UpdateDefaultLibraryRequestError(_error));
        }
    };
};
