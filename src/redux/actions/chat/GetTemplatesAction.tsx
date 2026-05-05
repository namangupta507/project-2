
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getChatTemplatesRequest, getChatTemplatesRequestError, getChatTemplatesRequestSuccess } from "../../slices/chat/GetTemplatesSlice";

// interface query {
//     search?: string;
//     library?: string
// }

export const GetChatTemplatesApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getChatTemplatesRequest());
        api.get(
            `${endpoints.getChatTemplates}`,
        )
            .then((resp) => {
                return dispatch(getChatTemplatesRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getChatTemplatesRequestError(_error));
            });
    } catch (error) { }
};
