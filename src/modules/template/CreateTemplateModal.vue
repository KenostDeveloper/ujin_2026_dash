<script lang="ts" setup>
import { createReusableTemplate, useMediaQuery } from "@vueuse/core";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";
import { LoaderCircle } from "@lucide/vue";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import {
    createTemplate,
    type CreateTemplatePayload,
    type DisplayTemplate,
} from "@/entities/template/api";

const [UseTemplate, GridForm] = createReusableTemplate();

const router = useRouter();
const isDesktop = useMediaQuery("(min-width: 768px)");

withDefaults(
    defineProps<{
        buttonText?: string;
        buttonVariant?:
            | "default"
            | "outline"
            | "secondary"
            | "ghost"
            | "link"
            | "destructive";
    }>(),
    {
        buttonText: "Добавить шаблон",
        buttonVariant: "default",
    },
);

const emit = defineEmits<{
    created: [template: DisplayTemplate];
}>();

const isOpen = ref(false);
const isSaving = ref(false);

type TemplateTheme = "dark" | "light";

const formData = ref<{
    name: string;
    theme: TemplateTheme;
}>({
    name: "",
    theme: "dark",
});

const isSubmitDisabled = computed(
    () => isSaving.value || !formData.value.name.trim(),
);

async function onSubmit() {
    if (!formData.value.name.trim()) {
        toast.error("Название шаблона обязательно");
        return;
    }

    isSaving.value = true;

    try {
        const payload: CreateTemplatePayload = {
            name: formData.value.name.trim(),
            theme: formData.value.theme,
            grid_config: {},
            style_config: {},
            widgets: [],
            is_default: false,
        };

        const { data } = await createTemplate(payload);

        emit("created", data);

        toast.success("Шаблон добавлен");

        isOpen.value = false;
        resetForm();

        await router.push(`/templates/${data.id}`);
    } catch (error) {
        console.error("Ошибка при добавлении шаблона:", error);
        toast.error("Произошла ошибка при добавлении шаблона");
    } finally {
        isSaving.value = false;
    }
}

function resetForm() {
    formData.value = {
        name: "",
        theme: "dark",
    };
}

function handleOpenChange(open: boolean) {
    isOpen.value = open;

    if (!open) {
        resetForm();
    }
}
</script>

<template>
    <UseTemplate>
        <form class="grid items-start gap-4" @submit.prevent="onSubmit">
            <div class="grid gap-2">
                <Label for="name" class="required">Название шаблона</Label>

                <Input
                    id="name"
                    v-model="formData.name"
                    placeholder="Например: Основной шаблон"
                    :disabled="isSaving"
                    required
                />
            </div>

            <div class="grid gap-2 w-full">
                <Label class="required">Тема</Label>

                <Select
                    class="!w-full"
                    v-model="formData.theme"
                    :disabled="isSaving"
                >
                    <SelectTrigger class="w-full">
                        <SelectValue placeholder="Выберите тему" />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="dark"> Тёмная </SelectItem>
                        <SelectItem value="light"> Светлая </SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div class="flex justify-end gap-2 pt-2">
                <DialogClose v-if="isDesktop" as-child>
                    <Button type="button" variant="outline"> Отмена </Button>
                </DialogClose>

                <DrawerClose v-else as-child>
                    <Button type="button" variant="outline"> Отмена </Button>
                </DrawerClose>

                <Button type="submit" :disabled="isSubmitDisabled">
                    <LoaderCircle
                        v-if="isSaving"
                        class="h-4 w-4 animate-spin"
                    />
                    <span v-if="isSaving">Добавление...</span>
                    <span v-else>Добавить шаблон</span>
                </Button>
            </div>
        </form>
    </UseTemplate>

    <Dialog
        v-if="isDesktop"
        v-model:open="isOpen"
        @update:open="handleOpenChange"
    >
        <DialogTrigger as-child>
            <slot name="trigger">
                <Button :variant="buttonVariant">
                    {{ buttonText }}
                </Button>
            </slot>
        </DialogTrigger>

        <DialogContent class="sm:max-w-[625px]">
            <DialogHeader>
                <DialogTitle>Добавить шаблон</DialogTitle>

                <DialogDescription>
                    Укажите название и тему шаблона. После создания откроется
                    страница его настройки.
                </DialogDescription>
            </DialogHeader>

            <GridForm />
        </DialogContent>
    </Dialog>

    <Drawer v-else v-model:open="isOpen" @update:open="handleOpenChange">
        <DrawerTrigger as-child>
            <slot name="trigger">
                <Button :variant="buttonVariant">
                    {{ buttonText }}
                </Button>
            </slot>
        </DrawerTrigger>

        <DrawerContent>
            <DrawerHeader class="text-left">
                <DrawerTitle>Добавить шаблон</DrawerTitle>

                <DrawerDescription>
                    Укажите название и тему шаблона. После создания откроется
                    страница его настройки.
                </DrawerDescription>
            </DrawerHeader>

            <div class="px-4 pb-8">
                <GridForm />
            </div>
        </DrawerContent>
    </Drawer>
</template>
