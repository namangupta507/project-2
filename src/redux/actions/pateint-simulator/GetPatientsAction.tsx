
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getPatientsDataRequest, getPatientsDataRequestError, getPatientsDataRequestSuccess } from "../../slices/patient-simulator/GetPateintsSlice";

interface GetPatientsParams {
    q?: string;
    page?: number;
    limit?: number;
    category?: string;
    level?: string;
}

export const GetPatientsDataApi = (params: GetPatientsParams = {}) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getPatientsDataRequest());
        api.get(
            `${endpoints.getPatients}`, {
            params: params
        }
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getPatientsDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getPatientsDataRequestError(_error));
            });
    } catch (error) { }
};
