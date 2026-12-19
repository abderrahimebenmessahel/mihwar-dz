export function normalizeSearch(value:unknown):string;
export function tokenizeSearch(value:unknown):string[];
export function editDistanceAtMostOne(left:string,right:string):boolean;
export function tokenMatchMethod(query:string,candidate:string):number;
export const SEARCH_FIELD_WEIGHT:Record<string,number>;
export function rankSearchDocuments<T extends {id:string;nameAr?:string;nameFr?:string;status?:string;fields?:Record<string,string[]>}>(query:string,documents:T[],options?:{lang?:'ar'|'fr'}):Array<T&{score:number;nameLength:number}>;
