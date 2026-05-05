import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { getErrorMessage } from "@/src/lib/constants";
import { AppDispatch } from "@/src/redux/store";
import { GenerateCopyUrlTokensRequest, GenerateCopyUrlTokensRequestError, GenerateCopyUrlTokensRequestSuccess } from "@/src/redux/slices/notes/copy-link/GenerateTokenSlice";

export const GenerateCopyUrlTokenAPI = (data: any, type?: string) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(GenerateCopyUrlTokensRequest());
            const response = await api.post(
                type === 'tests' ? `${endpoints.generateTestsCopyUrl}` : `${endpoints.generateCopyUrl}`,
                data
            );
            return dispatch(GenerateCopyUrlTokensRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(GenerateCopyUrlTokensRequestError(_error));
        }
    };
};
