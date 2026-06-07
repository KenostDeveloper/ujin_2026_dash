<template>
    <div class="max-w-2xl w-full">
        <div class="text-xl mb-2">Основная информация</div>

        <Card class="p-4">
            <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <Label class="text-muted-foreground text-sm"
                            >Название дисплея</Label
                        >
                        <div class="font-medium">{{ displayData.name }}</div>
                    </div>
                    <div>
                        <Label class="text-muted-foreground text-sm"
                            >Тип расположения</Label
                        >
                        <div class="font-medium">
                            {{
                                getLocationTypeLabel(displayData.location_type)
                            }}
                        </div>
                    </div>
                    <div>
                        <Label class="text-muted-foreground text-sm"
                            >Название расположения</Label
                        >
                        <div class="font-medium">
                            {{ displayData.location_title }}
                        </div>
                    </div>
                    <div>
                        <Label class="text-muted-foreground text-sm"
                            >Подъезд</Label
                        >
                        <div class="font-medium">
                            {{ displayData.entrance || "—" }}
                        </div>
                    </div>
                    <div>
                        <Label class="text-muted-foreground text-sm"
                            >Этаж</Label
                        >
                        <div class="font-medium">
                            {{ displayData.floor || "—" }}
                        </div>
                    </div>
                    <div>
                        <Label class="text-muted-foreground text-sm"
                            >Ориентация</Label
                        >
                        <div class="font-medium">
                            {{ getOrientationLabel(displayData.orientation) }}
                        </div>
                    </div>
                    <div>
                        <Label class="text-muted-foreground text-sm"
                            >Разрешение</Label
                        >
                        <div class="font-medium">
                            {{ displayData.resolution_width }}×{{
                                displayData.resolution_height
                            }}
                        </div>
                    </div>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    @click="openEditModal = true"
                >
                    Редактировать информацию
                </Button>
            </div>
        </Card>
    </div>

    <Sheet v-model:open="openEditModal">
        <SheetContent side="right" class="w-full sm:max-w-lg flex flex-col p-0">
            <SheetHeader class="px-6 py-4 border-b">
                <SheetTitle>Редактирование дисплея</SheetTitle>
                <SheetDescription
                    >Измените информацию о дисплее "{{
                        displayData.name
                    }}"</SheetDescription
                >
            </SheetHeader>

            <div class="flex-1 overflow-y-auto px-6 py-4">
                <form class="space-y-4" @submit.prevent="saveDisplayInfo">
                    <div class="space-y-2">
                        <Label for="display-name" class="required"
                            >Название дисплея</Label
                        >
                        <Input
                            id="display-name"
                            v-model="editForm.name"
                            :disabled="isInfoSaving"
                            required
                        />
                    </div>

                    <div class="space-y-2">
                        <Label for="location-type" class="required"
                            >Тип расположения</Label
                        >
                        <Select
                            v-model="editForm.location_type"
                            :disabled="isInfoSaving"
                        >
                            <SelectTrigger class="w-full" id="location-type">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="hall">Холл</SelectItem>
                                <SelectItem value="entrance"
                                    >Подъезд</SelectItem
                                >
                                <SelectItem value="floor">Этаж</SelectItem>
                                <SelectItem value="elevator">Лифт</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div class="space-y-2">
                        <Label for="location-title" class="required"
                            >Название расположения</Label
                        >
                        <Input
                            id="location-title"
                            v-model="editForm.location_title"
                            :disabled="isInfoSaving"
                            required
                        />
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <Label for="entrance-number">Подъезд</Label>
                            <Input
                                id="entrance-number"
                                v-model="editForm.entrance"
                                :disabled="isInfoSaving"
                            />
                        </div>
                        <div class="space-y-2">
                            <Label for="floor-number">Этаж</Label>
                            <Input
                                id="floor-number"
                                v-model="editForm.floor"
                                :disabled="isInfoSaving"
                            />
                        </div>
                    </div>

                    <div class="space-y-2">
                        <Label for="display-orientation" class="required"
                            >Ориентация</Label
                        >
                        <Select
                            v-model="editForm.orientation"
                            :disabled="isInfoSaving"
                            @update:model-value="
                                (value: any) => handleOrientationSwitch(value)
                            "
                        >
                            <SelectTrigger
                                class="w-full"
                                id="display-orientation"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="portrait"
                                    >Вертикальная</SelectItem
                                >
                                <SelectItem value="landscape"
                                    >Горизонтальная</SelectItem
                                >
                            </SelectContent>
                        </Select>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <Label for="resolution-width" class="required"
                                >Ширина</Label
                            >
                            <Input
                                id="resolution-width"
                                v-model="editForm.resolution_width"
                                type="number"
                                :disabled="isInfoSaving"
                                required
                            />
                        </div>
                        <div class="space-y-2">
                            <Label for="resolution-height" class="required"
                                >Высота</Label
                            >
                            <Input
                                id="resolution-height"
                                v-model="editForm.resolution_height"
                                type="number"
                                :disabled="isInfoSaving"
                                required
                            />
                        </div>
                    </div>
                </form>
            </div>

            <div class="border-t p-6 bg-background">
                <div class="flex gap-3">
                    <Button
                        variant="outline"
                        class="flex-1"
                        @click="openEditModal = false"
                    >
                        Отмена
                    </Button>
                    <Button
                        class="flex-1"
                        :disabled="isInfoSaving"
                        @click="saveDisplayInfo"
                    >
                        <LoaderCircle
                            v-if="isInfoSaving"
                            class="h-4 w-4 mr-2 animate-spin"
                        />
                        Сохранить
                    </Button>
                </div>
            </div>
        </SheetContent>
    </Sheet>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { toast } from "vue-sonner";
import { LoaderCircle } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { updateDisplay, type Display } from "@/entities/display/api";

const props = defineProps<{
    displayData: Display;
}>();

const emit = defineEmits<{
    infoUpdated: [];
}>();

const openEditModal = ref(false);
const isInfoSaving = ref(false);

const editForm = ref({
    name: props.displayData.name,
    location_type: props.displayData.location_type,
    location_title: props.displayData.location_title,
    entrance: props.displayData.entrance || "",
    floor: props.displayData.floor || "",
    orientation: props.displayData.orientation,
    resolution_width: String(props.displayData.resolution_width),
    resolution_height: String(props.displayData.resolution_height),
});

const locationTypeLabels: Record<string, string> = {
    hall: "Холл",
    entrance: "Подъезд",
    floor: "Этаж",
    elevator: "Лифт",
};

function getLocationTypeLabel(type: string): string {
    return locationTypeLabels[type] || type;
}

function getOrientationLabel(orientation: string): string {
    return orientation === "portrait" ? "Вертикальная" : "Горизонтальная";
}

function handleOrientationSwitch(newOrientation: string) {
    if (newOrientation === "portrait") {
        editForm.value.resolution_width = "1080";
        editForm.value.resolution_height = "1920";
    } else {
        editForm.value.resolution_width = "1920";
        editForm.value.resolution_height = "1080";
    }
}

async function saveDisplayInfo() {
    isInfoSaving.value = true;

    try {
        await updateDisplay(props.displayData.id, {
            name: editForm.value.name,
            location_type: editForm.value.location_type,
            location_title: editForm.value.location_title,
            entrance: editForm.value.entrance,
            floor: editForm.value.floor,
            orientation: editForm.value.orientation,
            resolution_width: Number(editForm.value.resolution_width),
            resolution_height: Number(editForm.value.resolution_height),
        });

        toast.success("Информация обновлена");
        openEditModal.value = false;
        emit("infoUpdated");
    } catch {
        toast.error("Не удалось обновить информацию");
    } finally {
        isInfoSaving.value = false;
    }
}
</script>
