import type { RouteRecordRaw } from "vue-router";

export interface CustomRouteMeta {
    title?: string;
    public?: boolean;
    permissions?: string[];
    breadcrumb?: Array<{
        title: string;
        path?: string;
    }>;
    menu?: {
        icon: string;
        title: string;
        showInMenu: boolean;
        order: number;
    };
    layout?: "default" | "auth";
    [key: string]: any;
}

export type CustomRouteConfig = Omit<RouteRecordRaw, "meta" | "children"> & {
    layout?: "default" | "auth";
    meta?: CustomRouteMeta;
    children?: CustomRouteConfig[];
};

export interface RouteModule {
    name: string;
    baseRoute: string;
    routes: CustomRouteConfig[];
}
