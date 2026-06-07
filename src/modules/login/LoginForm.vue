<script setup lang="ts">
import { useLogin } from "./model";
import { toTypedSchema } from "@vee-validate/zod";
import { useForm } from "vee-validate";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";

const formSchema = toTypedSchema(
    z.object({
        email: z
            .string({
                required_error: "Это поле обязательно для заполнения",
            })
            .email("Введите корректный email адрес"),
        password: z.string({
            required_error: "Это поле обязательно для заполнения",
        }),
    }),
);

const { handleSubmit } = useForm({
    validationSchema: formSchema,
});

const { submitLogin, isLoading } = useLogin();

const onSubmit = handleSubmit(async (values) => {
    await submitLogin(values);
});
</script>

<template>
    <div class="min-h-dvh w-full lg:grid lg:grid-cols-2">
        <div class="flex flex-col items-center justify-center py-12">
            <div class="mx-auto grid w-[350px] gap-6">
                <div class="grid gap-2">
                    <h1 class="text-3xl font-bold">Ujin умные дисплеи</h1>
                    <p class="text-balance text-muted-foreground">
                        Введите свою почту и пароль для входа в аккаунт
                    </p>
                </div>

                <form class="grid gap-4" @submit.prevent="onSubmit">
                    <FormField v-slot="{ componentField }" name="email">
                        <FormItem>
                            <FormLabel>Почта</FormLabel>
                            <FormControl>
                                <Input
                                    type="email"
                                    placeholder="email@example.com"
                                    v-bind="componentField"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    </FormField>

                    <FormField v-slot="{ componentField }" name="password">
                        <FormItem>
                            <FormLabel>Пароль</FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    v-bind="componentField"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    </FormField>

                    <Button type="submit" class="w-full" :disabled="isLoading">
                        <span v-if="!isLoading">Войти</span>

                        <div
                            v-else
                            class="flex items-center justify-center gap-2"
                        >
                            <Spinner class="h-4 w-4" />
                            <span>Вход...</span>
                        </div>
                    </Button>
                </form>
            </div>
        </div>

        <div class="hidden bg-muted lg:block">
            <img
                src="/auth.webp"
                alt="Image"
                class="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
        </div>
    </div>
</template>
