import { defineStore } from "pinia";
import { ref } from "vue";
import { getCurrentUser, logoutApi, refreshToken } from "./api";

interface Tokens {
    access_token: string;
    refresh_token?: string;
    token_type?: string;
}

interface JwtPayload {
    permissions?: string[];
}

export const useAuthStore = defineStore("auth", () => {
    const userId = ref<number | null>(null);
    const email = ref<string | null>(null);
    const fullName = ref<string | null>(null);
    const companyName = ref<string | null>(null);
    const role = ref<string | null>(null);
    const complexId = ref<number | null>(null);
    const isActive = ref<boolean | null>(null);
    const isAdmin = ref<boolean>(false);

    const token = ref<string | null>(null);
    const permissions = ref<string[]>([]);

    const isRestored = ref(false);
    const isLoading = ref(false);

    const restoreAttempts = ref(0);
    const MAX_RESTORE_ATTEMPTS = 3;

    function hydrateFromStorage(): void {
        const savedToken = localStorage.getItem("token");

        if (savedToken && !token.value) {
            token.value = savedToken;
            parsePermissions(savedToken);
        }
    }

    async function setTokens({
        access_token,
        refresh_token,
    }: Tokens): Promise<void> {
        token.value = access_token;

        localStorage.setItem("token", access_token);

        if (refresh_token) {
            localStorage.setItem("refresh_token", refresh_token);
        }

        parsePermissions(access_token);

        restoreAttempts.value = 0;
    }

    function parsePermissions(accessToken: string): void {
        try {
            const parts = accessToken.split(".");
            const payload = parts[1];

            if (!payload) {
                permissions.value = [];
                return;
            }

            const decodedPayload: JwtPayload = JSON.parse(
                base64UrlDecode(payload),
            );

            permissions.value = decodedPayload.permissions || [];
        } catch {
            permissions.value = [];
        }
    }

    async function fetchMe(): Promise<void> {
        const { data } = await getCurrentUser();

        userId.value = data.id;
        email.value = data.email;
        fullName.value = data.full_name;
        companyName.value = data.company_name;
        role.value = data.role;
        complexId.value = data.complex_id;
        isActive.value = data.is_active;
        isAdmin.value = data.is_admin;
    }

    function base64UrlDecode(base64Url: string): string {
        let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const padding = "=".repeat((4 - (base64.length % 4)) % 4);
        base64 += padding;

        return decodeURIComponent(escape(window.atob(base64)));
    }

    function clearAuth(): void {
        userId.value = null;
        email.value = null;
        fullName.value = null;
        companyName.value = null;
        role.value = null;
        complexId.value = null;
        isActive.value = null;
        isAdmin.value = false;

        token.value = null;
        permissions.value = [];
        restoreAttempts.value = 0;

        localStorage.removeItem("token");
        localStorage.removeItem("refresh_token");
    }

    async function logout(): Promise<void> {
        try {
            if (token.value) {
                await logoutApi();
            }
        } catch {
        } finally {
            clearAuth();
            isRestored.value = false;
        }
    }

    async function restoreAuth(): Promise<boolean> {
        if (restoreAttempts.value >= MAX_RESTORE_ATTEMPTS) {
            console.warn("Превышено максимальное количество попыток");
            clearAuth();
            isRestored.value = true;
            return false;
        }

        if (isLoading.value) {
            return false;
        }

        isLoading.value = true;
        restoreAttempts.value += 1;

        try {
            hydrateFromStorage();

            const access = localStorage.getItem("token");
            const refresh = localStorage.getItem("refresh_token");

            if (!access && !refresh) {
                isRestored.value = true;
                return false;
            }

            if (access) {
                try {
                    token.value = access;
                    parsePermissions(access);

                    await fetchMe();

                    isRestored.value = true;
                    restoreAttempts.value = 0;

                    return true;
                } catch {}
            }

            if (!refresh) {
                clearAuth();
                isRestored.value = true;
                return false;
            }

            const { data } = await refreshToken(refresh);

            await setTokens(data);
            await fetchMe();

            isRestored.value = true;
            return true;
        } catch (error) {
            console.error("Ошибка восстановления сессии:", error);

            clearAuth();
            isRestored.value = true;

            return false;
        } finally {
            isLoading.value = false;
        }
    }

    const controlRequiredPermissions = (
        required_permissions: string[],
    ): boolean => {
        return required_permissions.every((permission) =>
            permissions.value.includes(permission),
        );
    };

    return {
        userId,
        email,
        fullName,
        companyName,
        role,
        complexId,
        isActive,
        isAdmin,

        token,
        permissions,
        isRestored,
        isLoading,
        restoreAttempts,

        hydrateFromStorage,
        setTokens,
        fetchMe,
        clearAuth,
        logout,
        restoreAuth,
        controlRequiredPermissions,
    };
});
