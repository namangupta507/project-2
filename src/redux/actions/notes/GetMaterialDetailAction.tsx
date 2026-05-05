
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getMaterialsDetailRequest, getMaterialsDetailRequestError, getMaterialsDetailRequestSuccess } from "../../slices/notes/GetMaterialDetailSlice";

export const GetMaterialsDetailApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getMaterialsDetailRequest());
        api.get(
            `${endpoints.getMaterialDetail}?id=${id}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getMaterialsDetailRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getMaterialsDetailRequestError(_error));
            });
    } catch (error) { }
};
