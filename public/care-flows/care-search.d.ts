export type CareSearchEntry = { kind: string; label: string; aliases?: string[]; specialty?: string; doctorId?: number };
export type CareSearchResult = { kind: 'empty' | 'emergency' | 'matches' | 'fallback'; matches: CareSearchEntry[]; specialties: string[]; message: string };
declare const api: { searchCare(query: string, index: CareSearchEntry[]): CareSearchResult; emergencyMessage: string; hasEmergencySymptoms(query: string): boolean; isEmergencyActive(): boolean; setEmergencyActive(active: boolean): void; emergencyStorageKey: string; screeningStorageKey: string; emergencyEvent: string };
export default api;
