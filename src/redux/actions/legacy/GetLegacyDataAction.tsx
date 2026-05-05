
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getLegacyDataRequest, getLegacyDataRequestError, getLegacyDataRequestSuccess } from "../../slices/legacy/GetLegacyDataSlice";

export const GetLegacyDataApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getLegacyDataRequest());
        api.get(
            `${endpoints.getLegacy}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getLegacyDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getLegacyDataRequestError(_error));
            });
    } catch (error) { }
};
