<template>
    <div v-if="hasBannerWidgets || hasRulesWidgets" class="max-w-2xl w-full">
        <div class="text-xl mb-2">Настройки виджетов</div>

        <div class="flex flex-col gap-2">
            <div
                v-for="bannerWidget in bannerWidgetsList"
                :key="bannerWidget.widgetInstanceId"
                class="border rounded-lg p-4 space-y-3"
            >
                <div class="font-medium">
                    Рекламный баннер
                    <span class="text-muted-foreground text-sm">
                        ({{ bannerWidget.w }}×{{ bannerWidget.h }})
                    </span>
                </div>

                <div class="space-y-2">
                    <Label>Медиафайлы</Label>

                    <div
                        v-for="(mediaFile, filePosition) in getBannerMediaFiles(
                            bannerWidget.widgetInstanceId,
                        )"
                        :key="filePosition"
                        class="flex gap-2"
                    >
                        <div class="flex-1 flex gap-2">
                            <Input
                                :model-value="mediaFile.url"
                                placeholder="URL файла или выберите файл"
                                @update:model-value="
                                    (newUrl) =>
                                        updateBannerMediaFile(
                                            bannerWidget.widgetInstanceId,
                                            filePosition,
                                            'url',
                                            String(newUrl),
                                        )
                                "
                            />
                            <input
                                :ref="
                                    (el) =>
                                        setFileInputRef(
                                            el,
                                            bannerWidget.widgetInstanceId,
                                            filePosition,
                                        )
                                "
                                type="file"
                                accept="image/*,video/*"
                                class="hidden"
                                @change="
                                    (e) =>
                                        handleFileUpload(
                                            bannerWidget.widgetInstanceId,
                                            filePosition,
                                            e,
                                        )
                                "
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                @click="
                                    triggerFileUpload(
                                        bannerWidget.widgetInstanceId,
                                        filePosition,
                                    )
                                "
                            >
                                <Upload class="h-4 w-4" />
                            </Button>
                        </div>

                        <Select
                            :model-value="mediaFile.type"
                            @update:model-value="
                                (newType) =>
                                    updateBannerMediaFile(
                                        bannerWidget.widgetInstanceId,
                                        filePosition,
                                        'type',
                                        String(newType) as 'image' | 'video',
                                    )
                            "
                        >
                            <SelectTrigger class="w-[100px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="image"
                                    >Изображение</SelectItem
                                >
                                <SelectItem value="video">Видео</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button
                            variant="ghost"
                            size="icon"
                            @click="
                                removeBannerMediaFile(
                                    bannerWidget.widgetInstanceId,
                                    filePosition,
                                )
                            "
                        >
                            <Trash2 class="h-4 w-4" />
                        </Button>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        @click="
                            addBannerMediaFile(bannerWidget.widgetInstanceId)
                        "
                    >
                        Добавить файл
                    </Button>
                </div>
            </div>

            <div
                v-for="rulesWidget in rulesWidgetsList"
                :key="rulesWidget.widgetInstanceId"
                class="border rounded-lg p-4 space-y-3"
            >
                <div class="font-medium">
                    Правила ЖК
                    <span class="text-muted-foreground text-sm">
                        ({{ rulesWidget.w }}×{{ rulesWidget.h }})
                    </span>
                </div>

                <Textarea
                    :model-value="
                        getRulesTextContent(rulesWidget.widgetInstanceId)
                    "
                    placeholder="Введите правила ЖК..."
                    rows="8"
                    @update:model-value="
                        (newContent) =>
                            updateRulesTextContent(
                                rulesWidget.widgetInstanceId,
                                String(newContent),
                            )
                    "
                />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from "vue";
import { Trash2, Upload } from "@lucide/vue";
import { toast } from "vue-sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { uploadMedia, type UploadMediaResponse } from "@/entities/display/api";

interface MediaFile {
    url: string;
    type: "image" | "video";
}

interface BannerWidgetConfiguration {
    mediaFiles: MediaFile[];
    displayInterval: number;
    transitionEffect: string;
}

interface RulesWidgetConfiguration {
    textContent: string;
}

const props = defineProps<{
    templateWidgets: Array<{
        id: number;
        type: string;
        title: string;
        w: number;
        h: number;
        widgetInstanceId: string;
        settings?: Record<string, unknown>;
    }>;
    displayMeta: Record<string, unknown>;
}>();

const emit = defineEmits<{
    metaUpdated: [newMeta: Record<string, unknown>];
}>();

const bannerWidgetsList = computed(() =>
    props.templateWidgets.filter((widget) => widget.type === "banner"),
);

const rulesWidgetsList = computed(() =>
    props.templateWidgets.filter((widget) => widget.type === "rules"),
);

const hasBannerWidgets = computed(() => bannerWidgetsList.value.length > 0);
const hasRulesWidgets = computed(() => rulesWidgetsList.value.length > 0);

const bannerConfigurations = ref<Map<string, BannerWidgetConfiguration>>(
    new Map(),
);
const rulesConfigurations = ref<Map<string, RulesWidgetConfiguration>>(
    new Map(),
);

const pendingBannerConfigurations = ref<Map<string, BannerWidgetConfiguration>>(
    new Map(),
);
const pendingRulesConfigurations = ref<Map<string, RulesWidgetConfiguration>>(
    new Map(),
);

const fileInputRefs = ref<Map<string, HTMLInputElement>>(new Map());

function setFileInputRef(
    el: any,
    widgetInstanceId: string,
    filePosition: number,
) {
    if (el) {
        const key = `${widgetInstanceId}_${filePosition}`;
        fileInputRefs.value.set(key, el as HTMLInputElement);
    }
}

function triggerFileUpload(widgetInstanceId: string, filePosition: number) {
    const key = `${widgetInstanceId}_${filePosition}`;
    const input = fileInputRefs.value.get(key);
    if (input) {
        input.value = "";
        input.click();
    }
}

async function handleFileUpload(
    widgetInstanceId: string,
    filePosition: number,
    event: Event,
) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];

    if (!file) return;

    const isValidImage = file.type.startsWith("image/");
    const isValidVideo = file.type.startsWith("video/");

    if (!isValidImage && !isValidVideo) {
        toast.error("Поддерживаются только изображения и видео");
        return;
    }

    const fileType = isValidImage ? "image" : "video";

    const maxSize = fileType === "image" ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
    if (file.size > maxSize) {
        const sizeInMb = maxSize / (1024 * 1024);
        toast.error(`Размер файла не должен превышать ${sizeInMb} МБ`);
        return;
    }

    const loadingToast = toast.loading("Загрузка файла...");

    try {
        const response = await uploadMedia(file);
        const mediaData: UploadMediaResponse = response.data;
        const fileUrl = mediaData.url;

        updateBannerMediaFile(widgetInstanceId, filePosition, "url", fileUrl);
        updateBannerMediaFile(widgetInstanceId, filePosition, "type", fileType);

        toast.success("Файл успешно загружен", { id: loadingToast });
    } catch (error) {
        console.error("Ошибка загрузки файла:", error);
        toast.error("Не удалось загрузить файл", { id: loadingToast });
    }
}

function loadConfigurationsFromMeta() {
    if (props.displayMeta?.banner_widgets) {
        const savedBanners = props.displayMeta.banner_widgets as Record<
            string,
            BannerWidgetConfiguration
        >;
        for (const [widgetId, configuration] of Object.entries(savedBanners)) {
            if (widgetId !== "NaN" && widgetId !== "undefined") {
                bannerConfigurations.value.set(widgetId, configuration);
                pendingBannerConfigurations.value.set(
                    widgetId,
                    JSON.parse(JSON.stringify(configuration)),
                );
            }
        }
    }

    if (props.displayMeta?.rules_widgets) {
        const savedRules = props.displayMeta.rules_widgets as Record<
            string,
            RulesWidgetConfiguration
        >;
        for (const [widgetId, configuration] of Object.entries(savedRules)) {
            if (widgetId !== "NaN" && widgetId !== "undefined") {
                rulesConfigurations.value.set(widgetId, configuration);
                pendingRulesConfigurations.value.set(
                    widgetId,
                    JSON.parse(JSON.stringify(configuration)),
                );
            }
        }
    }

    for (const rulesWidget of rulesWidgetsList.value) {
        const instanceId = rulesWidget.widgetInstanceId;
        if (instanceId && instanceId !== "NaN" && instanceId !== "undefined") {
            if (!pendingRulesConfigurations.value.has(instanceId)) {
                pendingRulesConfigurations.value.set(instanceId, {
                    textContent: "",
                });
            }
        }
    }

    for (const bannerWidget of bannerWidgetsList.value) {
        const instanceId = bannerWidget.widgetInstanceId;
        if (instanceId && instanceId !== "NaN" && instanceId !== "undefined") {
            if (!pendingBannerConfigurations.value.has(instanceId)) {
                pendingBannerConfigurations.value.set(instanceId, {
                    mediaFiles: [],
                    displayInterval: 5000,
                    transitionEffect: "fade",
                });
            }
        }
    }
}

function commitChanges() {
    bannerConfigurations.value.clear();
    rulesConfigurations.value.clear();

    for (const [widgetId, configuration] of pendingBannerConfigurations.value) {
        bannerConfigurations.value.set(
            widgetId,
            JSON.parse(JSON.stringify(configuration)),
        );
    }

    for (const [widgetId, configuration] of pendingRulesConfigurations.value) {
        rulesConfigurations.value.set(
            widgetId,
            JSON.parse(JSON.stringify(configuration)),
        );
    }

    saveConfigurationsToMeta();
}

function saveConfigurationsToMeta() {
    const updatedMeta: Record<string, unknown> = { ...props.displayMeta };

    if (bannerConfigurations.value.size > 0) {
        const bannersExport: Record<string, BannerWidgetConfiguration> = {};
        for (const [widgetId, configuration] of bannerConfigurations.value) {
            if (widgetId !== "NaN" && widgetId !== "undefined") {
                bannersExport[widgetId] = configuration;
            }
        }
        if (Object.keys(bannersExport).length > 0) {
            updatedMeta.banner_widgets = bannersExport;
        }
    }

    if (rulesConfigurations.value.size > 0) {
        const rulesExport: Record<string, RulesWidgetConfiguration> = {};
        for (const [widgetId, configuration] of rulesConfigurations.value) {
            if (widgetId !== "NaN" && widgetId !== "undefined") {
                rulesExport[widgetId] = configuration;
            }
        }
        if (Object.keys(rulesExport).length > 0) {
            updatedMeta.rules_widgets = rulesExport;
        }
    }

    emit("metaUpdated", updatedMeta);
}

function getBannerMediaFiles(widgetInstanceId: string): MediaFile[] {
    if (
        !widgetInstanceId ||
        widgetInstanceId === "NaN" ||
        widgetInstanceId === "undefined"
    ) {
        return [];
    }
    const configuration =
        pendingBannerConfigurations.value.get(widgetInstanceId);
    return configuration?.mediaFiles || [];
}

function updateBannerMediaFile(
    widgetInstanceId: string,
    filePosition: number,
    fieldName: keyof MediaFile,
    newValue: string,
) {
    if (
        !widgetInstanceId ||
        widgetInstanceId === "NaN" ||
        widgetInstanceId === "undefined"
    ) {
        return;
    }

    let configuration = pendingBannerConfigurations.value.get(widgetInstanceId);

    if (!configuration) {
        configuration = {
            mediaFiles: [],
            displayInterval: 5000,
            transitionEffect: "fade",
        };
    }

    if (!configuration.mediaFiles[filePosition]) {
        configuration.mediaFiles[filePosition] = { url: "", type: "image" };
    }

    configuration.mediaFiles[filePosition][fieldName] = newValue as never;
    pendingBannerConfigurations.value.set(widgetInstanceId, {
        ...configuration,
    });
}

function addBannerMediaFile(widgetInstanceId: string) {
    if (
        !widgetInstanceId ||
        widgetInstanceId === "NaN" ||
        widgetInstanceId === "undefined"
    ) {
        return;
    }

    let configuration = pendingBannerConfigurations.value.get(widgetInstanceId);

    if (!configuration) {
        configuration = {
            mediaFiles: [],
            displayInterval: 5000,
            transitionEffect: "fade",
        };
    }

    configuration.mediaFiles.push({ url: "", type: "image" });
    pendingBannerConfigurations.value.set(widgetInstanceId, {
        ...configuration,
    });
}

function removeBannerMediaFile(widgetInstanceId: string, filePosition: number) {
    if (
        !widgetInstanceId ||
        widgetInstanceId === "NaN" ||
        widgetInstanceId === "undefined"
    ) {
        return;
    }

    const configuration =
        pendingBannerConfigurations.value.get(widgetInstanceId);

    if (configuration) {
        configuration.mediaFiles.splice(filePosition, 1);
        pendingBannerConfigurations.value.set(widgetInstanceId, {
            ...configuration,
        });
    }
}

function getRulesTextContent(widgetInstanceId: string): string {
    if (
        !widgetInstanceId ||
        widgetInstanceId === "NaN" ||
        widgetInstanceId === "undefined"
    ) {
        return "";
    }
    const configuration =
        pendingRulesConfigurations.value.get(widgetInstanceId);
    return configuration?.textContent || "";
}

function updateRulesTextContent(widgetInstanceId: string, newContent: string) {
    if (
        !widgetInstanceId ||
        widgetInstanceId === "NaN" ||
        widgetInstanceId === "undefined"
    ) {
        return;
    }
    pendingRulesConfigurations.value.set(widgetInstanceId, {
        textContent: newContent,
    });
}

defineExpose({
    commitChanges,
});

watch(
    () => props.templateWidgets,
    () => {
        loadConfigurationsFromMeta();
    },
    { deep: true, immediate: true },
);

onMounted(() => {
    loadConfigurationsFromMeta();
});
</script>
