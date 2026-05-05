
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { getErrorMessage } from "@/src/lib/constants";
import { AppDispatch } from "@/src/redux/store";
import { getCopyLinkUserDataRequest, getCopyLinkUserDataRequestError, getCopyLinkUserDataRequestSuccess } from "@/src/redux/slices/notes/copy-link/GetUserDataSlice";

export const GetCopyUrlUserDataApi = (data: any) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getCopyLinkUserDataRequest());
        api.get(
            `${endpoints.getCopyLinkUserData}?token=${data}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getCopyLinkUserDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getCopyLinkUserDataRequestError(_error));
            });
    } catch (error) { }
};
