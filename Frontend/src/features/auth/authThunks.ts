import * as authAPI from "@/api/auth";
import type { ApiError, LoginCredentials, User } from "@/types/AuthTypes";
import { createAsyncThunk } from "@reduxjs/toolkit";

import { handleThunkError } from "../util";
import { setOnline } from "../system/systemSlice";

export const login = createAsyncThunk<
  User,
  LoginCredentials,
  {
    rejectValue: ApiError;
  }
>(
  "auth/login",
  async (credentials, { dispatch, rejectWithValue }) => {
    try {
      await authAPI.login(credentials);

      dispatch(setOnline(true));

      return await dispatch(fetchMe()).unwrap();
    } catch (error) {
      const apiError = handleThunkError(error, dispatch);

      return rejectWithValue(apiError);
    }
  },
);

export const logout = createAsyncThunk<
  void,
  void,
  {
    rejectValue: ApiError;
  }
>(
  "auth/logout",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await authAPI.logout();

      dispatch(setOnline(true));
    } catch (error) {
      const apiError = handleThunkError(error, dispatch);

      return rejectWithValue(apiError);
    }
  },
);

export const fetchMe = createAsyncThunk<
  User,
  void,
  {
    rejectValue: ApiError;
  }
>(
  "auth/me",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const response = await authAPI.me();

      dispatch(setOnline(true));

      return response.data;
    } catch (error) {
      const apiError = handleThunkError(error, dispatch);

      return rejectWithValue(apiError);
    }
  },
);