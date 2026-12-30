// The work order: the house, the two tick lists and the form are one list of jobs. There is no server yet, so sending opens the
// customer's own text message or email with the request written out. Nothing is collected here.
const PHONE = '+19807222642', EMAIL = 'Douglaslittle911@gmail.com';
const HEARD = ['Instagram', 'Facebook', 'Google', 'Friend or family', 'Yard sign', 'Flyer', 'Returning customer', 'Other'];
const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];
const picked = new Set();
const heard = new URLSearchParams(location.search).get('heard');
if (HEARD.includes(heard)) $('[name=heard]').value = heard; // from a printed code

function toggle(job) {
  if (picked.has(job)) picked.delete(job); else picked.add(job);
  all('input[data-job]').forEach((b) => { b.checked = picked.has(b.dataset.job); });
  all('.tag').forEach((b) => b.setAttribute('aria-pressed', picked.has(b.dataset.job)));
  all('.house .on').forEach((i) => i.classList.toggle('show', picked.has(i.dataset.job)));
  all('.count').forEach((c) => { c.textContent = picked.size === 0 ? 'Nothing ticked yet' : picked.size === 1 ? '1 job' : `${picked.size} jobs`; });
}
all('input[data-job]').forEach((b) => b.addEventListener('change', () => toggle(b.dataset.job)));
all('.house button').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.job)));

function request() {
  const f = new FormData($('form')), v = (k) => String(f.get(k) || '').trim();
  const jobs = all('.form input[data-job]').map((b) => b.dataset.job).filter((j) => picked.has(j));
  if (!jobs.length && !v('notes')) return null;
  return [`Hi, I'd like a quote.`, jobs.length && `Work: ${jobs.join(', ')}`, `Property: ${v('property')}`, v('when') && `When: ${v('when')}`, v('address') && `Address: ${v('address')}`,
    v('notes') && `Details: ${v('notes')}`, v('name') && `Name: ${v('name')}`, v('heard') && `Heard about you: ${v('heard')}`].filter(Boolean).join('\n');
}
function say(text, bad) { const s = $('.say'); s.textContent = text; s.classList.toggle('bad', !!bad); }
all('[data-send]').forEach((b) => b.addEventListener('click', async () => {
  const text = request();
  if (!text) { say('Tick at least one job, or tell us what you need.', true); return; }
  if (b.dataset.send === 'text') { say('Your messages should open with the request written out. Press send there.'); location.href = `sms:${PHONE}?&body=${encodeURIComponent(text)}`; }
  if (b.dataset.send === 'email') { say('Your email should open with the request written out. Press send there.'); location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(text)}`; }
  if (b.dataset.send === 'copy') { try { await navigator.clipboard.writeText(text); say('Copied. Paste it into a message to us.'); } catch { say(`Couldn't copy. You can call us at (980) 722-2642.`, true); } }
}));
$('form').addEventListener('submit', (e) => e.preventDefault());
