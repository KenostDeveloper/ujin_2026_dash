<template>
    <div class="max-w-2xl w-full">
        <div class="text-xl mb-2">Шаблон</div>

        <Card class="p-4">
            <div
                v-if="currentTemplate"
                class="flex items-start justify-between"
            >
                <div class="space-y-2">
                    <div class="font-semibold">
                        {{ currentTemplate.name }}
                        <span class="text-muted-foreground font-normal"
                            >— {{ currentTemplate.id }}</span
                        >
                    </div>
                    <div class="font-medium">
                        Тема: {{ getThemeLabel(currentTemplate.theme) }}
                    </div>
                    <div
                        class="flex items-center gap-4 text-sm text-muted-foreground"
                    >
                        <div class="flex items-center gap-2">
                            <LayoutTemplate :size="14" />
                            {{ currentTemplate.widgets?.length || 0 }} виджетов
                        </div>
                        <div class="flex items-center gap-2">
                            <Monitor :size="14" />
                            {{ screenWidth }}×{{ screenHeight }}
                        </div>
                    </div>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    @click="openSelectorModal = true"
                >
                    Сменить шаблон
                </Button>
            </div>

            <div v-else class="space-y-4">
                <div class="text-muted-foreground text-center py-2">
                    Шаблон не назначен
                </div>
                <Button class="w-full" @click="openSelectorModal = true">
                    Выбрать шаблон
                </Button>
            </div>
        </Card>
    </div>

    <Sheet v-model:open="openSelectorModal">
        <SheetContent side="right" class="w-full sm:max-w-lg flex flex-col p-0">
            <SheetHeader class="px-6 py-4 border-b">
                <SheetTitle>Выбор шаблона</SheetTitle>
                <SheetDescription>
                    Выберите шаблон для дисплея "{{ displayName }}"
                </SheetDescription>
            </SheetHeader>

            <div class="flex-1 overflow-y-auto px-6 py-4">
                <div class="space-y-3">
                    <div
                        v-for="templateItem in availableTemplates"
                        :key="templateItem.id"
                        class="cursor-pointer"
                        @click="selectedTemplateId = templateItem.id"
                    >
                        <Card
                            :class="[
                                'p-4 transition-all hover:border-primary',
                                selectedTemplateId === templateItem.id
                                    ? 'border-primary bg-primary/5'
                                    : '',
                            ]"
                        >
                            <div class="flex items-start justify-between">
                                <div>
                                    <div class="font-medium">
                                        {{ templateItem.name }}
                                        —
                                        <span
                                            class="text-muted-foreground text-sm"
                                        >
                                            {{ templateItem.id }}
                                        </span>
                                    </div>
                                    <div class="text-sm text-muted-foreground">
                                        Тема:
                                        {{ getThemeLabel(templateItem.theme) }}
                                    </div>
                                    <div class="text-xs text-muted-foreground">
                                        {{ templateItem.widgets?.length || 0 }}
                                        виджетов
                                    </div>
                                </div>
                                <Check
                                    v-if="
                                        selectedTemplateId === templateItem.id
                                    "
                                    class="h-5 w-5 text-primary"
                                />
                            </div>
                        </Card>
                    </div>

                    <div
                        v-if="availableTemplates.length === 0"
                        class="text-center py-8 text-muted-foreground"
                    >
                        Нет доступных шаблонов
                    </div>
                </div>
            </div>

            <div class="border-t p-6 bg-background">
                <Button
                    class="w-full"
                    :disabled="isApplyingTemplate"
                    @click="applyTemplateSelection"
                >
                    <LoaderCircle
                        v-if="isApplyingTemplate"
                        class="h-4 w-4 mr-2 animate-spin"
                    />
                    Применить
                </Button>
            </div>
        </SheetContent>
    </Sheet>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { Check, LayoutTemplate, LoaderCircle, Monitor } from "@lucide/vue";
import { toast } from "vue-sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { sendTemplate, type DisplayTemplate } from "@/entities/template/api";

const props = defineProps<{
    displayId: number;
    displayName: string;
    currentTemplate: DisplayTemplate | null;
    availableTemplates: DisplayTemplate[];
    screenWidth: number;
    screenHeight: number;
}>();

const emit = defineEmits<{
    templateApplied: [];
}>();

const openSelectorModal = ref(false);
const isApplyingTemplate = ref(false);
const selectedTemplateId = ref<number | null>(
    props.currentTemplate?.id || null,
);

watch(
    () => props.currentTemplate,
    (newTemplate) => {
        selectedTemplateId.value = newTemplate?.id || null;
    },
);

function getThemeLabel(themeValue: string): string {
    if (themeValue === "dark") return "Тёмная";
    if (themeValue === "light") return "Светлая";
    return themeValue;
}

async function applyTemplateSelection() {
    isApplyingTemplate.value = true;

    try {
        await sendTemplate({
            display_id: props.displayId,
            template_id: selectedTemplateId.value,
        });

        const successMessage = selectedTemplateId.value
            ? "Шаблон назначен"
            : "Шаблон отвязан";

        toast.success(successMessage);
        openSelectorModal.value = false;
        emit("templateApplied");
    } catch {
        toast.error("Не удалось назначить шаблон");
    } finally {
        isApplyingTemplate.value = false;
    }
}
</script>
