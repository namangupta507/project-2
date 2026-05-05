// src/redux/actions/live-lecture/GetLectureDetailAction.ts
import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import {
    getLectureDetailRequest,
    getLectureDetailSuccess,
    getLectureDetailError,
} from "../../slices/live-lecture/GetLectureDetailSlice";

export const GetLectureDetailApi = (lectureId: string) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(getLectureDetailRequest());
            
            const url = `${endpoints.recordLecture}${lectureId}/`;
            
            const response = await api.get(url);
            
            return dispatch(getLectureDetailSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(getLectureDetailError(_error));
        }
    };
};