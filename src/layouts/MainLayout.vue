<template>
    <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
            <header
                class="z-[1] flex h-16 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12"
            >
                <div class="flex items-center gap-2 px-4">
                    <SidebarTrigger class="-ml-1" />
                    <Separator orientation="vertical" class="mr-2 h-4" />
                </div>
            </header>

            <div class="relative flex min-h-[calc(100vh-4rem)] flex-col">
                <div
                    class="relative z-10 flex min-h-[calc(100vh-4rem)] flex-col"
                >
                    <slot />
                </div>
            </div>
        </SidebarInset>
    </SidebarProvider>
</template>

<script setup lang="ts">
import AppSidebar from "@/components/sidebar/AppSidebar.vue";
import { Separator } from "@/components/ui/separator";
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
</script>
