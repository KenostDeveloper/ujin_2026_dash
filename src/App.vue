<template>
    <Toaster />

    <RouterView v-slot="{ Component, route }">
        <component :is="getLayout(route.meta.layout)">
            <component :is="Component" />
        </component>
    </RouterView>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import AuthLayout from "@/layouts/AuthLayout.vue";
import MainLayout from "@/layouts/MainLayout.vue";
import { Toaster } from "vue-sonner";

import "vue-sonner/style.css";

type LayoutName = "auth" | "default";

const layouts: Record<LayoutName, Component> = {
    auth: AuthLayout,
    default: MainLayout,
};

function getLayout(layout: unknown): Component {
    return layouts[(layout as LayoutName) || "default"] || layouts.default;
}
</script>
