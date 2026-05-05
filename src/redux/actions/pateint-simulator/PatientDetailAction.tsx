
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getPatientsDetailRequest, getPatientsDetailRequestSuccess } from "../../slices/patient-simulator/PatientDetailSlice";
import { getPatientsDataRequestError } from "../../slices/patient-simulator/GetPateintsSlice";

export const GetPatientDetailApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getPatientsDetailRequest());
        api.get(
            `${endpoints.getPatientDetail}`, {
            params: { id }
        }
        )
            .then((resp) => {
                return dispatch(getPatientsDetailRequestSuccess(resp?.data));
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
