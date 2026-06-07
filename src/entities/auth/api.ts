import api, { plainApi } from "@/shared/api/axios";

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AuthTokens {
    access_token: string;
    refresh_token: string;
    token_type: string;
}

export interface CurrentUser {
    id: number;
    email: string;
    full_name: string;
    company_name: string;
    role: string;
    complex_id: number;
    is_active: boolean;
    is_admin: boolean;
}

export function login(payload: LoginPayload) {
    return plainApi.post<AuthTokens>("/api/auth/token", payload);
}

export function refreshToken(refresh_token: string) {
    return plainApi.post<AuthTokens>("/api/auth/refresh", null, {
        params: {
            refresh_token,
        },
    });
}

export function getCurrentUser() {
    return api.get<CurrentUser>("/api/auth/me");
}

export function logoutApi() {
    return api.post<string>("/api/auth/logout");
}
