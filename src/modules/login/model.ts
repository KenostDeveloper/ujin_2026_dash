import { ref } from "vue";
import { AxiosError } from "axios";
import { toast } from "vue-sonner";
import { login } from "@/entities/auth/api";
import { useAuthStore } from "@/entities/auth/model";
import { useRouter } from "vue-router";

const isLoading = ref(false);

export function useLogin() {
    const auth = useAuthStore();
    const router = useRouter();

    async function submitLogin({
        email,
        password,
    }: {
        email: string;
        password: string;
    }) {
        try {
            isLoading.value = true;

            const { data } = await login({
                email,
                password,
            });

            await auth.setTokens(data);

            try {
                await auth.fetchMe();
            } catch (error) {
                console.error("Не удалось получить пользователя:", error);
            }

            toast.success("Вход выполнен успешно");

            await router.push("/complex");
        } catch (e) {
            console.error("Ошибка авторизации:", e);

            if (e instanceof AxiosError) {
                if (e.response?.status === 401) {
                    toast.error("Неверная почта или пароль");
                    return;
                }

                if (e.response?.status === 422) {
                    toast.error("Проверьте корректность введенных данных");
                    return;
                }

                if (e.response?.status === 403) {
                    toast.error("Доступ запрещен");
                    return;
                }
            }

            toast.error("Не удалось войти. Попробуйте позже");
        } finally {
            isLoading.value = false;
        }
    }

    return {
        submitLogin,
        isLoading,
    };
}
