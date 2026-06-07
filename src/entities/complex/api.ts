import api from "@/shared/api/axios";

export interface CreateComplexPayload {
    ujin_complex_id: string;
}

export interface Complex {
    id: number;
    name: string;
    address: string;
    ujin_complex_id: string;
    is_active: boolean;
    displays_count?: number;
    buildings_count?: number;
}

export interface ComplexImportOption {
    name: string;
    address: string;
    ujin_complex_id: string;
}

export function getComplexes() {
    return api.get<Complex[]>("/api/complexes");
}

export function getComplex(complexId: number) {
    return api.get<Complex>(`/api/complexes/${complexId}/`);
}

export function getComplexImportOptions() {
    return api.get<ComplexImportOption[]>("/api/complexes/import-options");
}

export function createComplex(payload: CreateComplexPayload) {
    return api.post<Complex>("/api/complexes", payload);
}
