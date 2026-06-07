<template>
    <div class="px-[24px] py-[32px]">
        <div class="flex items-center justify-between">
            <div>
                <div class="text-2xl font-bold tracking-tight">Шаблоны</div>

                <div class="text-muted-foreground">
                    Управление шаблонами экранов
                </div>
            </div>

            <CreateTemplateModal @created="handleTemplateCreated">
                <template #trigger>
                    <Button>
                        <Plus class="h-4 w-4" />
                        Добавить шаблон
                    </Button>
                </template>
            </CreateTemplateModal>
        </div>

        <div
            v-if="isLoading"
            class="mt-4 flex items-center gap-2 text-muted-foreground"
        >
            <LoaderCircle class="h-4 w-4 animate-spin" />
            Загрузка шаблонов...
        </div>

        <div
            v-else-if="!templates.length"
            class="mt-4 p-6 text-center text-muted-foreground"
        >
            Шаблоны пока не добавлены
        </div>

        <div v-else class="grid grid-cols-3 gap-4 mt-4">
            <RouterLink
                v-for="template in templates"
                :key="template.id"
                :to="`/templates/${template.id}`"
            >
                <Card class="h-full p-4">
                    <div>
                        <div
                            class="font-semibold line-clamp-2 text-[16px] leading-[24px]"
                        >
                            {{ template.name }}

                            <span class="text-muted-foreground">
                                — {{ template.id }}
                            </span>
                        </div>

                        <div class="flex items-center gap-2 mt-2 text-[14px]">
                            <div class="flex items-center gap-2 text-[14px]">
                                <LayoutTemplate :size="14" />
                                {{ template.widgets?.length || 0 }} виджетов
                            </div>

                            <div class="flex items-center gap-2 text-[14px]">
                                <Palette :size="14" />
                                {{ getThemeTitle(template.theme) }}
                            </div>
                        </div>

                        <div class="flex items-center gap-2 mt-2 text-[14px]">
                            <div class="flex items-center gap-1.5 text-[14px]">
                                <div
                                    class="w-2 h-2 rounded-full"
                                    :class="
                                        template.is_active
                                            ? 'bg-green-500'
                                            : 'bg-red-500'
                                    "
                                />

                                <span>
                                    {{
                                        template.is_active
                                            ? "Активен"
                                            : "Неактивен"
                                    }}
                                </span>
                            </div>

                            <div
                                v-if="template.is_default"
                                class="text-[14px] text-muted-foreground"
                            >
                                По умолчанию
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
import { LayoutTemplate, LoaderCircle, Palette, Plus } from "@lucide/vue";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getTemplates, type DisplayTemplate } from "@/entities/template/api";
import CreateTemplateModal from "@/modules/template/CreateTemplateModal.vue";

const templates = ref<DisplayTemplate[]>([]);
const isLoading = ref(false);

function getThemeTitle(theme: string) {
    if (theme === "dark") {
        return "Тёмная";
    }

    if (theme === "light") {
        return "Светлая";
    }

    return theme;
}

async function loadTemplates() {
    isLoading.value = true;

    try {
        const { data } = await getTemplates();
        templates.value = data;
    } catch (error) {
        console.error("Ошибка при загрузке шаблонов:", error);
        toast.error("Не удалось загрузить шаблоны");
    } finally {
        isLoading.value = false;
    }
}

function handleTemplateCreated(template: DisplayTemplate) {
    templates.value.unshift(template);
}

onMounted(() => {
    loadTemplates();
});
</script>
