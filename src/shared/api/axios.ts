import axios, {
    type AxiosInstance,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/entities/auth/model";

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
    __isRetryRequest?: boolean;
}

interface AuthTokens {
    access_token: string;
    refresh_token: string;
    token_type: string;
}

const api: AxiosInstance = axios.create({
    baseURL:
        import.meta.env.VITE_BASE_API || "https://dev-api.easypayments.online",
    withCredentials: true,
});

export const plainApi = axios.create({
    baseURL:
        import.meta.env.VITE_BASE_API || "https://dev-api.easypayments.online",
    withCredentials: true,
});

api.interceptors.request.use(
    (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
        const auth = useAuthStore();

        auth.hydrateFromStorage();

        const accessToken = auth.token || localStorage.getItem("token");

        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
);

api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: any) => {
        const originalRequest: CustomAxiosRequestConfig | undefined =
            error.config;

        if (!originalRequest) {
            return Promise.reject(error);
        }

        if (
            error.response?.status === 403 &&
            !originalRequest.url?.includes("/dashboard")
        ) {
            window.location.href = "/forbidden";
            return Promise.reject(error);
        }

        if (
            error.response?.status === 401 &&
            !originalRequest.__isRetryRequest &&
            !originalRequest.url?.includes("/api/auth/token") &&
            !originalRequest.url?.includes("/api/auth/refresh") &&
            !originalRequest.url?.includes("/api/auth/logout")
        ) {
            const refresh = localStorage.getItem("refresh_token");

            if (!refresh) {
                const auth = useAuthStore();
                auth.clearAuth();

                return Promise.reject(new Error("unauthorized"));
            }

            try {
                const auth = useAuthStore();

                const { data } = await plainApi.post<AuthTokens>(
                    "/api/auth/refresh",
                    null,
                    {
                        params: {
                            refresh_token: refresh,
                        },
                    },
                );

                await auth.setTokens(data);

                originalRequest.__isRetryRequest = true;
                originalRequest.headers.Authorization = `Bearer ${data.access_token}`;

                return api(originalRequest);
            } catch {
                const auth = useAuthStore();
                auth.clearAuth();

                return Promise.reject(new Error("unauthorized"));
            }
        }

        return Promise.reject(error);
    },
);

export default api;
