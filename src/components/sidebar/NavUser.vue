<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { ChevronsUpDown, LogOut } from "lucide-vue-next";
import { toast } from "vue-sonner";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/entities/auth/model";

const { isMobile } = useSidebar();

const auth = useAuthStore();
const router = useRouter();

const userName = computed(() => {
    return auth.fullName || auth.email || "Пользователь";
});

const userEmail = computed(() => {
    return auth.email || "";
});

async function logout() {
    try {
        await auth.logout();
        toast.success("Вы вышли из аккаунта");
        await router.push("/auth/login");
    } catch (error) {
        console.error("Ошибка выхода:", error);
        toast.error("Не удалось выйти из аккаунта");
    }
}
</script>

<template>
    <SidebarMenu>
        <SidebarMenuItem>
            <DropdownMenu>
                <DropdownMenuTrigger as-child>
                    <SidebarMenuButton
                        size="lg"
                        class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                    >
                        <div
                            class="grid flex-1 text-left text-sm leading-tight"
                        >
                            <span class="truncate font-semibold">
                                {{ userName }}
                            </span>

                            <span
                                v-if="userEmail"
                                class="truncate text-xs text-muted-foreground"
                            >
                                {{ userEmail }}
                            </span>
                        </div>

                        <ChevronsUpDown class="ml-auto size-4" />
                    </SidebarMenuButton>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                    class="w-[--reka-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                    :side="isMobile ? 'bottom' : 'right'"
                    align="end"
                    :side-offset="4"
                >
                    <DropdownMenuLabel class="p-0 font-normal">
                        <div
                            class="flex items-center gap-2 px-1 py-1.5 text-left text-sm"
                        >
                            <div
                                class="grid flex-1 text-left text-sm leading-tight"
                            >
                                <span class="truncate font-semibold">
                                    {{ userName }}
                                </span>

                                <span
                                    v-if="userEmail"
                                    class="truncate text-xs text-muted-foreground"
                                >
                                    {{ userEmail }}
                                </span>
                            </div>
                        </div>
                    </DropdownMenuLabel>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                        class="text-red-600 focus:text-red-600"
                        @click="logout"
                    >
                        <LogOut class="mr-2 size-4" />
                        <span>Выйти</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    </SidebarMenu>
</template>
