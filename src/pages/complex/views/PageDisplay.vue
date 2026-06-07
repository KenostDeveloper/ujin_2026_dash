<template>
    <div class="px-[24px] py-[32px] space-y-6 pb-32">
        <div
            v-if="isPageLoading"
            class="flex items-center gap-2 text-muted-foreground"
        >
            <LoaderCircle class="h-4 w-4 animate-spin" />
            Загрузка дисплея...
        </div>

        <div
            v-else-if="!displayInfo"
            class="rounded-lg border p-6 text-center text-muted-foreground"
        >
            Дисплей не найден
        </div>

        <div v-else class="space-y-6">
            <div class="max-w-2xl w-full">
                <div class="text-xl mb-2">Ссылка на дисплей</div>

                <Item variant="outline">
                    <ItemContent>
                        <ItemTitle>
                            <div class="flex items-center gap-1.5">
                                <div
                                    :class="[
                                        'w-2 h-2 rounded-full',
                                        displayInfo.is_online
                                            ? 'bg-green-500'
                                            : 'bg-red-500',
                                    ]"
                                />
                            </div>
                            Дисплей "{{ displayInfo.name }}"
                        </ItemTitle>
                        <ItemDescription>{{
                            displayPublicLink
                        }}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Button
                            variant="outline"
                            size="sm"
                            @click="copyPublicLink"
                        >
                            Копировать
                        </Button>
                    </ItemActions>
                </Item>
            </div>

            <DisplayInfoSheet
                :display-data="displayInfo"
                @info-updated="refreshDisplayData"
            />

            <TemplateSheet
                :display-id="displayInfo.id"
                :display-name="displayInfo.name"
                :current-template="currentTemplateInfo"
                :available-templates="allTemplates"
                :screen-width="displayInfo.resolution_width"
                :screen-height="displayInfo.resolution_height"
                @template-applied="handleTemplateApplied"
            />

            <WidgetSettings
                ref="widgetSettingsRef"
                :template-widgets="widgetsFromTemplate"
                :display-meta="displayInfo.meta"
                @meta-updated="saveWidgetMeta"
            />
        </div>
    </div>

    <Toolbar :loading="isSavingMeta" @back="goBack" @save="handleSave" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue-sonner";
import { LoaderCircle } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import Toolbar from "@/components/toolbar/Toolbar.vue";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemTitle,
} from "@/components/ui/item";
import {
    getDisplay,
    updateDisplay,
    type Display,
} from "@/entities/display/api";
import {
    getTemplate,
    getTemplates,
    type DisplayTemplate,
} from "@/entities/template/api";
import DisplayInfoSheet from "@/modules/display/components/DisplayInfoSheet.vue";
import TemplateSheet from "@/modules/display/components/TemplateSheet.vue";
import WidgetSettings from "@/modules/display/components/WidgetSettings.vue";

const route = useRoute();
const router = useRouter();

const displayInfo = ref<Display | null>(null);
const currentTemplateInfo = ref<DisplayTemplate | null>(null);
const allTemplates = ref<DisplayTemplate[]>([]);
const isPageLoading = ref(false);
const isSavingMeta = ref(false);
const pendingMetaUpdate = ref<Record<string, unknown> | null>(null);

const widgetSettingsRef = ref<InstanceType<typeof WidgetSettings> | null>(null);

async function handleSave() {
    if (widgetSettingsRef.value) {
        widgetSettingsRef.value.commitChanges();
    }
}

const currentDisplayId = computed(() => Number(route.params.display_id));

const displayPublicLink = computed(() => {
    if (!displayInfo.value?.code) return "";
    return `${import.meta.env.VITE_PUBLIC_TV}/${displayInfo.value.code}`;
});

const widgetsFromTemplate = computed(() => {
    if (!currentTemplateInfo.value?.widgets) return [];

    return currentTemplateInfo.value.widgets.map(
        (widget: any, index: number) => {
            const placedWidget = placedWidgetsMap.value.get(widget.id);

            return {
                id: widget.id,
                type: widget.type,
                title: widget.title,
                w: widget.w,
                h: widget.h,
                widgetInstanceId:
                    placedWidget?.widgetInstanceId ||
                    `widget_${widget.id}_${index}`,
                settings: placedWidget?.customSettings || {},
            };
        },
    );
});

const placedWidgetsMap = computed(() => {
    const meta = displayInfo.value?.meta as any;
    const widgets = meta?.template_widgets || [];
    const map = new Map();

    for (const widget of widgets) {
        if (widget.widgetInstanceId) {
            map.set(widget.id, widget);
        }
    }

    return map;
});

async function refreshDisplayData() {
    if (!currentDisplayId.value) return;

    isPageLoading.value = true;

    try {
        const { data: freshDisplay } = await getDisplay(currentDisplayId.value);
        displayInfo.value = freshDisplay;

        if (freshDisplay.current_template_id) {
            const { data: freshTemplate } = await getTemplate(
                freshDisplay.current_template_id,
            );
            currentTemplateInfo.value = freshTemplate;
        } else {
            currentTemplateInfo.value = null;
        }
    } catch (error) {
        console.error("Ошибка загрузки дисплея:", error);
        toast.error("Не удалось загрузить данные дисплея");
    } finally {
        isPageLoading.value = false;
    }
}

async function handleTemplateApplied() {
    await refreshDisplayData();
    toast.success("Шаблон успешно применен");
}

async function loadTemplatesList() {
    try {
        const { data } = await getTemplates();
        allTemplates.value = data;
    } catch (error) {
        console.error("Ошибка загрузки шаблонов:", error);
        toast.error("Не удалось загрузить список шаблонов");
    }
}

async function saveWidgetMeta(updatedMeta: Record<string, unknown>) {
    if (!displayInfo.value) return;

    isSavingMeta.value = true;

    try {
        await updateDisplay(displayInfo.value.id, { meta: updatedMeta });
        displayInfo.value.meta = updatedMeta;
        toast.success("Настройки виджетов сохранены");
    } catch (error) {
        console.error("Ошибка сохранения настроек:", error);
        toast.error("Не удалось сохранить настройки виджетов");
    } finally {
        isSavingMeta.value = false;
    }
}

function goBack() {
    router.back();
}

async function copyPublicLink() {
    if (!displayPublicLink.value) return;

    try {
        await navigator.clipboard.writeText(displayPublicLink.value);
        toast.success("Ссылка скопирована в буфер обмена");
    } catch (error) {
        console.error("Ошибка копирования:", error);
        toast.error("Не удалось скопировать ссылку");
    }
}

onMounted(() => {
    refreshDisplayData();
    loadTemplatesList();
});
</script>
