
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getChatHistoryRequest, getChatHistoryRequestError, getChatHistoryRequestSuccess } from "../../slices/chat/GetChatHistory";

export const GetChatHistoryApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getChatHistoryRequest());
        api.get(
            `${endpoints.chatHistory}`
        )
            .then((resp) => {
                return dispatch(getChatHistoryRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getChatHistoryRequestError(_error));
            });
    } catch (error) { }
};
