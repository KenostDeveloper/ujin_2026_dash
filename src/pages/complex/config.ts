import type { RouteModule } from "@/types/route";
import page from "./views/page.vue";
import PageComplex from "./views/PageComplex.vue";
import PageHouse from "./views/PageHouse.vue";
import PageDisplay from "./views/PageDisplay.vue";

const module: RouteModule = {
    name: "complex",
    baseRoute: "/complex",
    routes: [
        {
            path: "",
            component: page,
            layout: "default",
            meta: { public: true },
        },
        {
            path: ":id",
            component: PageComplex,
            layout: "default",
            meta: { public: true },
        },
        {
            path: ":id/house/:house_id",
            component: PageHouse,
            layout: "default",
            meta: { public: true },
        },
        {
            path: ":id/house/:house_id/display/:display_id",
            component: PageDisplay,
            layout: "default",
            meta: { public: true },
        },
    ],
};

export default module;
