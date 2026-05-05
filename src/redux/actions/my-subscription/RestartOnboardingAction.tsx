
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { RestartOnboardingRequest, RestartOnboardingRequestError, RestartOnboardingRequestSuccess } from "../../slices/my-subcription/RestartOnboardingSlice";

export const RestartOnboardingApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(RestartOnboardingRequest());
        api.patch(
            `${endpoints.restartOnboarding}`,
        )
            .then((resp) => {
                return dispatch(RestartOnboardingRequestSuccess(resp?.data));
            })      
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(RestartOnboardingRequestError(_error));
            });
    } catch (error) { }
};
