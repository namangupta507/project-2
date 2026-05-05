
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getFlashCardsDataRequest, getFlashCardsDataRequestError, getFlashCardsDataRequestSuccess } from "../../slices/flash-card/GetFlashCardsDataSlice";

interface FlashCardQuery {
    search?: string;
    folder?: string[];
    library?: string
}

export const GetFlashCardsDataApi =
    ({ search, folder, library }: FlashCardQuery) =>
        async (dispatch: AppDispatch) => {

            try {
                dispatch(getFlashCardsDataRequest());

                const resp = await api.get(
                    `${endpoints.getFlashCards}`,
                    {
                        params: {
                            q: search,
                            folder: folder,
                            library: library
                        }
                    }
                );

                dispatch(getFlashCardsDataRequestSuccess(resp?.data));

            } catch (error: any) {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };

                dispatch(getFlashCardsDataRequestError(_error));
            }
        };
