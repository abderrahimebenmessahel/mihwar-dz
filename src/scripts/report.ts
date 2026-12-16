interface Turnstile { render: (el: Element, options: Record<string, unknown>) => string; reset: (id: string) => void; }
const report = document.querySelector<HTMLDetailsElement>('[data-report]');
if (report?.dataset.key) {
  const form = report.querySelector<HTMLFormElement>('form')!; const button = form.querySelector<HTMLButtonElement>('button')!;
  const status = form.querySelector<HTMLElement>('[data-report-status]')!; const ar = report.dataset.locale === 'ar';
  let token = ''; let loading = false; let widget: string | undefined;
  const api = () => (window as unknown as { turnstile: Turnstile }).turnstile;
  report.addEventListener('toggle', () => {
    if (!report.open || loading) return; loading = true;
    const script = document.createElement('script'); script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; script.async = true;
    script.onload = () => { widget = api().render(form.querySelector('[data-challenge]')!, { sitekey: report.dataset.key, action: 'report', language: ar ? 'ar' : 'fr', callback: (value: string) => { token = value; button.disabled = false; }, 'expired-callback': () => { token = ''; button.disabled = true; }, 'error-callback': () => { token = ''; button.disabled = true; status.textContent = ar ? 'تعذر التحقق؛ أعد المحاولة لاحقًا.' : 'Vérification indisponible ; réessayez plus tard.'; } }); };
    script.onerror = () => { loading = false; status.textContent = ar ? 'تعذر تحميل التحقق.' : 'Impossible de charger la vérification.'; }; document.head.append(script);
  });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (!token) return; button.disabled = true;
    const data = new FormData(form);
    try {
      const response = await fetch('/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Turnstile-Token': token }, body: JSON.stringify({ service_id: form.dataset.service, path: form.dataset.path, reason: data.get('reason'), field: data.get('field') || null }) });
      if (response.status !== 204) throw new Error('Report unavailable');
      status.textContent = ar ? 'تم تسجيل البلاغ. شكرًا لمساهمتك.' : 'Signalement enregistré. Merci.';
    } catch { status.textContent = ar ? 'تعذر الإرسال؛ حاول لاحقًا عند توفر الاتصال.' : 'Envoi impossible ; réessayez avec une connexion.'; }
    finally { token = ''; if (widget) api().reset(widget); }
  });
}
