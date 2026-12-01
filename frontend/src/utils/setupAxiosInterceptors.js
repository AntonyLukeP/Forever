import axios from "axios";

const AUTH_ENDPOINTS = ["/api/users/login", "/api/users/register"];

/**
 * Registers a global Axios response interceptor that triggers `onSessionExpired`
 * when any authenticated API call returns 401 Unauthorized.
 * Returns a cleanup function that ejects the interceptor.
 */
export const setupAxiosInterceptors = (store, onSessionExpired) => {
    let isHandlingExpiry = false;

    const interceptorId = axios.interceptors.response.use(
        (response) => response,
        (error) => {
            const status = error?.response?.status;
            const requestUrl = error?.config?.url || "";
            const isAuthEndpoint = AUTH_ENDPOINTS.some((path) => requestUrl.includes(path));
            const hasSession = Boolean(
                localStorage.getItem("userToken") || store.getState().auth.user
            );

            if (status === 401 && !isAuthEndpoint && hasSession && !isHandlingExpiry) {
                isHandlingExpiry = true;
                try {
                    onSessionExpired();
                } finally {
                    setTimeout(() => {
                        isHandlingExpiry = false;
                    }, 1000);
                }
            }

            return Promise.reject(error);
        }
    );

    return () => {
        axios.interceptors.response.eject(interceptorId);
    };
};
