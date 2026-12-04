import { API_BASE_URL } from './runtime-config.js';
import { hazardDetected, STOP_MESSAGE } from './shared/safety.js';

export async function apiRequest(route, options = {}) {
  if (route === 'decision') {
    const body = JSON.parse(options.body ?? '{}');
    if (body.stopped || hazardDetected(String(body.question ?? '')) ||
        body.history?.some(note => note.action === 'stop' || hazardDetected(String(note.question ?? '')))) {
      return Response.json({ action: 'stop', message: STOP_MESSAGE, source: 'safety-rule' });
    }
  }
  if (!API_BASE_URL) {
    if (route === 'models') return Response.json({ configured: false, models: [] });
    throw new Error('Cloud decisions are not connected on this site. Saved checks still work; stop and seek help if unsure.');
  }
  const base = new URL(API_BASE_URL, document.baseURI);
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  const response = await fetch(new URL(`api/${route}`, base), options);
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The repair service is unavailable. Use the saved checks or seek qualified help.');
  }
  return response;
}
