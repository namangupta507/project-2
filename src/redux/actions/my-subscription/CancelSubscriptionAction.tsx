
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { CancelSubscriptionRequest, CancelSubscriptionRequestError, CancelSubscriptionRequestSuccess } from "../../slices/my-subcription/CancelSubscription";

export const CancelSubscriptionApi = (data: any) => async (dispatch: AppDispatch) => {

    try {
        dispatch(CancelSubscriptionRequest());
        api.post(
            `${endpoints.cancelSubscription}`,
            data
        )
            .then((resp) => {
                return dispatch(CancelSubscriptionRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(CancelSubscriptionRequestError(_error));
            });
    } catch (error) { }
};
