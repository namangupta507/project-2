
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getLibraryByIdRequest, getLibraryByIdRequestError, getLibraryByIdRequestSuccess } from "../../slices/my-library/GetLibraryByIdSlice";

export const GetLibraryByIdApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getLibraryByIdRequest());
        api.get(
            `${endpoints.libraryById}/${id}`,
        )
            .then((resp) => {
                return dispatch(getLibraryByIdRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getLibraryByIdRequestError(_error));
            });
    } catch (error) { }
};
