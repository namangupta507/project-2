
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getCategoriesAndLevelsRequest, getCategoriesAndLevelsRequestError, getCategoriesAndLevelsRequestSuccess } from "../../slices/patient-simulator/GetCategoriesAndLevelsSlice";
import { getErrorMessage } from "@/src/lib/constants";

export const GetCategoriesAndLevelsApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getCategoriesAndLevelsRequest());
        api.get(
            endpoints.getCategoriesAndLevels
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getCategoriesAndLevelsRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getCategoriesAndLevelsRequestError(_error));
            });
    } catch (error) { }
};
