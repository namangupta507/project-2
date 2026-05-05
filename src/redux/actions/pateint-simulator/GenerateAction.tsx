import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { generateRequest, generateRequestError, generateRequestSuccess } from "../../slices/patient-simulator/GenerateSlice";
import { getErrorMessage } from "@/src/lib/constants";

export const GeneratePateintSimulatorAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(generateRequest());
            const response = await api.post(
                endpoints.generatePatientSimulator,
                data
            );
            return dispatch(generateRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(generateRequestError(_error));
        }
    };
};
