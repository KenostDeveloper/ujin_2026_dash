<template>
    <div class="px-[24px] py-[32px]">
        <div class="flex items-center justify-between">
            <div>
                <div class="text-2xl font-bold tracking-tight">
                    <span v-if="complex">
                        {{ complex.name }}
                        <span
                            v-if="complex.ujin_complex_id"
                            class="text-muted-foreground"
                        >
                            — {{ complex.ujin_complex_id }}
                        </span>
                    </span>

                    <span v-else>Жилой комплекс</span>
                </div>

                <div v-if="complex?.address" class="text-muted-foreground">
                    {{ complex.address }}
                </div>
            </div>
        </div>

        <div
            v-if="isLoading"
            class="mt-4 flex items-center gap-2 text-muted-foreground"
        >
            <LoaderCircle class="h-4 w-4 animate-spin" />
            Загрузка домов...
        </div>

        <div
            v-else-if="!buildings.length"
            class="mt-4 p-6 text-center text-muted-foreground"
        >
            Дома пока не добавлены
        </div>

        <div v-else class="grid grid-cols-3 gap-4 mt-4">
            <RouterLink
                v-for="building in buildings"
                :key="building.id"
                :to="`/complex/${complexId}/house/${building.id}`"
            >
                <Card class="h-full p-4">
                    <div>
                        <div
                            class="font-semibold line-clamp-2 text-[16px] leading-[24px]"
                        >
                            {{ building.name }}

                            <span
                                v-if="building.ujin_building_id"
                                class="text-muted-foreground"
                            >
                                — {{ building.ujin_building_id }}
                            </span>
                        </div>

                        <div
                            class="font-medium line-clamp-2 text-[16px] leading-[24px]"
                        >
                            {{
                                building.address ||
                                building.meta?.building?.address?.city ||
                                "Адрес не указан"
                            }}
                        </div>

                        <div
                            v-if="
                                building.building_number &&
                                building.building_number !== building.name
                            "
                            class="mt-2 text-[14px] text-muted-foreground"
                        >
                            Номер дома: {{ building.building_number }}
                        </div>

                        <div class="flex items-center gap-2 mt-2 text-[14px]">
                            <div
                                v-if="building.meta?.building?.apartmentCount"
                                class="flex items-center gap-2 text-[14px]"
                            >
                                <House :size="14" />
                                {{ building.meta.building.apartmentCount }}
                                квартир
                            </div>

                            <div
                                v-if="building.meta?.building?.entranceCount"
                                class="flex items-center gap-2 text-[14px]"
                            >
                                <DoorOpen :size="14" />
                                {{ building.meta.building.entranceCount }}
                                подъездов
                            </div>

                            <div
                                v-if="building.meta?.building?.floor"
                                class="flex items-center gap-2 text-[14px]"
                            >
                                <Layers :size="14" />
                                {{ building.meta.building.floor }} этажей
                            </div>
                        </div>

                        <div class="flex items-center gap-2 mt-2 text-[14px]">
                            <div class="flex items-center gap-2 text-[14px]">
                                <Monitor :size="14" />
                                {{ building.displays_count }} дисплеев
                            </div>
                        </div>
                    </div>
                </Card>
            </RouterLink>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { toast } from "vue-sonner";
import { DoorOpen, House, Layers, LoaderCircle, Monitor } from "@lucide/vue";

import { Card } from "@/components/ui/card";
import { getBuildings, type Building } from "@/entities/building/api";
import { getComplex, type Complex } from "@/entities/complex/api";

const route = useRoute();

const complex = ref<Complex | null>(null);
const buildings = ref<Building[]>([]);
const isLoading = ref(false);

const complexId = computed(() => Number(route.params.id));

async function loadComplexPage() {
    if (!complexId.value) {
        toast.error("Некорректный ID комплекса");
        return;
    }

    isLoading.value = true;

    try {
        const [complexResponse, buildingsResponse] = await Promise.all([
            getComplex(complexId.value),
            getBuildings({
                complex_id: complexId.value,
            }),
        ]);

        complex.value = complexResponse.data;
        buildings.value = buildingsResponse.data;
    } catch (error) {
        console.error("Ошибка при загрузке комплекса:", error);
        toast.error("Не удалось загрузить жилой комплекс");
    } finally {
        isLoading.value = false;
    }
}

onMounted(() => {
    loadComplexPage();
});
</script>
