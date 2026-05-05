import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { createScenarioRequest, createScenarioRequestError, createScenarioRequestSuccess } from "../../slices/chat/CreateScenarioSlice";

export const CreateScenarioAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createScenarioRequest());
            const response = await api.post(
                endpoints.createScenario,
                data,
            );
            return dispatch(createScenarioRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(createScenarioRequestError(_error));
        }
    };
};
