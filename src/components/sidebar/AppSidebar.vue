<script setup lang="ts">
import type { SidebarProps } from "@/components/ui/sidebar";
import { RouterLink } from "vue-router";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar";
import NavUser from "./NavUser.vue";

const props = defineProps<SidebarProps>();

const data = {
    navMain: [
        {
            title: "Основное",
            url: "#",
            items: [
                {
                    title: "Жилые комплексы",
                    url: "/complex",
                },
                {
                    title: "Шаблоны дисплеев",
                    url: "/templates",
                },
            ],
        },
    ],
};
</script>

<template>
    <Sidebar v-bind="props">
        <SidebarHeader class="flex items-start px-4 py-3">
            <RouterLink to="/">
                <img
                    class="h-6"
                    src="https://ujin.tech/wp-content/themes/hello-elementor/newpages/assets/img/logo-dark.svg"
                    alt="Logo"
                />
            </RouterLink>
        </SidebarHeader>

        <SidebarContent>
            <SidebarGroup v-for="item in data.navMain" :key="item.title">
                <SidebarGroupLabel>{{ item.title }}</SidebarGroupLabel>

                <SidebarGroupContent>
                    <SidebarMenu>
                        <SidebarMenuItem
                            v-for="childItem in item.items"
                            :key="childItem.title"
                        >
                            <SidebarMenuButton as-child>
                                <RouterLink
                                    v-if="childItem.url !== '#'"
                                    :to="childItem.url"
                                >
                                    {{ childItem.title }}
                                </RouterLink>

                                <a v-else href="#" @click.prevent>
                                    {{ childItem.title }}
                                </a>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
        </SidebarContent>

        <SidebarFooter class="p-2">
            <NavUser />
        </SidebarFooter>

        <SidebarRail />
    </Sidebar>
</template>
