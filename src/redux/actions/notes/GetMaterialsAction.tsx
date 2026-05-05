
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getMaterialsDataRequest, getMaterialsDataRequestError, getMaterialsDataRequestSuccess } from "../../slices/notes/GetMaterialsSlice";

type GetMaterialsParams = {
    page?: number;
    limit?: number;
    search?: string;
    library?: string;
};

export const GetMaterialsDataApi = ({ page, limit, search, library }: GetMaterialsParams) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getMaterialsDataRequest());
        api.get(
            `${endpoints.getMaterials}`, { params: { page, limit, q: search, library } }
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getMaterialsDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getMaterialsDataRequestError(_error));
            });
    } catch (error) { }
};
