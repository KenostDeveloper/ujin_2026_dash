<template>
    <div class="px-[24px] py-[32px]">
        <div class="flex items-center justify-between">
            <div>
                <div class="text-2xl font-bold tracking-tight">
                    Жилые комплексы
                </div>

                <div class="text-muted-foreground">
                    Управление жилыми комплексами
                </div>
            </div>

            <div class="flex gap-2">
                <CreateComplexModal @created="handleComplexCreated">
                    <template #trigger>
                        <Button>
                            <Plus class="h-4 w-4" />
                            Добавить жилой комплекс
                        </Button>
                    </template>
                </CreateComplexModal>
            </div>
        </div>

        <div
            v-if="isLoading"
            class="mt-4 flex items-center gap-2 text-muted-foreground"
        >
            <LoaderCircle class="h-4 w-4 animate-spin" />
            Загрузка жилых комплексов...
        </div>

        <div
            v-else-if="!complexes.length"
            class="mt-4 p-6 text-center text-muted-foreground"
        >
            Жилые комплексы пока не добавлены
        </div>

        <div v-else class="grid grid-cols-3 gap-4 mt-4">
            <RouterLink
                v-for="complex in complexes"
                :key="complex.id"
                :to="`/complex/${complex.id}`"
            >
                <Card class="h-full p-4">
                    <div>
                        <div
                            class="font-semibold line-clamp-2 text-[16px] leading-[24px]"
                        >
                            {{ complex.name }}
                            <span
                                v-if="complex.ujin_complex_id"
                                class="text-muted-foreground"
                            >
                                — {{ complex.ujin_complex_id }}
                            </span>
                        </div>

                        <div
                            class="font-medium line-clamp-2 text-[16px] leading-[24px]"
                        >
                            {{ complex.address }}
                        </div>

                        <div class="flex items-center gap-2 mt-2 text-[14px]">
                            <div class="flex items-center gap-2 text-[14px]">
                                <House :size="14" />
                                {{ complex.buildings_count }} домов
                            </div>

                            <div class="flex items-center gap-2 text-[14px]">
                                <Monitor :size="14" />
                                {{ complex.displays_count }} дисплеев
                            </div>
                        </div>
                    </div>
                </Card>
            </RouterLink>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { toast } from "vue-sonner";
import { House, LoaderCircle, Monitor, Plus } from "@lucide/vue";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getComplexes, type Complex } from "@/entities/complex/api";
import CreateComplexModal from "@/modules/complex/CreateComplexModal.vue";

const complexes = ref<Complex[]>([]);
const isLoading = ref(false);

async function loadComplexes() {
    isLoading.value = true;

    try {
        const { data } = await getComplexes();
        complexes.value = data;
    } catch (error) {
        console.error("Ошибка при загрузке жилых комплексов:", error);
        toast.error("Не удалось загрузить жилые комплексы");
    } finally {
        isLoading.value = false;
    }
}

function handleComplexCreated(complex: Complex) {
    complexes.value.unshift(complex);
}

onMounted(() => {
    loadComplexes();
});
</script>
