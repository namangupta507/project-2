
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { PauseSubscriptionRequest, PauseSubscriptionRequestError, PauseSubscriptionRequestSuccess } from "../../slices/my-subcription/PauseSubscriptionSlice";

export const PauseSubscriptionApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(PauseSubscriptionRequest());
        api.patch(
            `${endpoints.pauseSubscription}`
        )
            .then((resp) => {
                return dispatch(PauseSubscriptionRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(PauseSubscriptionRequestError(_error));
            });
    } catch (error) { }
};
