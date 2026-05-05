
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getAllLibraryDataRequest, getAllLibraryDataRequestError, getAllLibraryDataRequestSuccess } from "../../slices/profile/GetAllLibrariesSlice";

export const GetAllLibrariesApi = (search?: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getAllLibraryDataRequest());
        api.get(
            endpoints.allLibrary, { params: { q: search } }
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getAllLibraryDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getAllLibraryDataRequestError(_error));
            });
    } catch (error) { }
};
