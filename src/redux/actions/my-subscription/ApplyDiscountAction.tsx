
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { ApplyDiscountRequest, ApplyDiscountRequestError, ApplyDiscountRequestSuccess } from "../../slices/my-subcription/ApplyDiscountSlice";

export const ApplyDiscountApi = (data: any) => async (dispatch: AppDispatch) => {

    try {
        dispatch(ApplyDiscountRequest());
        api.get(
            `${endpoints.applyDiscount}?discount=${data.discount}`,

        )
            .then((resp) => {
                return dispatch(ApplyDiscountRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(ApplyDiscountRequestError(_error));
            });
    } catch (error) { }
};
