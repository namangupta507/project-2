
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getAudioRecapDataRequest, getAudioRecapDataRequestError, getAudioRecapDataRequestSuccess } from "../../slices/audio-recap/GetAudioRecapSlice";

export const GetAudioRecapDataApi = (library: string, search?: string) => async (dispatch: AppDispatch) => {
    const params: Record<string, string> = {};
    if (library) {
        params.library = library
    }
    if (search) {
        params.q = search
    }

    try {
        dispatch(getAudioRecapDataRequest());
        api.get(
            `${endpoints.getAudioRecap}`, {
            params: params
        }
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getAudioRecapDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getAudioRecapDataRequestError(_error));
            });
    } catch (error) { }
};
