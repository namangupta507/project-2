
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getTestAndQuizesRequest, getTestAndQuizesRequestError, getTestAndQuizesRequestSuccess } from "../../slices/test-and-quizes/GetTestAndQuizesSlice";

interface query {
    search?: string;
    library?: string
}

export const GetTestAndQuizesApi = ({ search, library }: query) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getTestAndQuizesRequest());
        api.get(
            `${endpoints.getTestAndQuizes}`,
            {
                params: {
                    q: search,
                    library: library
                }
            }
        )
            .then((resp) => {
                return dispatch(getTestAndQuizesRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getTestAndQuizesRequestError(_error));
            });
    } catch (error) { }
};
