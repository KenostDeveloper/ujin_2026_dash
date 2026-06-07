import api from "@/shared/api/axios";
import { sendTemplate } from "@/entities/template/api";

export type DisplayLocationType = "hall" | string;
export type DisplayOrientation = "portrait" | "landscape" | string;

export interface Display {
    id: number;
    complex_id: number;
    building_id: number | null;
    name: string;
    code: string;
    location_type: DisplayLocationType;
    location_title: string;
    entrance: string;
    floor: string;
    orientation: DisplayOrientation;
    resolution_width: number;
    resolution_height: number;
    current_template_id: number | null;
    is_online: boolean;
    is_active: boolean;
    last_seen_at: string | null;
    meta: Record<string, unknown>;
}

export interface CreateDisplayPayload {
    complex_id: number;
    name: string;
    code: string;
    location_type: DisplayLocationType;
    location_title: string;
    entrance: string;
    floor: string;
    orientation: DisplayOrientation;
    resolution_width: number;
    resolution_height: number;
    building_id?: number | null;
    meta?: Record<string, unknown>;
}

export interface UpdateDisplayPayload {
    name?: string;
    location_type?: DisplayLocationType;
    location_title?: string;
    entrance?: string;
    floor?: string;
    orientation?: DisplayOrientation;
    resolution_width?: number;
    resolution_height?: number;
    current_template_id?: number | null;
    building_id?: number | null;
    is_online?: boolean;
    is_active?: boolean;
    meta?: Record<string, unknown>;
}

export interface GetDisplaysParams {
    complex_id?: number | null;
}

export interface UploadMediaResponse {
    filename: string;
    original_filename: string;
    content_type: string;
    path: string;
    url: string;
}

export interface ActivateEmergencyPayload {
    target_type: "display" | "group";
    display_id?: number;
    group_id?: number;
    emergency_text: string;
    priority: number;
    duration_minutes: number;
    complex_id: number;
}

export interface ResetEmergencyPayload {
    target_type: "display" | "group";
    display_id?: number;
    group_id?: number;
    complex_id: number;
}

export interface EmergencyResponse {
    id: number;
    complex_id: number;
    target_type: string;
    display_id: number;
    group_id: number;
    emergency_text: string;
    priority: number;
    is_active: boolean;
    activated_by_user_id: number;
    activated_at: string;
    expires_at: string;
    reset_at: string;
    meta: Record<string, unknown>;
}

export function getDisplays(params?: GetDisplaysParams) {
    return api.get<Display[]>("/api/displays", { params });
}

export function getDisplay(displayId: number) {
    return api.get<Display>(`/api/displays/${displayId}`);
}

export function createDisplay(payload: CreateDisplayPayload) {
    return api.post<Display>("/api/displays", payload);
}

export function updateDisplay(
    displayId: number,
    payload: UpdateDisplayPayload,
) {
    return api.patch<Display>(`/api/displays/${displayId}`, payload);
}

export function deleteDisplay(displayId: number) {
    return api.delete<void>(`/api/displays/${displayId}`);
}

export function assignTemplateToDisplay(
    displayId: number,
    templateId: number | null,
) {
    return sendTemplate({
        template_id: templateId ?? 0,
        display_id: displayId,
    });
}

export function uploadMedia(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return api.post<UploadMediaResponse>("/api/media/upload", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
}

export function activateEmergency(payload: ActivateEmergencyPayload) {
    return api.post<EmergencyResponse>("/api/emergency/activate", payload);
}

export function resetEmergency(payload: ResetEmergencyPayload) {
    return api.post<string>("/api/emergency/reset", payload);
}
