
import api from "@/src/lib/api";
import { getLibraryDataRequest, getLibraryDataRequestError, getLibraryDataRequestSuccess } from "../../slices/my-library/GetLibrarySlice";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";

export const GetMyLibraryApi = (search?: string, sort?: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getLibraryDataRequest());
        api.get(
            endpoints.myLibrary, { params: { search, sort_by: sort } }
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getLibraryDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getLibraryDataRequestError(_error));
            });
    } catch (error) { }
};
