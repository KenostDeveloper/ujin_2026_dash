import type { RouteModule } from "@/types/route";
import page from "./views/page.vue";
import PageTemplate from "./views/PageTemplate.vue";

const module: RouteModule = {
    name: "templates",
    baseRoute: "/templates",
    routes: [
        {
            path: "",
            component: page,
            layout: "default",
            meta: { public: true },
        },
        {
            path: ":id",
            component: PageTemplate,
            layout: "default",
            meta: { public: true },
        },
    ],
};

export default module;
