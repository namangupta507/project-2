
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getTagsRequest, getTagsRequestError, getTagsRequestSuccess } from "../../slices/calendar/GetTagsSlice";

export const GetTagsApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getTagsRequest());
        api.get(
            `${endpoints.tags}`
        )
            .then((resp) => {
                return dispatch(getTagsRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getTagsRequestError(_error));
            });
    } catch (error) { }
};
