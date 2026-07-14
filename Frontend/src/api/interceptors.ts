import type { AxiosInstance } from "axios";

import axiosRetry from "axios-retry";
export const setupAuthInterceptor = (api: AxiosInstance) => {
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (!error.response) {
        error.userMessage = "Sever is unreachable. Please try again later";
      }
      return Promise.reject(error);
    },
  );
  api.interceptors.request.use((config) => {
    const csrfToken = document.cookie
      .split("; ")
      .find((row) => row.startsWith("csrftoken"))
      ?.split("=")[1];

    if (csrfToken) {
      config.headers["X-CSRFToken"] = csrfToken;
    }
    return config;
  });
};

export const setupRetryInterceptor = (api: AxiosInstance) => {
  axiosRetry(api, {
    retries: 3,

    retryDelay: (retryCount) => {
      return retryCount * 1000;
    },

    retryCondition: (error) => {
      const status = error.response?.status;
      return (
        axiosRetry.isNetworkOrIdempotentRequestError(error) ||
        [408, 429, 502, 503, 504].includes(status ?? 0)
      );
    },
  });
};

// 408 Request Timeout
// 429 Too Many Requests
// 502 Bad Gateway
// 503 Service Unavailable
// 504 Gateway Timeout
