<template>
    <div
        class="fixed bottom-0 z-[100] flex h-[60px] w-[-webkit-fill-available] items-center justify-between border-t border-border bg-sidebar px-4"
    >
        <Button :disabled="loading" variant="ghost" @click="$emit('back')">
            <MoveLeft />
            Назад
        </Button>
        <div class="flex items-center gap-2">
            <slot v-if="$slots.buttons" name="buttons"></slot>
            <Button v-if="showSave" :disabled="loading" @click="$emit('save')">
                <Spinner v-if="loading" />
                <Save v-else />
                Сохранить
            </Button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { MoveLeft } from "lucide-vue-next";
import { Save } from "lucide-vue-next";

interface Props {
    loading?: boolean;
    showSave?: boolean;
}

withDefaults(defineProps<Props>(), {
    loading: false,
    showSave: true,
});

defineEmits<{
    back: [];
    save: [];
}>();
</script>
