import api from "@/shared/api/axios";

export type TemplateTheme = "dark" | "light" | string;
export type TemplateWidgetSource = "local" | "remote" | string;
export type TemplateTargetType = "display" | "group" | string;

export interface TemplateWidget {
    type: string;
    source: TemplateWidgetSource;
    title: string;
    x: number;
    y: number;
    w: number;
    h: number;
    settings: Record<string, unknown>;
}

export interface DisplayTemplate {
    id: number;
    complex_id?: number | null;
    name: string;
    theme: TemplateTheme;
    grid_config: Record<string, unknown>;
    style_config: Record<string, unknown>;
    widgets: Record<string, unknown>[];
    is_active: boolean;
    is_default: boolean;
    created_by_user_id: number;
}

export interface CreateTemplatePayload {
    name: string;
    theme: TemplateTheme;
    grid_config: Record<string, unknown>;
    style_config: Record<string, unknown>;
    widgets: TemplateWidget[];
    is_default: boolean;
}

export interface UpdateTemplatePayload {
    name?: string;
    theme?: TemplateTheme;
    grid_config?: Record<string, unknown>;
    style_config?: Record<string, unknown>;
    widgets?: TemplateWidget[];
    is_active?: boolean;
    is_default?: boolean;
}

export interface SendTemplatePayload {
    template_id?: number | null;
    display_id?: number | null;
}

export function createTemplate(payload: CreateTemplatePayload) {
    return api.post<DisplayTemplate>("/api/templates", payload);
}

export function getTemplates() {
    return api.get<DisplayTemplate[]>("/api/templates");
}

export function getTemplate(templateId: number) {
    return api.get<DisplayTemplate>(`/api/templates/${templateId}`);
}

export function updateTemplate(
    templateId: number,
    payload: UpdateTemplatePayload,
) {
    return api.patch<DisplayTemplate>(`/api/templates/${templateId}`, payload);
}

export function deleteTemplate(templateId: number) {
    return api.delete<void>(`/api/templates/${templateId}`);
}

export function sendTemplate(payload: SendTemplatePayload) {
    return api.post<string>("/api/templates/send", payload);
}
