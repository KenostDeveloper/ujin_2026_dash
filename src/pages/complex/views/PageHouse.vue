<template>
    <div class="px-[24px] py-[32px]">
        <div class="flex items-center justify-between">
            <div>
                <div class="text-2xl font-bold tracking-tight">
                    <span v-if="building">
                        {{ building.name }}

                        <span
                            v-if="building.ujin_building_id"
                            class="text-muted-foreground"
                        >
                            — {{ building.ujin_building_id }}
                        </span>
                    </span>

                    <span v-else>Дом</span>
                </div>

                <div class="text-muted-foreground">
                    {{
                        building?.address ||
                        building?.meta?.building?.address?.city ||
                        "Адрес не указан"
                    }}
                </div>
            </div>

            <div class="flex gap-3">
                <Button variant="destructive" @click="openEmergencyModal">
                    <AlertTriangle class="h-4 w-4 mr-2" />
                    Тревога
                </Button>

                <Button variant="outline" @click="openResetModal">
                    <AlertTriangle class="h-4 w-4 mr-2" />
                    Сбросить тревогу
                </Button>

                <CreateDisplayModal
                    :complex-id="complexId"
                    :building-id="houseId"
                >
                    <template #trigger>
                        <Button>
                            <Plus class="h-4 w-4" />
                            Добавить дисплей
                        </Button>
                    </template>
                </CreateDisplayModal>
            </div>
        </div>

        <div
            v-if="isLoading"
            class="mt-4 flex items-center gap-2 text-muted-foreground"
        >
            <LoaderCircle class="h-4 w-4 animate-spin" />
            Загрузка дисплеев...
        </div>

        <div
            v-else-if="!displays.length"
            class="mt-4 p-6 text-center text-muted-foreground"
        >
            Дисплеи пока не добавлены
        </div>

        <div v-else class="grid grid-cols-3 gap-4 mt-4">
            <RouterLink
                v-for="display in displays"
                :key="display.id"
                :to="`/complex/${complexId}/house/${houseId}/display/${display.id}`"
            >
                <Card class="h-full p-0 gap-0 overflow-hidden">
                    <div
                        class="w-full h-[200px] bg-secondary flex items-center justify-center p-4"
                    >
                        <div
                            class="border-2 border-[#000] bg-[#FFF] rounded-[12px] flex items-center justify-center text-xs px-2"
                            :class="
                                display.orientation === 'portrait'
                                    ? 'h-full w-auto'
                                    : 'w-full h-auto'
                            "
                            :style="{
                                aspectRatio: `${display.resolution_width} / ${display.resolution_height}`,
                            }"
                        >
                            {{ getDisplayDevice(display) }}
                        </div>
                    </div>

                    <div class="p-4">
                        <div
                            class="font-semibold line-clamp-2 text-[16px] leading-[24px]"
                        >
                            {{ display.name }}

                            <span
                                v-if="display.code"
                                class="text-muted-foreground"
                            >
                                — {{ display.code }}
                            </span>
                        </div>

                        <div
                            v-if="display.location_title"
                            class="font-medium line-clamp-2 text-[16px] leading-[24px]"
                        >
                            {{ display.location_title }}
                        </div>

                        <div class="flex items-center gap-2 mt-2 text-[14px]">
                            <div
                                v-if="display.entrance"
                                class="flex items-center gap-2 text-[14px]"
                            >
                                <DoorOpen :size="14" />
                                {{ display.entrance }} подъезд
                            </div>

                            <div
                                v-if="display.floor"
                                class="flex items-center gap-2 text-[14px]"
                            >
                                <Layers :size="14" />
                                {{ display.floor }} этаж
                            </div>

                            <div class="flex items-center gap-2 text-[14px]">
                                <Monitor :size="14" />
                                {{ display.resolution_width }}×{{
                                    display.resolution_height
                                }}
                            </div>
                        </div>

                        <div class="flex items-center gap-1.5 mt-2 text-[14px]">
                            <div
                                v-if="display.is_online"
                                class="blinking-circle w-2 h-2 bg-green-500 rounded-full"
                            />

                            <div
                                v-else
                                class="w-2 h-2 bg-red-500 rounded-full"
                            />

                            <div>
                                {{ display.is_online ? "Онлайн" : "Оффлайн" }}
                            </div>
                        </div>
                    </div>
                </Card>
            </RouterLink>
        </div>
    </div>

    <Sheet v-model:open="isEmergencyModalOpen">
        <SheetContent side="right" class="w-full sm:max-w-lg flex flex-col p-0">
            <SheetHeader class="px-6 py-4 border-b">
                <SheetTitle>Экстренное уведомление</SheetTitle>
                <SheetDescription>
                    Выберите дисплеи для показа тревожного сообщения
                </SheetDescription>
            </SheetHeader>

            <div class="flex-1 overflow-y-auto px-6 py-4 space-y-6">
                <div class="space-y-2">
                    <Label>Выберите дисплеи</Label>
                    <div class="border rounded-lg divide-y">
                        <label
                            v-for="display in displays"
                            :key="display.id"
                            class="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50"
                        >
                            <Checkbox
                                :model-value="
                                    selectedDisplayIds.includes(display.id)
                                "
                                @update:model-value="
                                    toggleDisplaySelection(display.id)
                                "
                            />
                            <div class="flex-1">
                                <div class="font-medium">
                                    {{ display.name }}
                                </div>
                                <div class="text-sm text-muted-foreground">
                                    {{ display.location_title || display.code }}
                                </div>
                            </div>
                            <div
                                :class="[
                                    'w-2 h-2 rounded-full',
                                    display.is_online
                                        ? 'bg-green-500'
                                        : 'bg-red-500',
                                ]"
                            />
                        </label>
                    </div>
                </div>

                <div class="space-y-2">
                    <Label for="emergency-text" class="required"
                        >Текст сообщения</Label
                    >
                    <Textarea
                        id="emergency-text"
                        v-model="emergencyForm.text"
                        placeholder="Введите текст экстренного уведомления..."
                        rows="4"
                        :disabled="isActivating"
                    />
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                        <Label for="priority">Приоритет</Label>
                        <Select
                            v-model="emergencyForm.priority"
                            :disabled="isActivating"
                        >
                            <SelectTrigger class="w-full" id="priority">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem :value="1">Низкий</SelectItem>
                                <SelectItem :value="2">Средний</SelectItem>
                                <SelectItem :value="3">Высокий</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div class="space-y-2">
                        <Label for="duration">Длительность (минуты)</Label>
                        <Input
                            id="duration"
                            v-model.number="emergencyForm.duration"
                            type="number"
                            min="1"
                            max="1440"
                            :disabled="isActivating"
                        />
                    </div>
                </div>
            </div>

            <div class="border-t p-6 bg-background space-y-3">
                <Button
                    class="w-full"
                    variant="destructive"
                    :disabled="isActivating || !canActivateEmergency"
                    @click="handleActivateEmergency"
                >
                    <LoaderCircle
                        v-if="isActivating"
                        class="h-4 w-4 mr-2 animate-spin"
                    />
                    Активировать тревогу
                </Button>
            </div>
        </SheetContent>
    </Sheet>

    <Sheet v-model:open="isResetModalOpen">
        <SheetContent side="right" class="w-full sm:max-w-lg flex flex-col p-0">
            <SheetHeader class="px-6 py-4 border-b">
                <SheetTitle>Сброс тревоги</SheetTitle>
                <SheetDescription>
                    Выберите дисплеи для сброса тревожного сообщения
                </SheetDescription>
            </SheetHeader>

            <div class="flex-1 overflow-y-auto px-6 py-4">
                <div class="space-y-2">
                    <Label>Выберите дисплеи</Label>
                    <div class="border rounded-lg divide-y">
                        <label
                            v-for="display in displays"
                            :key="display.id"
                            class="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50"
                        >
                            <Checkbox
                                :model-value="
                                    selectedResetIds.includes(display.id)
                                "
                                @update:model-value="
                                    toggleResetSelection(display.id)
                                "
                            />
                            <div class="flex-1">
                                <div class="font-medium">
                                    {{ display.name }}
                                </div>
                                <div class="text-sm text-muted-foreground">
                                    {{ display.location_title || display.code }}
                                </div>
                            </div>
                            <div
                                :class="[
                                    'w-2 h-2 rounded-full',
                                    display.is_online
                                        ? 'bg-green-500'
                                        : 'bg-red-500',
                                ]"
                            />
                        </label>
                    </div>
                </div>
            </div>

            <div class="border-t p-6 bg-background">
                <Button
                    class="w-full"
                    variant="outline"
                    :disabled="isResetting || selectedResetIds.length === 0"
                    @click="handleResetEmergency"
                >
                    <LoaderCircle
                        v-if="isResetting"
                        class="h-4 w-4 mr-2 animate-spin"
                    />
                    Сбросить тревогу
                </Button>
            </div>
        </SheetContent>
    </Sheet>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue-sonner";
import {
    AlertTriangle,
    DoorOpen,
    Layers,
    LoaderCircle,
    Monitor,
    Plus,
} from "@lucide/vue";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { getBuilding, type Building } from "@/entities/building/api";
import {
    getDisplays,
    activateEmergency as apiActivateEmergency,
    resetEmergency as apiResetEmergency,
    type Display,
} from "@/entities/display/api";
import CreateDisplayModal from "@/modules/display/CreateDisplayModal.vue";

const route = useRoute();
const router = useRouter();

const building = ref<Building | null>(null);
const allDisplays = ref<Display[]>([]);
const isLoading = ref(false);
const isEmergencyModalOpen = ref(false);
const isResetModalOpen = ref(false);
const isActivating = ref(false);
const isResetting = ref(false);

const selectedDisplayIds = ref<number[]>([]);
const selectedResetIds = ref<number[]>([]);

const emergencyForm = ref({
    text: "",
    priority: 2,
    duration: 30,
});

const complexId = computed(() => Number(route.params.id));
const houseId = computed(() => Number(route.params.house_id));

const displays = computed(() =>
    allDisplays.value.filter(
        (display) => display.building_id === houseId.value,
    ),
);

const canActivateEmergency = computed(() => {
    return (
        selectedDisplayIds.value.length > 0 &&
        emergencyForm.value.text.trim().length > 0
    );
});

function getDisplayDevice(display: Display) {
    const device = display.meta?.device;

    if (typeof device === "string") {
        return device;
    }

    return display.orientation === "portrait" ? "Portrait" : "Landscape";
}

function openEmergencyModal() {
    selectedDisplayIds.value = [];
    emergencyForm.value = {
        text: "",
        priority: 2,
        duration: 30,
    };
    isEmergencyModalOpen.value = true;
}

function openResetModal() {
    selectedResetIds.value = [];
    isResetModalOpen.value = true;
}

function toggleDisplaySelection(displayId: number) {
    const index = selectedDisplayIds.value.indexOf(displayId);
    if (index === -1) {
        selectedDisplayIds.value.push(displayId);
    } else {
        selectedDisplayIds.value.splice(index, 1);
    }
}

function toggleResetSelection(displayId: number) {
    const index = selectedResetIds.value.indexOf(displayId);
    if (index === -1) {
        selectedResetIds.value.push(displayId);
    } else {
        selectedResetIds.value.splice(index, 1);
    }
}

async function handleActivateEmergency() {
    if (!canActivateEmergency.value) return;

    isActivating.value = true;

    let successCount = 0;
    let failCount = 0;

    for (const displayId of selectedDisplayIds.value) {
        try {
            await apiActivateEmergency({
                target_type: "display",
                display_id: displayId,
                emergency_text: emergencyForm.value.text.trim(),
                priority: emergencyForm.value.priority,
                duration_minutes: emergencyForm.value.duration,
                complex_id: complexId.value,
            });
            successCount++;
        } catch (error) {
            console.error(
                `Ошибка активации тревоги для дисплея ${displayId}:`,
                error,
            );
            failCount++;
        }
    }

    if (successCount > 0) {
        toast.success(`Тревога активирована на ${successCount} дисплеях`);
    }
    if (failCount > 0) {
        toast.error(`Не удалось активировать тревогу на ${failCount} дисплеях`);
    }

    isActivating.value = false;
    isEmergencyModalOpen.value = false;
}

async function handleResetEmergency() {
    if (selectedResetIds.value.length === 0) return;

    isResetting.value = true;

    let successCount = 0;
    let failCount = 0;

    for (const displayId of selectedResetIds.value) {
        try {
            await apiResetEmergency({
                target_type: "display",
                display_id: displayId,
                complex_id: complexId.value,
            });
            successCount++;
        } catch (error) {
            console.error(
                `Ошибка сброса тревоги для дисплея ${displayId}:`,
                error,
            );
            failCount++;
        }
    }

    if (successCount > 0) {
        toast.success(`Тревога сброшена на ${successCount} дисплеях`);
    }
    if (failCount > 0) {
        toast.error(`Не удалось сбросить тревогу на ${failCount} дисплеях`);
    }

    isResetting.value = false;
    isResetModalOpen.value = false;
    selectedResetIds.value = [];
}

async function loadHousePage() {
    if (!complexId.value) {
        toast.error("Некорректный ID комплекса");
        return;
    }

    if (!houseId.value) {
        toast.error("Некорректный ID дома");
        return;
    }

    isLoading.value = true;

    try {
        const [buildingResponse, displaysResponse] = await Promise.all([
            getBuilding(houseId.value),
            getDisplays({
                complex_id: complexId.value,
            }),
        ]);

        building.value = buildingResponse.data;
        allDisplays.value = displaysResponse.data;
    } catch (error) {
        console.error("Ошибка при загрузке дома:", error);
        toast.error("Не удалось загрузить дом");
    } finally {
        isLoading.value = false;
    }
}

onMounted(() => {
    loadHousePage();
});
</script>

<style scoped>
.blinking-circle {
    animation: blinking 1.5s infinite;
}

@keyframes blinking {
    0% {
        opacity: 0;
    }

    50% {
        opacity: 1;
    }

    100% {
        opacity: 0;
    }
}
</style>
