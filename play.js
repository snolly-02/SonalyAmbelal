// Small working pieces inside the case studies.
{
  const $ = (i) => document.getElementById(i);
  // Satyum: the first version against the new one, then the meals from menu to invoice in five screens
  document.querySelectorAll('.swap').forEach((s) => {
    const keys = [...s.querySelectorAll('button')], pics = s.querySelectorAll('img'), caps = s.querySelectorAll('figcaption');
    keys.forEach((k, i) => k.onclick = () => keys.forEach((o, n) => { o.setAttribute('aria-pressed', n === i); pics[n].hidden = caps[n].hidden = n !== i; }));
  });
  if ($('week')) {
    const step = [['plan', 1500, 937, 'The weekly menu board', 'My mum builds next week from her dish library, then schedules it to go up on Saturday.'], ['order', 1500, 938, 'A customer\'s menu with their basket beside it', 'A customer fills in the days they want. The basket stays in view and groups everything by day.'], ['cook', 1500, 938, 'The kitchen board for one day, with allergies at the top and the number of portions for each dish', 'Orders are added up into portions per dish. Allergies sit above everything else.'], ['send', 700, 1515, 'The delivery list on a phone', 'On her phone, each delivery has the address, gate code, fare and a message ready to send.'], ['invoice', 1000, 1624, 'A monthly invoice listing each meal, each delivery fee and the balance due', 'On the 1st, Satyum adds up each customer\'s meals and delivery fees, then emails them the invoice. My mum used to make these by hand every month.']];
    const keys = [...$('days').children], img = $('week').querySelector('img'), cap = $('week').querySelector('figcaption');
    const go = (n) => { const [f, w, h, alt, say] = step[n]; img.src = `img/satyum-${f}.webp`; img.width = w; img.height = h; img.alt = alt; img.className = f === 'invoice' ? 'page' : h > w ? 'tall' : ''; cap.textContent = say; keys.forEach((k, i) => k.setAttribute('aria-pressed', i === n)); };
    keys.forEach((k, i) => k.onclick = () => go(i)); go(0);
  }
  // VR empathy: turn a quiet cafe up, and leave whenever you like
  if ($('load')) {
    const r = $('load'), box = $('cafe'), set = () => { const v = r.value / 100; box.style.setProperty('--v', v); const s = Math.round(v * 150); r.setAttribute('aria-valuetext', `${Math.floor(s / 60)} minutes ${s % 60} seconds`); $('mins').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    r.oninput = set; $('leave').onclick = () => { r.value = 0; set(); }; set();
  }
  // Contact: copy the address
  if ($('copy')) $('copy').onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('mail').textContent); b.textContent = 'Email copied'; } catch { getSelection().selectAllChildren($('mail')); b.textContent = 'Selected, now copy it'; } setTimeout(() => b.textContent = 'Copy email', 2400); };
}
