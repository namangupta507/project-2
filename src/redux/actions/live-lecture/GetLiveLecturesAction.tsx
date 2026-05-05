// src/redux/actions/live-lecture/GetLiveLecturesAction.ts
import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import {
    getLiveLecturesRequest,
    getLiveLecturesSuccess,
    getLiveLecturesError,
} from "../../slices/live-lecture/GetLiveLecturesSlice";

export const GetLiveLecturesApi = (libraryId: string | null, search: string = "") => {
    return async (dispatch: AppDispatch) => {
        if (!libraryId) {
            return;
        }
        
        try {
            dispatch(getLiveLecturesRequest());
            
            const url = `${endpoints.recordLectureByLibrary}${libraryId}/?search=${search}`;
            
            const response = await api.get(url);
            return dispatch(getLiveLecturesSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(getLiveLecturesError(_error));
        }
    };
};