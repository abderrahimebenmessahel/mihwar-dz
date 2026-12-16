import { handleReport } from '../../worker/report.mjs';
import catalog from '../../worker/catalog.json';
export const onRequest = ({ request, env }) => handleReport(request, env, catalog);
