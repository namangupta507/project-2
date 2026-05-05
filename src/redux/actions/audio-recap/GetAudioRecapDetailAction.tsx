
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getAudioRecapDetailRequest, getAudioRecapDetailRequestError, getAudioRecapDetailRequestSuccess } from "../../slices/audio-recap/GetAudioRecapDetailSlice";

export const GetAudioRecapDetailApi = (id: string) => async (dispatch: AppDispatch) => {
    try {
        dispatch(getAudioRecapDetailRequest());
        api.get(
            `${endpoints.getAudioRecapDetail}${id}`, {
        }
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getAudioRecapDetailRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getAudioRecapDetailRequestError(_error));
            });
    } catch (error) { }
};
