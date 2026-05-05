import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { createAIScenarioRequest, createAIScenarioRequestError, createAIScenarioRequestSuccess } from "../../slices/chat/CreateAiScenarioSlice";

export const CreateAIScenarioAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createAIScenarioRequest());
            const response = await api.post(
                endpoints.aiScenario,
                data,
            );
            return dispatch(createAIScenarioRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                // data: error?.response?.data?.message || error?.response?.data?.detail?.[0] || error?.response?.data?.detail,
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(createAIScenarioRequestError(_error));
        }
    };
};
