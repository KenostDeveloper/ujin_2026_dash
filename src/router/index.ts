import {
    createRouter,
    createWebHistory,
    type RouteRecordRaw,
} from "vue-router";
import type { RouteModule, CustomRouteConfig } from "@/types/route";
import { useAuthStore } from "@/entities/auth/model";

const modules = import.meta.glob<{ default: RouteModule }>(
    "../pages/**/config.ts",
    { eager: true },
);

const dynamicRoutes: RouteRecordRaw[] = [];

Object.values(modules).forEach((module) => {
    const moduleConfig = module.default;
    if (!moduleConfig) return;

    moduleConfig.routes.forEach((route: CustomRouteConfig) => {
        const base = moduleConfig.baseRoute.replace(/\/$/, "");
        const subPath = route.path.startsWith("/")
            ? route.path
            : `/${route.path}`;
        const fullPath = subPath === "/" ? base : `${base}${subPath}`;

        const finalRoute = {
            ...route,
            path: fullPath,
            name:
                route.name ||
                `${moduleConfig.name}-${route.path.replace(/[^a-zA-Z0-9]/g, "")}`,
            meta: {
                ...route.meta,
                layout: route.layout || "default",
            },
        };

        delete (finalRoute as any).layout;

        dynamicRoutes.push(finalRoute as RouteRecordRaw);
    });
});

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: "/",
            redirect: "/complex",
        },
        ...dynamicRoutes,
    ],
});

const LOGIN_ROUTE = "/auth/login";
const AUTHORIZED_ROUTE = "/complex";

const publicRoutes = [LOGIN_ROUTE];

router.beforeEach(async (to, from, next) => {
    const auth = useAuthStore();

    if (!auth.isRestored) {
        await auth.restoreAuth();
    }

    const isAuthorized = Boolean(auth.token);
    const isPublicRoute = publicRoutes.includes(to.path);
    const isLoginRoute = to.path === LOGIN_ROUTE;

    if (isLoginRoute && isAuthorized) {
        next(AUTHORIZED_ROUTE);
        return;
    }

    if (!isPublicRoute && !isAuthorized) {
        next(LOGIN_ROUTE);
        return;
    }

    next();
});

export default router;
