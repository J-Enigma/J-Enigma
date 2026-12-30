// Header menu, payout calculator, movers, rates table and contact form.
{
  const $ = (s, el = document) => el.querySelector(s);
  const naira = n => '₦' + Math.round(n).toLocaleString('en-NG');
  const REGISTER = 'https://app.puexchange.com/register';
  const rates = window.PUEX_RATES || [];
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const range = r => r.min === r.max
    ? r.symbol + r.min.toLocaleString()
    : `${r.symbol}${r.min.toLocaleString()} – ${r.symbol}${r.max.toLocaleString()}`;

  /* menu */
  const top = $('.top'), menu = $('.menu');
  menu.onclick = () => {
    const open = top.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  };

  /* calculator */
  const calc = $('#calc');
  if (calc) {
    const card = $('#card'), version = $('#version'), amount = $('#amount');
    let mode = 'gift';
    const choices = () => rates.filter(r => r.card === card.value);
    [...new Set(rates.map(r => r.card))].sort((a, b) => a.localeCompare(b))
      .forEach(c => card.add(new Option(c, c)));

    const fillVersions = () => {
      version.replaceChildren(...choices().map((r, i) => {
        const named = /e-?code|physical/i.test(r.name);
        return new Option(named ? r.name : `${r.name}, ${r.type.toLowerCase()}`, i);
      }));
    };
    const update = () => {
      const gift = mode === 'gift';
      const v = parseFloat(amount.value);
      const r = gift ? choices()[version.value] : null;
      const rate = gift ? r.rate : window.PUEX_CRYPTO.filter(t => t[0] <= (v || 0)).pop()[1];
      const symbol = gift ? r.symbol : '$';
      let error = '';
      if (!(v > 0)) error = 'Enter an amount to see your payout.';
      else if (gift && (v < r.min || v > r.max)) error = `This card is accepted at ${range(r)}.`;
      $('#amount-label').textContent = gift ? `Card value (${symbol})` : 'Amount of crypto (in US dollars)';
      $('#payout').textContent = error ? '₦–' : naira(v * rate);
      $('#detail').textContent = error || `at ${naira(rate)} per ${symbol}1`;
      $('#detail').classList.toggle('err', !!error);
      amount.setAttribute('aria-invalid', !!error);
    };
    const resetAmount = () => {
      const r = choices()[version.value], v = parseFloat(amount.value);
      if (!(v >= r.min && v <= r.max)) amount.value = r.min;
    };
    card.onchange = () => { fillVersions(); resetAmount(); update(); };
    version.onchange = () => { resetAmount(); update(); };
    amount.oninput = update;
    calc.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
      mode = b.dataset.mode;
      calc.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
      $('#gift-fields').hidden = mode !== 'gift';
      if (mode === 'gift') resetAmount();
      $('#sell').textContent = mode === 'gift' ? 'Sell this card' : 'Sell crypto';
      update();
    });
    calc.onsubmit = e => { e.preventDefault(); location.href = REGISTER; };

    card.value = 'Apple / iTunes';
    fillVersions();
    version.value = Math.max(0, choices().findIndex(r => r.name === 'Apple USA 100, 150 (Whiteboard)'));
    amount.value = 100;
    update();
  }

  /* biggest risers, one per card and country */
  const movers = $('#movers');
  if (movers) {
    const seen = new Set();
    [...rates].sort((a, b) => b.change - a.change)
      .filter(r => { const k = r.card + r.country; return !seen.has(k) && seen.add(k); })
      .slice(0, 4).forEach(r => {
        const li = el('li', `${r.card} ${r.country} `);
        li.append(el('b', `${naira(r.rate)} per ${r.symbol}1 `), el('i', `+${r.change}%`));
        movers.append(li);
      });
  }

  /* rates table */
  const body = $('#rates-body');
  if (body) {
    const q = $('#q'), country = $('#country'), type = $('#type'), sort = $('#sort'), more = $('#more');
    const PAGE = 25;
    let shown = PAGE;
    [...new Set(rates.map(r => r.country))].sort().forEach(c => country.add(new Option(c, c)));
    const order = {
      name: (a, b) => a.card.localeCompare(b.card) || a.name.localeCompare(b.name),
      rate: (a, b) => b.rate - a.rate,
      change: (a, b) => b.change - a.change,
    };
    const draw = () => {
      const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      const list = rates.filter(r =>
        (!country.value || r.country === country.value) &&
        (!type.value || r.type === type.value) &&
        words.every(w => `${r.card} ${r.name} ${r.country}`.toLowerCase().includes(w)))
        .sort(order[sort.value]);
      body.replaceChildren(...list.slice(0, shown).map(r => {
        const tr = el('tr'), first = el('td');
        first.append(el('strong', r.card), el('span', r.name, 'muted'));
        const change = r.change ? `${r.change > 0 ? '+' : '−'}${Math.abs(r.change)}%` : 'No change';
        tr.append(first, el('td', `${r.type}, ${r.country}`), el('td', range(r)));
        const rate = el('td', null, 'num');
        rate.append(el('strong', naira(r.rate)), ` per ${r.symbol}1`);
        tr.append(rate, el('td', change, 'num ' + (r.change > 0 ? 'up' : r.change < 0 ? 'down' : 'muted')));
        return tr;
      }));
      const n = Math.min(shown, list.length);
      $('#count').textContent = list.length
        ? `Showing ${n} of ${list.length} rates`
        : 'No cards match. Try fewer words or another country, or ask support for a quote.';
      more.hidden = n >= list.length;
    };
    [q, country, type, sort].forEach(c => c.addEventListener('input', () => { shown = PAGE; draw(); }));
    more.onclick = () => { shown += PAGE; draw(); };
    draw();
  }

  /* contact form: opens a ready-written email, nothing is stored */
  const form = $('form.contact');
  if (form) form.onsubmit = e => {
    e.preventDefault();
    const d = new FormData(form);
    const text = `${d.get('message')}\n\n${d.get('name')}\n${d.get('phone') || ''}`;
    location.href = `mailto:support@puexchange.com?subject=${encodeURIComponent(d.get('topic'))}&body=${encodeURIComponent(text)}`;
    $('#sent').hidden = false;
  };
}
