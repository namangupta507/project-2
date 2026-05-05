
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getScenariosDetailRequest, getScenariosDetailRequestError, getScenariosDetailRequestSuccess } from "../../slices/chat/ScenarioDetailSlice";

export const GetScenarioDetailApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getScenariosDetailRequest());
        api.get(
            `${endpoints.getScenarioDetail}${id}`,
        )
            .then((resp) => {
                return dispatch(getScenariosDetailRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getScenariosDetailRequestError(_error));
            });
    } catch (error) { }
};
