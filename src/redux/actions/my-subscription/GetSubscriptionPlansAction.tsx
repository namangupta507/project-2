
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getMySubscriptionPlansRequest, getMySubscriptionPlansRequestError, getMySubscriptionPlansRequestSuccess } from "../../slices/my-subcription/GetSubscriptionPlansSlice";

export const GetMySubscriptionPlansApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getMySubscriptionPlansRequest());
        api.get(
            `${endpoints.mySubscriptionPlans}`
        )
            .then((resp) => {
                return dispatch(getMySubscriptionPlansRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getMySubscriptionPlansRequestError(_error));
            });
    } catch (error) { }
};
