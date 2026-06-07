import api from "@/shared/api/axios";

export interface BuildingMetaAddress {
    city: string | null;
    street: string | null;
    house: string | null;
    houseNumber: string | null;
    placementNumber: string | null;
    fullAddress: string | null;
}

export interface BuildingMetaComplex {
    id: number;
    title: string;
    timezone: string;
}

export interface BuildingMetaBuilding {
    id: number;
    title: string;
    alias: string;
    floor: number | null;
    start_work_time: string | null;
    end_work_time: string | null;
    fias: unknown | null;
    apartmentCount: number | null;
    entranceCount: number | null;
    address: BuildingMetaAddress | null;
    sell_enabled: boolean;
    sell_emails: string[];
    security_number: string | null;
    ext_guid: string;
    guest_scud_pass_limit: number;
    buildings_properties_rent_available: boolean;
    resident_request_variant: string;
    apartment_plan_default: unknown | null;
    meters: {
        mode: string;
        "manual-update": {
            from_day_of_month: number | null;
            until_day_of_month: number | null;
            push_day_of_month: number | null;
            notification_message: string | null;
        };
    };
    paid_tickets_allowed: boolean;
}

export interface BuildingMetaEntrance {
    number: number;
    first_apartment: number;
    last_apartment: number;
}

export interface BuildingMeta {
    id: number;
    complex: BuildingMetaComplex;
    building: BuildingMetaBuilding;
    entrances2: BuildingMetaEntrance[];
    statistics: unknown[];
}

export interface Building {
    id: number;
    complex_id: number;
    name: string;
    address: string | null;
    building_number: string | null;
    displays_count: number;
    ujin_building_id: string;
    is_active: boolean;
    meta: BuildingMeta | null;
}

export interface GetBuildingsParams {
    complex_id: number;
}

export function getBuildings(params: GetBuildingsParams) {
    return api.get<Building[]>("/api/buildings", {
        params,
    });
}

export function getBuilding(buildingId: number) {
    return api.get<Building>(`/api/buildings/${buildingId}`);
}
