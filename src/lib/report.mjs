export const reasons = ['link_broken', 'redirects_elsewhere', 'info_outdated', 'wrong_requirements', 'other'];
export const fields = ['who', 'requirements', 'steps', 'cost', 'delay', 'url'];
export function validateReport(input, serviceIds, routes) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  return Object.keys(input).sort().join(',') === 'field,path,reason,service_id' && typeof input.service_id === 'string' && serviceIds.includes(input.service_id) && typeof input.path === 'string' && routes.includes(input.path) && reasons.includes(input.reason) && (input.field === null || fields.includes(input.field));
}
