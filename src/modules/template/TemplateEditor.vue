<template>
    <div class="w-full flex gap-4">
        <Card class="max-w-2xl w-full bg-secondary p-3">
            <div
                ref="gridRef"
                class="display-grid h-full relative grid grid-cols-12 auto-rows-[88px] gap-4 min-h-[560px] rounded-[24px]"
                :class="{
                    'display-grid-active': isOverGrid,
                }"
            >
                <div
                    v-if="!placedWidgets.length && !dropSlot"
                    class="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground pointer-events-none"
                >
                    Перетащи виджет сюда
                </div>

                <div
                    v-if="dropSlot"
                    class="widget-drop-slot rounded-[24px] pointer-events-none"
                    :style="{
                        gridColumn: `${dropSlot.x} / span ${dropSlot.width}`,
                        gridRow: `${dropSlot.y} / span ${dropSlot.height}`,
                    }"
                />

                <div
                    v-for="widget in placedWidgets"
                    :key="widget.widgetInstanceId"
                    class="widget-card border bg-card rounded-[24px] p-4 cursor-grab active:cursor-grabbing select-none"
                    :class="{
                        'widget-card-dragging-source':
                            isDraggingPlacedWidget(widget),
                    }"
                    :style="{
                        gridColumn: `${widget.x} / span ${widget.width}`,
                        gridRow: `${widget.y} / span ${widget.height}`,
                    }"
                    @pointerdown="startDisplayDrag(widget, $event)"
                >
                    <div class="text-sm font-medium">
                        {{ widget.title }}
                    </div>

                    <div class="mt-1 text-xs text-muted-foreground">
                        {{ widget.width }} × {{ widget.height }}
                    </div>
                </div>
            </div>
        </Card>

        <Card
            ref="libraryRef"
            class="max-w-2xl w-full p-0 gap-0 px-3 py-3 bg-secondary"
            :class="{
                'delete-zone-active': isDeleteTarget,
            }"
        >
            <div class="mb-3 flex items-center justify-between">
                <span>Выбор виджетов</span>

                <span
                    v-if="dragState?.source === 'display'"
                    class="text-xs text-muted-foreground"
                >
                    Перетащи сюда, чтобы удалить
                </span>
            </div>

            <div class="grid grid-cols-12 gap-4">
                <div
                    v-for="libraryWidget in availableWidgets"
                    :key="`${libraryWidget.libraryId}-${libraryWidget.title}-${libraryWidget.width}-${libraryWidget.height}`"
                    class="widget-library-card border bg-card rounded-[24px] h-[200px] p-4 cursor-grab active:cursor-grabbing select-none"
                    :style="{
                        gridColumn: `span ${libraryWidget.width} / span ${libraryWidget.width}`,
                    }"
                    @pointerdown="startLibraryDrag(libraryWidget, $event)"
                >
                    <div class="text-sm font-medium">
                        {{ libraryWidget.title }}
                    </div>

                    <div class="mt-1 text-xs text-muted-foreground">
                        {{ libraryWidget.width }} × {{ libraryWidget.height }}
                    </div>
                </div>
            </div>
        </Card>
    </div>

    <Teleport to="body">
        <div
            v-if="dragState"
            class="floating-widget"
            :class="{
                'floating-widget-over-grid': isOverGrid,
                'floating-widget-delete': isDeleteTarget,
            }"
            :style="floatingWidgetStyle"
        >
            <div class="text-sm font-medium">
                {{ dragState.widget.title }}
            </div>

            <div class="mt-1 text-xs text-muted-foreground">
                {{ dragState.widget.width }} ×
                {{ dragState.widget.height }}
            </div>
        </div>
    </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";

import { Card } from "@/components/ui/card";
import type { TemplateWidget } from "@/entities/template/api";

type LibraryWidget = {
    libraryId: number;
    type: string;
    source: string;
    title: string;
    width: number;
    height: number;
    defaultSettings: Record<string, unknown>;
};

type PlacedWidget = {
    libraryId: number;
    type: string;
    source: string;
    title: string;
    width: number;
    height: number;
    x: number;
    y: number;
    widgetInstanceId: string;
    customSettings: Record<string, unknown>;
};

type DragState = {
    source: "library" | "display";
    widget: LibraryWidget | PlacedWidget;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
};

const props = defineProps<{
    modelValue?: TemplateWidget[];
}>();

const emit = defineEmits<{
    "update:modelValue": [widgets: TemplateWidget[]];
}>();

const gridRef = ref<HTMLElement | null>(null);
const libraryRef = ref<InstanceType<typeof Card> | HTMLElement | null>(null);

const dragState = ref<DragState | null>(null);
const dropSlot = ref<PlacedWidget | null>(null);

const isOverGrid = ref(false);
const isDeleteTarget = ref(false);

const cursorPosition = ref({
    clientX: 0,
    clientY: 0,
});

const GRID_COLUMNS = 12;
const ROW_HEIGHT_PX = 88;
const GAP_PX = 16;

const availableWidgets = ref<LibraryWidget[]>([
    {
        libraryId: 1,
        type: "banner",
        source: "local",
        title: "Рекламный баннер",
        width: 12,
        height: 4,
        defaultSettings: {},
    },
    {
        libraryId: 2,
        type: "banner",
        source: "local",
        title: "Рекламный баннер",
        width: 12,
        height: 3,
        defaultSettings: {},
    },
    {
        libraryId: 3,
        type: "banner",
        source: "local",
        title: "Рекламный баннер",
        width: 6,
        height: 4,
        defaultSettings: {},
    },
    {
        libraryId: 4,
        type: "news",
        source: "local",
        title: "Новости УК",
        width: 6,
        height: 4,
        defaultSettings: {},
    },
    {
        libraryId: 5,
        type: "news",
        source: "local",
        title: "Новости УК",
        width: 12,
        height: 3,
        defaultSettings: {},
    },
    {
        libraryId: 6,
        type: "rules",
        source: "local",
        title: "Правила ЖК",
        width: 12,
        height: 3,
        defaultSettings: {},
    },
    {
        libraryId: 7,
        type: "rules",
        source: "local",
        title: "Правила ЖК",
        width: 6,
        height: 4,
        defaultSettings: {},
    },
    {
        libraryId: 8,
        type: "parking",
        source: "local",
        title: "Свободные парковки",
        width: 6,
        height: 2,
        defaultSettings: {},
    },
    {
        libraryId: 9,
        type: "storage",
        source: "local",
        title: "Свободные кладовые",
        width: 6,
        height: 2,
        defaultSettings: {},
    },
    {
        libraryId: 10,
        type: "parking",
        source: "local",
        title: "Свободные парковки",
        width: 3,
        height: 2,
        defaultSettings: {},
    },
    {
        libraryId: 11,
        type: "storage",
        source: "local",
        title: "Свободные кладовые",
        width: 3,
        height: 2,
        defaultSettings: {},
    },
    {
        libraryId: 12,
        type: "weather",
        source: "local",
        title: "Погода",
        width: 6,
        height: 2,
        defaultSettings: {},
    },
    {
        libraryId: 13,
        type: "weather",
        source: "local",
        title: "Погода",
        width: 3,
        height: 2,
        defaultSettings: {},
    },
    {
        libraryId: 14,
        type: "cameras",
        source: "local",
        title: "Видео камеры",
        width: 9,
        height: 2,
        defaultSettings: {},
    },
    {
        libraryId: 15,
        type: "cameras",
        source: "local",
        title: "Видео камеры",
        width: 12,
        height: 3,
        defaultSettings: {},
    },
    {
        libraryId: 16,
        type: "news",
        source: "news_city",
        title: "Новости города",
        width: 6,
        height: 4,
        defaultSettings: {},
    },
    {
        libraryId: 17,
        type: "news_city",
        source: "local",
        title: "Новости города",
        width: 12,
        height: 3,
        defaultSettings: {},
    },
]);

const placedWidgets = ref<PlacedWidget[]>([]);

let instanceCounter = 1;

function generateWidgetInstanceId(): string {
    return `w_${Date.now()}_${instanceCounter++}`;
}

const floatingWidgetStyle = computed(() => {
    if (!dragState.value) return {};

    return {
        width: `${dragState.value.width}px`,
        height: `${dragState.value.height}px`,
        transform: `translate3d(${cursorPosition.value.clientX - dragState.value.offsetX}px, ${
            cursorPosition.value.clientY - dragState.value.offsetY
        }px, 0)`,
    };
});

watch(
    () => props.modelValue,
    (savedWidgets) => {
        if (!savedWidgets || savedWidgets.length === 0) {
            placedWidgets.value = [];
            return;
        }

        placedWidgets.value = savedWidgets.map((widget) => {
            const storedSettings = widget.settings || {};

            let instanceId: string;
            if (typeof storedSettings.widgetInstanceId === "string") {
                instanceId = storedSettings.widgetInstanceId;
            } else {
                instanceId = generateWidgetInstanceId();
            }

            const sourceId = storedSettings.libraryId as number;
            const sourceWidget = availableWidgets.value.find(
                (w) => w.libraryId === sourceId,
            );

            if (!sourceWidget) {
                return {
                    libraryId: sourceId || 0,
                    type: widget.type,
                    source: widget.source,
                    title: widget.title,
                    width: widget.w,
                    height: widget.h,
                    x: widget.x,
                    y: widget.y,
                    widgetInstanceId: instanceId,
                    customSettings: storedSettings,
                };
            }

            return {
                libraryId: sourceWidget.libraryId,
                type: sourceWidget.type,
                source: sourceWidget.source,
                title: sourceWidget.title,
                width: sourceWidget.width,
                height: sourceWidget.height,
                x: widget.x,
                y: widget.y,
                widgetInstanceId: instanceId,
                customSettings: {
                    ...storedSettings,
                    libraryId: sourceWidget.libraryId,
                },
            };
        });
    },
    { immediate: true, deep: true },
);

function startLibraryDrag(widget: LibraryWidget, event: PointerEvent) {
    startDrag("library", widget, event);
}

function startDisplayDrag(widget: PlacedWidget, event: PointerEvent) {
    startDrag("display", widget, event);
}

function isDraggingPlacedWidget(widget: PlacedWidget) {
    const currentDrag = dragState.value;

    if (!currentDrag) return false;
    if (currentDrag.source !== "display") return false;
    if (!("widgetInstanceId" in currentDrag.widget)) return false;

    const draggedWidget = currentDrag.widget as PlacedWidget;
    return draggedWidget.widgetInstanceId === widget.widgetInstanceId;
}

function startDrag(
    source: "library" | "display",
    widget: LibraryWidget | PlacedWidget,
    event: PointerEvent,
) {
    if (event.button !== 0) return;

    const targetElement = event.currentTarget as HTMLElement;
    const elementRect = targetElement.getBoundingClientRect();

    cursorPosition.value = {
        clientX: event.clientX,
        clientY: event.clientY,
    };

    dragState.value = {
        source,
        widget,
        offsetX: event.clientX - elementRect.left,
        offsetY: event.clientY - elementRect.top,
        width: elementRect.width,
        height: elementRect.height,
    };

    event.preventDefault();

    document.body.classList.add("widget-is-dragging");

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", clearDrag);

    updateTargetZones(event.clientX, event.clientY);
}

function onPointerMove(event: PointerEvent) {
    if (!dragState.value) return;

    cursorPosition.value = {
        clientX: event.clientX,
        clientY: event.clientY,
    };

    updateTargetZones(event.clientX, event.clientY);
}

function onPointerUp(event: PointerEvent) {
    if (!dragState.value) {
        clearDrag();
        return;
    }

    updateTargetZones(event.clientX, event.clientY);

    if (
        dragState.value.source === "library" &&
        isOverGrid.value &&
        dropSlot.value
    ) {
        const sourceWidget = dragState.value.widget as LibraryWidget;

        const newWidget: PlacedWidget = {
            libraryId: sourceWidget.libraryId,
            type: sourceWidget.type,
            source: sourceWidget.source,
            title: sourceWidget.title,
            width: sourceWidget.width,
            height: sourceWidget.height,
            x: dropSlot.value.x,
            y: dropSlot.value.y,
            widgetInstanceId: generateWidgetInstanceId(),
            customSettings: {},
        };

        placedWidgets.value.push(newWidget);
        emitWidgetsUpdate();
    }

    if (
        dragState.value.source === "display" &&
        isOverGrid.value &&
        dropSlot.value
    ) {
        const draggedWidget = dragState.value.widget as PlacedWidget;

        placedWidgets.value = placedWidgets.value.map((widget) => {
            if (widget.widgetInstanceId !== draggedWidget.widgetInstanceId)
                return widget;

            return {
                ...widget,
                x: dropSlot.value!.x,
                y: dropSlot.value!.y,
            };
        });

        emitWidgetsUpdate();
    }

    if (dragState.value.source === "display" && isDeleteTarget.value) {
        const draggedWidget = dragState.value.widget as PlacedWidget;

        placedWidgets.value = placedWidgets.value.filter(
            (widget) =>
                widget.widgetInstanceId !== draggedWidget.widgetInstanceId,
        );

        emitWidgetsUpdate();
    }

    clearDrag();
}

function emitWidgetsUpdate() {
    const widgetsForSave = placedWidgets.value.map((widget) => ({
        type: widget.type,
        source: widget.source,
        title: widget.title,
        x: widget.x,
        y: widget.y,
        w: widget.width,
        h: widget.height,
        settings: {
            ...widget.customSettings,
            libraryId: widget.libraryId,
            widgetInstanceId: widget.widgetInstanceId,
        },
    }));

    emit("update:modelValue", widgetsForSave);
}

function updateTargetZones(clientX: number, clientY: number) {
    updateGridDropZone(clientX, clientY);
    updateDeleteZone(clientX, clientY);
}

function updateGridDropZone(clientX: number, clientY: number) {
    if (!gridRef.value || !dragState.value) return;

    const gridRect = gridRef.value.getBoundingClientRect();

    const isInsideGrid =
        clientX >= gridRect.left &&
        clientX <= gridRect.right &&
        clientY >= gridRect.top &&
        clientY <= gridRect.bottom;

    isOverGrid.value = isInsideGrid;

    if (!isInsideGrid) {
        dropSlot.value = null;
        return;
    }

    const gridPosition = getGridPositionFromPixels(clientX, clientY);
    const sourceWidget = dragState.value.widget;

    let existingInstanceId: string | undefined;

    if (
        dragState.value.source === "display" &&
        "widgetInstanceId" in sourceWidget
    ) {
        existingInstanceId = sourceWidget.widgetInstanceId;
    }

    const newWidgetPosition: PlacedWidget = {
        libraryId: sourceWidget.libraryId,
        type: sourceWidget.type,
        source: sourceWidget.source,
        title: sourceWidget.title,
        width: sourceWidget.width,
        height: sourceWidget.height,
        x: gridPosition.x,
        y: gridPosition.y,
        widgetInstanceId: existingInstanceId || generateWidgetInstanceId(),
        customSettings: {},
    };

    dropSlot.value = findFreePlaceForWidget(
        newWidgetPosition,
        existingInstanceId,
    );
}

function updateDeleteZone(clientX: number, clientY: number) {
    if (!dragState.value || dragState.value.source !== "display") {
        isDeleteTarget.value = false;
        return;
    }

    const libraryElement = getLibraryDomElement();

    if (!libraryElement) {
        isDeleteTarget.value = false;
        return;
    }

    const libraryRect = libraryElement.getBoundingClientRect();

    isDeleteTarget.value =
        clientX >= libraryRect.left &&
        clientX <= libraryRect.right &&
        clientY >= libraryRect.top &&
        clientY <= libraryRect.bottom;
}

function getGridPositionFromPixels(clientX: number, clientY: number) {
    const gridContainer = gridRef.value;

    if (!gridContainer || !dragState.value) {
        return { x: 1, y: 1 };
    }

    const containerRect = gridContainer.getBoundingClientRect();
    const columnWidth =
        (containerRect.width - GAP_PX * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

    const relativeLeft = clientX - containerRect.left;
    const relativeTop = clientY - containerRect.top;

    let columnIndex = Math.floor(relativeLeft / (columnWidth + GAP_PX)) + 1;
    let rowIndex = Math.floor(relativeTop / (ROW_HEIGHT_PX + GAP_PX)) + 1;

    const maxColumn = GRID_COLUMNS - dragState.value.widget.width + 1;
    columnIndex = clamp(columnIndex, 1, maxColumn);
    rowIndex = Math.max(1, rowIndex);

    return { x: columnIndex, y: rowIndex };
}

function findFreePlaceForWidget(
    widgetToPlace: PlacedWidget,
    ignoreInstanceId?: string,
) {
    const candidate = { ...widgetToPlace };

    while (
        placedWidgets.value.some((existingWidget) => {
            if (existingWidget.widgetInstanceId === ignoreInstanceId)
                return false;
            return doWidgetsOverlap(candidate, existingWidget);
        })
    ) {
        candidate.y += 1;
    }

    return candidate;
}

function doWidgetsOverlap(first: PlacedWidget, second: PlacedWidget) {
    return !(
        first.x + first.width <= second.x ||
        second.x + second.width <= first.x ||
        first.y + first.height <= second.y ||
        second.y + second.height <= first.y
    );
}

function getLibraryDomElement(): HTMLElement | null {
    const libraryReference = libraryRef.value;

    if (!libraryReference) return null;

    if ("$el" in libraryReference) {
        return libraryReference.$el as HTMLElement;
    }

    return libraryReference as HTMLElement;
}

function clearDrag() {
    dragState.value = null;
    dropSlot.value = null;
    isOverGrid.value = false;
    isDeleteTarget.value = false;

    document.body.classList.remove("widget-is-dragging");

    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", clearDrag);
}

function clamp(value: number, minValue: number, maxValue: number) {
    return Math.min(Math.max(value, minValue), maxValue);
}

onBeforeUnmount(() => {
    clearDrag();
});
</script>

<style scoped>
.display-grid {
    overflow: hidden;
    padding: 1px;
}

.display-grid::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: 24px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s ease;
    background-image:
        linear-gradient(to right, rgb(0 0 0 / 7%) 1px, transparent 1px),
        linear-gradient(to bottom, rgb(0 0 0 / 7%) 1px, transparent 1px);
    background-size: calc((100% - 176px) / 12 + 16px) 104px;
}

.display-grid-active::before {
    opacity: 1;
}

.widget-card,
.widget-library-card {
    position: relative;
    z-index: 2;
    touch-action: none;
    opacity: 1;
    transition:
        box-shadow 0.15s ease,
        transform 0.15s ease,
        opacity 0.12s ease;
}

.widget-card:hover,
.widget-library-card:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 30px rgb(0 0 0 / 8%);
}

.widget-card-dragging-source {
    opacity: 0;
    pointer-events: none;
}

.widget-drop-slot {
    --drop-color: #2563eb;

    position: relative;
    z-index: 3;
    border: 2px solid var(--drop-color);
    background: transparent;
    box-shadow:
        inset 0 0 0 2px rgb(37 99 235 / 12%),
        0 0 0 4px rgb(37 99 235 / 10%);
    animation: drop-slot-in 0.12s ease;
}

.widget-drop-slot::before {
    content: "";
    position: absolute;
    inset: 6px;
    border-radius: 18px;
    border: 1px dashed rgb(37 99 235 / 45%);
}

.delete-zone-active {
    outline: 2px solid #dc2626;
    outline-offset: 4px;
}

:global(.floating-widget) {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 9999;
    padding: 16px;
    border-radius: 24px;
    background: #ffffff;
    border: 1px solid #e5e7eb;
    box-shadow: 0 18px 50px rgb(0 0 0 / 16%);
    color: #111827;
    pointer-events: none;
    opacity: 1;
    will-change: transform;
}

:global(.floating-widget-over-grid) {
    border: 2px solid #2563eb;
    box-shadow:
        0 18px 50px rgb(0 0 0 / 18%),
        0 0 0 4px rgb(37 99 235 / 14%);
}

:global(.floating-widget-delete) {
    border: 2px solid #dc2626;
    box-shadow:
        0 18px 50px rgb(0 0 0 / 18%),
        0 0 0 4px rgb(220 38 38 / 14%);
}

:global(.widget-is-dragging) {
    user-select: none;
    cursor: grabbing;
}

@keyframes drop-slot-in {
    from {
        opacity: 0;
        transform: scale(0.96);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}
</style>
