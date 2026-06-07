<script lang="ts" setup>
import { createReusableTemplate, useMediaQuery } from "@vueuse/core";
import type { AcceptableValue } from "reka-ui";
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
    createDisplay,
    type CreateDisplayPayload,
    type Display,
} from "@/entities/display/api";

const [UseTemplate, GridForm] = createReusableTemplate();

const router = useRouter();
const isDesktop = useMediaQuery("(min-width: 768px)");

const props = withDefaults(
    defineProps<{
        complexId: number;
        buildingId: number;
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
        buttonText: "Добавить дисплей",
        buttonVariant: "default",
    },
);

const emit = defineEmits<{
    created: [display: Display];
}>();

const isOpen = ref(false);
const isSaving = ref(false);

const formData = ref({
    name: "",
    code: "",
    location_type: "hall",
    location_title: "",
    entrance: "",
    floor: "",
    orientation: "portrait",
    resolution_width: "1080",
    resolution_height: "1920",
});

const isSubmitDisabled = computed(
    () =>
        isSaving.value ||
        !formData.value.name.trim() ||
        !formData.value.code.trim() ||
        !formData.value.location_type.trim() ||
        !formData.value.location_title.trim() ||
        !formData.value.orientation.trim() ||
        !formData.value.resolution_width.trim() ||
        !formData.value.resolution_height.trim(),
);

function handleSelectLocationType(value: AcceptableValue) {
    if (typeof value !== "string") {
        formData.value.location_type = "hall";
        return;
    }

    formData.value.location_type = value;
}

function handleSelectOrientation(value: AcceptableValue) {
    if (typeof value !== "string") {
        formData.value.orientation = "portrait";
        return;
    }

    formData.value.orientation = value;

    if (value === "portrait") {
        formData.value.resolution_width = "1080";
        formData.value.resolution_height = "1920";
        return;
    }

    formData.value.resolution_width = "1920";
    formData.value.resolution_height = "1080";
}

async function onSubmit() {
    if (!props.complexId) {
        toast.error("Некорректный ID комплекса");
        return;
    }

    if (!props.buildingId) {
        toast.error("Некорректный ID дома");
        return;
    }

    if (!formData.value.name.trim()) {
        toast.error("Название дисплея обязательно");
        return;
    }

    if (!formData.value.code.trim()) {
        toast.error("Код дисплея обязателен");
        return;
    }

    const resolutionWidth = Number(formData.value.resolution_width);
    const resolutionHeight = Number(formData.value.resolution_height);

    if (!resolutionWidth || !resolutionHeight) {
        toast.error("Укажите корректное разрешение дисплея");
        return;
    }

    isSaving.value = true;

    try {
        const payload: CreateDisplayPayload = {
            complex_id: props.complexId,
            building_id: props.buildingId,
            name: formData.value.name.trim(),
            code: formData.value.code.trim(),
            location_type: formData.value.location_type.trim(),
            location_title: formData.value.location_title.trim(),
            entrance: formData.value.entrance.trim(),
            floor: formData.value.floor.trim(),
            orientation: formData.value.orientation.trim(),
            resolution_width: resolutionWidth,
            resolution_height: resolutionHeight,
            meta: {},
        };

        const { data } = await createDisplay(payload);

        emit("created", data);

        toast.success("Дисплей добавлен");

        isOpen.value = false;
        resetForm();

        await router.push(
            `/complex/${props.complexId}/house/${props.buildingId}/display/${data.id}`,
        );
    } catch (error) {
        console.error("Ошибка при добавлении дисплея:", error);
        toast.error("Произошла ошибка при добавлении дисплея");
    } finally {
        isSaving.value = false;
    }
}

function resetForm() {
    formData.value = {
        name: "",
        code: "",
        location_type: "hall",
        location_title: "",
        entrance: "",
        floor: "",
        orientation: "portrait",
        resolution_width: "1080",
        resolution_height: "1920",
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
                <Label for="name" class="required">Название дисплея</Label>

                <Input
                    id="name"
                    v-model="formData.name"
                    placeholder="Например: Холл подъезда 1"
                    :disabled="isSaving"
                    required
                />
            </div>

            <div class="grid gap-2">
                <Label for="code" class="required">Код дисплея</Label>

                <Input
                    id="code"
                    v-model="formData.code"
                    placeholder="Например: building_1_entrance_1_hall"
                    :disabled="isSaving"
                    required
                />
            </div>

            <div class="grid gap-2">
                <Label for="location_type" class="required">
                    Тип расположения
                </Label>

                <Select
                    :model-value="formData.location_type"
                    :disabled="isSaving"
                    @update:model-value="handleSelectLocationType"
                >
                    <SelectTrigger id="location_type" class="w-full">
                        <SelectValue placeholder="Выберите тип расположения" />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="hall">Холл</SelectItem>
                        <SelectItem value="entrance">Подъезд</SelectItem>
                        <SelectItem value="floor">Этаж</SelectItem>
                        <SelectItem value="elevator">Лифт</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div class="grid gap-2">
                <Label for="location_title" class="required">
                    Название расположения
                </Label>

                <Input
                    id="location_title"
                    v-model="formData.location_title"
                    placeholder="Например: Холл первого подъезда"
                    :disabled="isSaving"
                    required
                />
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div class="grid gap-2">
                    <Label for="entrance">Подъезд</Label>

                    <Input
                        id="entrance"
                        v-model="formData.entrance"
                        placeholder="1"
                        :disabled="isSaving"
                    />
                </div>

                <div class="grid gap-2">
                    <Label for="floor">Этаж</Label>

                    <Input
                        id="floor"
                        v-model="formData.floor"
                        placeholder="1"
                        :disabled="isSaving"
                    />
                </div>
            </div>

            <div class="grid gap-2">
                <Label for="orientation" class="required">Ориентация</Label>

                <Select
                    :model-value="formData.orientation"
                    :disabled="isSaving"
                    @update:model-value="handleSelectOrientation"
                >
                    <SelectTrigger id="orientation" class="w-full">
                        <SelectValue placeholder="Выберите ориентацию" />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="portrait">Вертикальная</SelectItem>
                        <SelectItem value="landscape"
                            >Горизонтальная</SelectItem
                        >
                    </SelectContent>
                </Select>
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div class="grid gap-2">
                    <Label for="resolution_width" class="required">
                        Ширина
                    </Label>

                    <Input
                        id="resolution_width"
                        v-model="formData.resolution_width"
                        type="number"
                        placeholder="1080"
                        :disabled="isSaving"
                        required
                    />
                </div>

                <div class="grid gap-2">
                    <Label for="resolution_height" class="required">
                        Высота
                    </Label>

                    <Input
                        id="resolution_height"
                        v-model="formData.resolution_height"
                        type="number"
                        placeholder="1920"
                        :disabled="isSaving"
                        required
                    />
                </div>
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
                    <span v-else>Добавить дисплей</span>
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
                <DialogTitle>Добавить дисплей</DialogTitle>

                <DialogDescription>
                    Заполните данные дисплея. После создания откроется страница
                    его настроек.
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
                <DrawerTitle>Добавить дисплей</DrawerTitle>

                <DrawerDescription>
                    Заполните данные дисплея. После создания откроется страница
                    его настроек.
                </DrawerDescription>
            </DrawerHeader>

            <div class="px-4 pb-8">
                <GridForm />
            </div>
        </DrawerContent>
    </Drawer>
</template>
