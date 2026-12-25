// Order page: quantities, checks, sending. Orders go to Netlify Forms, which emails them to Sheila.
(() => {
  const $ = i => document.getElementById(i), form = $('f');
  const route = () => {
    const h = location.hash.slice(1), on = h === 'order-form' && !!form;
    document.body.classList.toggle('ordering', on);
    if (on || h === 'top') scrollTo({ top: 0, behavior: 'instant' }); else if (h && $(h)) $(h).scrollIntoView();
  };
  addEventListener('hashchange', route); route();
  if (!form) return;

  const rows = [...form.querySelectorAll('.ln')], date = $('dt');
  const num = r => Math.min(99, Math.max(0, parseInt(r.querySelector('.q input').value, 10) || 0));
  const d = new Date(); d.setDate(d.getDate() + Number(date.dataset.notice));
  date.min = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const nice = v => new Date(v + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const picked = () => rows.filter(r => num(r) > 0);
  const total = () => { const p = picked(); return p.length && p.every(r => r.dataset.price !== '') ? '$' + p.reduce((t, r) => t + num(r) * Number(r.dataset.price), 0).toFixed(2) : ''; };
  const show = () => { $('tot').textContent = total() ? 'Estimated total: ' + total() : ''; };
  form.addEventListener('input', show);
  form.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const q = $(b.dataset.q); q.value = Math.min(99, Math.max(0, (parseInt(q.value, 10) || 0) + Number(b.dataset.d))); show(); });

  const stop = (m, el) => { $('err').textContent = m; $('err').hidden = false; el.focus(); };
  const view = (id, t) => { for (const x of ['f', 'done', 'fail']) $(x).hidden = x !== id; $('oft').textContent = t; $('oft').focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); };
  let text = '';

  form.addEventListener('submit', async e => {
    e.preventDefault(); $('err').hidden = true;
    const v = n => form.elements[n].value.trim(), p = picked();
    if (!p.length) return stop('Add at least one bake to your order.', rows[0].querySelector('.q input'));
    if (!v('name')) return stop('Add your name so I know whose order it is.', $('nm'));
    if (!v('phone') && !v('email')) return stop('Add a phone number or an email so I can reply.', $('ph'));
    if (v('email') && !/^\S+@\S+\.\S+$/.test(v('email'))) return stop('Check your email address. It should look like name@example.com.', $('em'));
    if (!date.value) return stop('Choose the day you need it.', date);
    if (date.value < date.min) return stop('Choose ' + nice(date.min) + ' or later.', date);
    const items = p.map(r => { const extra = r.dataset.size || r.querySelector('.sz')?.value.trim() || ''; return num(r) + ' × ' + r.dataset.item + (extra ? ', ' + extra : ''); });
    form.elements.order.value = items.join('\n');
    form.elements['estimated total'].value = total() || 'Not all prices are listed';
    form.elements.subject.value = 'New order from ' + v('name') + ' for ' + nice(date.value);
    text = ['Order for ' + v('name'), ...items, total() && 'Estimated total: ' + total(), 'Needed: ' + nice(date.value), v('phone') && 'Phone: ' + v('phone'), v('email') && 'Email: ' + v('email'), 'Allergies: ' + (v('allergies') || 'none listed'), v('notes') && 'Notes: ' + v('notes')].filter(Boolean).join('\n');
    $('send').disabled = true; $('send').textContent = 'Sending';
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
      if (!r.ok) throw 0;
      $('sum').textContent = text; form.reset(); show(); view('done', 'Order sent');
    } catch { $('sum2').textContent = text; view('fail', 'Not sent yet'); }
    $('send').disabled = false; $('send').textContent = 'Send my order';
  });
  $('again').onclick = () => view('f', 'Order form');
  $('cp').onclick = async () => { try { await navigator.clipboard.writeText(text); $('cp').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('sum2')); } };
  addEventListener('hashchange', () => { if (location.hash === '#order-form' && $('f').hidden) view('f', 'Order form'); });
})();
