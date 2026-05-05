
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { subscriptionPlansRequest, subscriptionPlansRequestError, subscriptionPlansRequestSuccess } from "../../slices/subscription/GetSubscriptionPlansSlice";

export const GetSubscriptionPlansApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(subscriptionPlansRequest());
        api.get(
            endpoints.getSubscriptionPlans,
        )
            .then((resp) => {
                console.log(resp, "reso of subscription plans")
                return dispatch(subscriptionPlansRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(subscriptionPlansRequestError(_error));
            });
    } catch (error) { }
};
