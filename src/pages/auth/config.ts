import type { RouteModule } from "@/types/route";
import page from "./views/page.vue";

const authModule: RouteModule = {
    name: "auth",
    baseRoute: "/auth",
    routes: [
        {
            path: "/login",
            component: page,
            layout: "auth",
            meta: { public: true },
        },
    ],
};

export default authModule;
