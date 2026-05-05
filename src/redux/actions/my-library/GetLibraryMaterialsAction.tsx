
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getLibraryMaterialsRequest, getLibraryMaterialsRequestError, getLibraryMaterialsRequestSuccess } from "../../slices/my-library/GetLIbraryMaterialsSlice";

export const GetLibraryMaterialsApi = (id: string, type?: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getLibraryMaterialsRequest());
        api.get(
            type === 'folder' ? `${endpoints.folderMaterials}${id}/` : `${endpoints.libraryMaterials}${id}/`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getLibraryMaterialsRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getLibraryMaterialsRequestError(_error));
            });
    } catch (error) { }
};
