<script setup lang="ts">
import { onMounted, ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue-sonner";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import Toolbar from "@/components/toolbar/Toolbar.vue";

import TemplateEditor from "@/modules/template/TemplateEditor.vue";

import {
    getTemplate,
    updateTemplate,
    type DisplayTemplate,
    type UpdateTemplatePayload,
    type TemplateWidget,
} from "@/entities/template/api";

type TemplateTheme = "dark" | "light";

const route = useRoute();
const router = useRouter();

const templateId = computed(() => Number(route.params.id));

const isLoading = ref(true);
const isSaving = ref(false);

const template = ref<DisplayTemplate | null>(null);

const form = ref<{
    name: string;
    theme: TemplateTheme;
    is_default: boolean;
    widgets: TemplateWidget[];
}>({
    name: "",
    theme: "dark",
    is_default: false,
    widgets: [],
});

function normalizeWidgets(widgets: unknown[] | undefined): TemplateWidget[] {
    return Array.isArray(widgets) ? (widgets as TemplateWidget[]) : [];
}

async function loadTemplate() {
    isLoading.value = true;

    try {
        const { data } = await getTemplate(templateId.value);

        template.value = data;

        form.value = {
            name: data.name,
            theme: data.theme as TemplateTheme,
            is_default: data.is_default,
            widgets: normalizeWidgets(data.widgets),
        };
    } catch (e) {
        console.error(e);
        toast.error("Не удалось загрузить шаблон");
    } finally {
        isLoading.value = false;
    }
}

onMounted(loadTemplate);

async function handleSave() {
    if (!template.value) return;

    isSaving.value = true;

    try {
        const payload: UpdateTemplatePayload = {
            name: form.value.name.trim(),
            theme: form.value.theme,
            is_default: form.value.is_default,
            widgets: form.value.widgets,
        };

        await updateTemplate(templateId.value, payload);

        toast.success("Шаблон сохранён");
    } catch (e) {
        console.error(e);
        toast.error("Ошибка при сохранении шаблона");
    } finally {
        isSaving.value = false;
    }
}

const handleBack = () => {
    router.back();
};
</script>

<template>
    <div class="space-y-6 p-4 pb-24">
        <div class="max-w-2xl">
            <h3 class="mb-6 text-xl font-medium">Настройки шаблона</h3>

            <div v-if="isLoading" class="text-muted-foreground">
                Загрузка шаблона…
            </div>

            <template v-else>
                <div class="space-y-4">
                    <div class="grid gap-2">
                        <Label for="name" class="required">Название</Label>
                        <Input
                            id="name"
                            v-model="form.name"
                            placeholder="Название шаблона"
                        />
                    </div>

                    <div class="grid gap-2 w-full">
                        <Label>Тема</Label>
                        <Select
                            :model-value="form.theme"
                            @update:model-value="
                                (v) => (form.theme = v as TemplateTheme)
                            "
                        >
                            <SelectTrigger class="w-full">
                                <SelectValue />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="dark">Тёмная</SelectItem>
                                <SelectItem value="light">Светлая</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div class="flex items-center gap-3">
                        <Switch v-model="form.is_default" />
                        <span>Шаблон по умолчанию</span>
                    </div>
                </div>
            </template>
        </div>

        <div>
            <h3 class="mb-4 text-xl font-medium">Виджеты</h3>

            <TemplateEditor v-model="form.widgets" />
        </div>
    </div>

    <Toolbar
        :loading="isSaving"
        @back="handleBack"
        @save="handleSave"
    ></Toolbar>
</template>
