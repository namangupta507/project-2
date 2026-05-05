
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getConfigurationDataRequest, getConfigurationDataRequestError, getConfigurationDataRequestSuccess } from "../../slices/audio-recap/GetConfigurationDataSlice";

export const GetConfigurationDataApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getConfigurationDataRequest());
        api.get(
            `${endpoints.getConfigurationData}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getConfigurationDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getConfigurationDataRequestError(_error));
            });
    } catch (error) { }
};
