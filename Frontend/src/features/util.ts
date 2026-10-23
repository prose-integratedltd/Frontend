import axios from "axios";
import type { ApiError } from "@/types/AuthTypes";
import { setOnline } from "./system/systemSlice";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";

export function parseApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    // Server responded
    if (error.response) {
      return {
        status: error.response.status,
        message:
          error.response.data?.message ??
          error.response.data?.detail ??
          "An unexpected server error occurred.",
        errors: error.response.data?.errors,
      };
    }

    // No response from server
    return {
      message: error.message
        // "Server is unreachable. Please check your connection or try again later.",
    };

  }

  return {
    message: "Something went wrong.",
  };
}
export function handleThunkError(
  error: unknown,
  dispatch: ThunkDispatch<any, any, UnknownAction>,
): ApiError {
  const apiError = parseApiError(error);

  // Update connectivity state
  dispatch(setOnline(!apiError.isNetworkError));

  return apiError;
}
