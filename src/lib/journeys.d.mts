export interface JourneyStep { id: string; service_id: string; prerequisites: string[]; title: string; description: string; checklist: string; }
export interface Journey { id: string; i18n: { ar: { title: string; summary: string; limitation: string; steps: JourneyStep[] }; fr: { title: string; summary: string; limitation: string; steps: JourneyStep[] } } }
export function loadJourneys(serviceIds: string[]): Journey[];
export function validateJourneys(input: unknown[], serviceIds: string[]): Journey[];
