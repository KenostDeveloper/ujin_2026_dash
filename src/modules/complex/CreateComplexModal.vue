<script lang="ts" setup>
import { createReusableTemplate, useMediaQuery } from "@vueuse/core";
import type { AcceptableValue } from "reka-ui";
import { ref } from "vue";
import { toast } from "vue-sonner";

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
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    createComplex,
    getComplexImportOptions,
    type Complex,
    type ComplexImportOption,
    type CreateComplexPayload,
} from "@/entities/complex/api";
import { LoaderCircle } from "@lucide/vue";

const [UseTemplate, GridForm] = createReusableTemplate();

const isDesktop = useMediaQuery("(min-width: 768px)");

const isOpen = ref(false);
const isSaving = ref(false);
const isLoadingOptions = ref(false);

const importOptions = ref<ComplexImportOption[]>([]);

interface Props {
    buttonText?: string;
    buttonVariant?:
        | "default"
        | "outline"
        | "secondary"
        | "ghost"
        | "link"
        | "destructive";
}

withDefaults(defineProps<Props>(), {
    buttonText: "Добавить жилой комплекс",
    buttonVariant: "outline",
});

const emit = defineEmits<{
    created: [complex: Complex];
}>();

const formData = ref<CreateComplexPayload>({
    ujin_complex_id: "",
});

async function loadImportOptions() {
    isLoadingOptions.value = true;

    try {
        const { data } = await getComplexImportOptions();
        importOptions.value = data;
    } catch (error) {
        console.error("Ошибка при загрузке комплексов для импорта:", error);
        toast.error("Не удалось загрузить список комплексов");
    } finally {
        isLoadingOptions.value = false;
    }
}

function handleSelectComplex(value: AcceptableValue) {
    if (typeof value !== "string") {
        formData.value.ujin_complex_id = "";
        return;
    }

    formData.value.ujin_complex_id = value;
}

async function onSubmit() {
    if (!formData.value.ujin_complex_id.trim()) {
        toast.error("Выберите ID жилого комплекса ujin");
        return;
    }

    isSaving.value = true;

    try {
        const payload: CreateComplexPayload = {
            ujin_complex_id: formData.value.ujin_complex_id.trim(),
        };

        const { data } = await createComplex(payload);

        emit("created", data);

        toast.success("Жилой комплекс добавлен");

        isOpen.value = false;
        resetForm();
    } catch (error) {
        console.error("Ошибка при добавлении жилого комплекса:", error);
        toast.error("Произошла ошибка при добавлении жилого комплекса");
    } finally {
        isSaving.value = false;
    }
}

function resetForm() {
    formData.value = {
        ujin_complex_id: "",
    };
}

async function handleOpenChange(open: boolean) {
    isOpen.value = open;

    if (open) {
        await loadImportOptions();
        return;
    }

    resetForm();
}
</script>

<template>
    <UseTemplate>
        <form class="grid items-start gap-4" @submit.prevent="onSubmit">
            <div class="grid gap-2">
                <Label for="ujin_complex_id" class="required">
                    ID жилого комплекса ujin
                </Label>

                <Select
                    :model-value="formData.ujin_complex_id"
                    :disabled="
                        isLoadingOptions || isSaving || !importOptions.length
                    "
                    @update:model-value="handleSelectComplex"
                >
                    <SelectTrigger id="ujin_complex_id" class="w-full">
                        <SelectValue
                            :placeholder="
                                isLoadingOptions
                                    ? 'Загрузка комплексов...'
                                    : 'Выберите комплекс'
                            "
                        />
                    </SelectTrigger>

                    <SelectContent>
                        <div
                            v-if="isLoadingOptions"
                            class="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground"
                        >
                            <LoaderCircle class="h-4 w-4 animate-spin" />
                            Загрузка комплексов...
                        </div>

                        <div
                            v-else-if="!importOptions.length"
                            class="px-2 py-1.5 text-sm text-muted-foreground"
                        >
                            Нет доступных комплексов
                        </div>

                        <SelectItem
                            v-for="complex in importOptions"
                            :key="complex.ujin_complex_id"
                            :value="complex.ujin_complex_id"
                        >
                            {{ complex.ujin_complex_id }} — {{ complex.name }}
                        </SelectItem>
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

                <Button
                    type="submit"
                    :disabled="
                        isSaving ||
                        isLoadingOptions ||
                        !formData.ujin_complex_id.trim()
                    "
                >
                    <LoaderCircle
                        v-if="isSaving"
                        class="h-4 w-4 animate-spin"
                    />
                    <span v-if="isSaving">Добавление...</span>
                    <span v-else>Добавить комплекс</span>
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
                <DialogTitle>Добавить жилой комплекс</DialogTitle>

                <DialogDescription>
                    Выберите комплекс из списка Ujin. Название и адрес будут
                    взяты из данных комплекса.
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
                <DrawerTitle>Добавить жилой комплекс</DrawerTitle>

                <DrawerDescription>
                    Выберите комплекс из списка Ujin. Название и адрес будут
                    взяты из данных комплекса.
                </DrawerDescription>
            </DrawerHeader>

            <div class="px-4 pb-8">
                <GridForm />
            </div>
        </DrawerContent>
    </Drawer>
</template>
