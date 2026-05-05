
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { upgradeSubscriptionRequest, upgradeSubscriptionRequestError, upgradeSubscriptionRequestSuccess } from "../../slices/my-subcription/UpgradeSubscriptionSlice";

export const UpgradeSubscriptionApi = (data: any) => async (dispatch: AppDispatch) => {

    try {
        dispatch(upgradeSubscriptionRequest());
        api.post(
            `${endpoints.upgradeSubscription}`, data
        )
            .then((resp) => {
                return dispatch(upgradeSubscriptionRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(upgradeSubscriptionRequestError(_error));
            });
    } catch (error) { }
};
