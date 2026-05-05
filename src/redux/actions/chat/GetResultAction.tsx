
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getScenarioResultRequest, getScenarioResultRequestError, getScenarioResultRequestSuccess } from "../../slices/chat/GetResultSlice";

export const GetScenarioResultApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getScenarioResultRequest());
        api.get(
            `${endpoints.scenarioResult(id)}`
        )
            .then((resp) => {
                return dispatch(getScenarioResultRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getScenarioResultRequestError(_error));
            });
    } catch (error) { }
};
