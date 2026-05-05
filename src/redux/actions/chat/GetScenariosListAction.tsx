
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getScenariosListRequest, getScenariosListRequestError, getScenariosListRequestSuccess } from "../../slices/chat/GetScenariosSlice";

export const GetScenariosListApi = (is_public?: boolean) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getScenariosListRequest());
        api.get(
            `${endpoints.getScenariosList}`, {
            params: {
                is_public
            }
        },
        )
            .then((resp) => {
                return dispatch(getScenariosListRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getScenariosListRequestError(_error));
            });
    } catch (error) { }
};
