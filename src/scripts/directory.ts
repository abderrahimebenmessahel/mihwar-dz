const root = document.querySelector<HTMLElement>('[data-directory]');
if (root) {
  const form = root.querySelector<HTMLFormElement>('form')!;
  const cards = [...root.querySelectorAll<HTMLElement>('[data-service-id]')];
  const status = root.querySelector<HTMLElement>('[data-results-status]')!;
  const empty = root.querySelector<HTMLElement>('[data-no-results]')!;
  let generation = 0; let searchModule: Promise<any> | undefined;
  const controls = ['q', 'family', 'scope', 'channel'];
  const params = new URLSearchParams(location.search);
  for (const key of controls) { const control = form.elements.namedItem(key) as HTMLInputElement; control.value = params.get(key) || ''; }
  async function update() {
    const current = ++generation; const data = new FormData(form); const query = String(data.get('q') || '').trim();
    const family = String(data.get('family') || ''); const scope = String(data.get('scope') || ''); const channel = String(data.get('channel') || '');
    let matches: Set<string> | undefined; let failed = false;
    const url = new URL(location.href); for (const key of controls) { const value = String(data.get(key) || '').trim(); if (value) url.searchParams.set(key, value); else url.searchParams.delete(key); } history.replaceState(null, '', url);
    if (query) {
      status.textContent = root!.dataset.loading!;
      try {
        const moduleUrl = '/pagefind/pagefind.js';
        searchModule ||= import(/* @vite-ignore */ moduleUrl);
        const pagefind = await searchModule; const result = await pagefind.search(query);
        const documents = await Promise.all(result.results.map((r: any) => r.data()));
        matches = new Set(documents.map((d: any) => d.meta.id));
      } catch { failed = true; searchModule = undefined; }
    }
    if (current !== generation) return;
    let count = 0;
    for (const card of cards) {
      const show = (!matches || matches.has(card.dataset.serviceId!)) && (!family || card.dataset.family === family) && (!scope || card.dataset.scope === scope) && (!channel || card.dataset.channels!.split(' ').includes(channel));
      card.hidden = !show; if (show) count++;
    }
    empty.hidden = count > 0; status.textContent = failed ? root!.dataset.error! : `${root!.dataset.count}: ${count}`;
  }
  form.addEventListener('submit', e => { e.preventDefault(); void update(); });
  form.querySelectorAll('select').forEach(s => s.addEventListener('change', () => void update()));
  form.addEventListener('reset', e => { e.preventDefault(); for (const key of controls) (form.elements.namedItem(key) as HTMLInputElement).value = ''; void update(); });
  if (location.search) void update();
}
