import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { BuySubscriptionRequest, BuySubscriptionRequestError, BuySubscriptionRequestSuccess } from "../../slices/subscription/BuySubscriptionSlice";

export const BuySubscriptionAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(BuySubscriptionRequest());
            const response = await api.post(
                endpoints.buySubscription,
                data
            );
            return dispatch(BuySubscriptionRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(BuySubscriptionRequestError(_error));
        }
    };
};
