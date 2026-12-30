// Hanul add-on: shared tabs + Receipt Panel fixes. Load AFTER the page's own scripts.
(() => {
  const PAGES = [['index.html', 'Quotation Hub'], ['receipt.html', 'Receipt Panel']];  // add future tools here
  const here = location.pathname.split('/').pop() || 'index.html';
  document.head.insertAdjacentHTML('beforeend', `<style>
    .hn-tabs{width:100%;max-width:1040px;margin:0 auto;display:flex;gap:6px;background:#fff;border:1px solid #c7eafb;border-radius:14px;padding:6px}
    body>.hn-tabs{flex:none}
    .hn-tabs a{flex:1;text-align:center;padding:10px;border-radius:10px;font:600 14px Poppins,sans-serif;color:#1d75bd;text-decoration:none}
    .hn-tabs a[aria-current]{background:#27a9e1;color:#fff}
    body:not([style]) .hn-tabs+.workspace{margin-top:16px}
    @media print{.hn-tabs{display:none}}
  </style>`);
  document.body.insertAdjacentHTML('afterbegin', '<nav class="hn-tabs">' + PAGES.map(([u, t]) =>
    `<a href="./${u}"${u === here ? ' aria-current="page"' : ''}>${t}</a>`).join('') + '</nav>');

  const bank = document.getElementById('inBank');
  if (!bank) return;   // everything below is for the Receipt Panel only

  // [complete English name, names and abbreviations that mean it]
  const BANKS = [
    ['Kasikorn Bank', /kasikorn|\bk[- ]?bank\b/i], ['Bangkok Bank', /bangkok bank|\bbbl\b/i],
    ['Siam Commercial Bank', /siam commercial|\bscb\b/i], ['Krung Thai Bank', /krung ?thai|\bktb\b/i],
    ['Bank of Ayudhya', /ayudhya|krungsri|\bbay\b/i], ['TMBThanachart Bank', /thanachart|\bttb\b|\btmb\b/i],
    ['CIMB Thai Bank', /cimb/i], ['United Overseas Bank (Thai)', /united overseas|\buob\b/i],
    ['Land and Houses Bank', /land (and|&) houses|\blh bank\b/i], ['Islamic Bank of Thailand', /islamic bank|\bibank\b/i],
    ['Kiatnakin Phatra Bank', /kiatnakin|\bkkp\b/i], ['Thai Credit Retail Bank', /thai credit|\btcrb\b/i],
    ['Bank for Agriculture and Agricultural Cooperatives', /agricultur|\bbaac\b/i],
    ['Government Savings Bank', /government savings|\bgsb\b/i], ['Government Housing Bank', /government housing|\bghb\b/i],
    ['Export-Import Bank of Thailand', /export-import bank of thailand|\bexim\b/i],
    ['SME Development Bank', /\bsme\b/i], ['Kookmin Bank', /kookmin|^kb( bank)?$|^국민은행$/i],
    ['Industrial Bank of Korea', /industrial bank of korea|\bibk\b/i], ['NongHyup Bank', /nong ?hyup|^nh( bank)?$/i]
  ];

  cleanEnglishBankName = name => {
    if (!name) return '';
    const raw = name.trim();
    const hit = BANKS.find(([, re]) => re.test(raw));
    if (hit) return hit[0];
    const cleaned = raw.replace(/\[[^\]]*\]/g, '')
      .replace(/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F\u0E00-\u0E7F]/g, '')
      .split(/\s+\/\s*/)[0]                       // drop "/ ABBREVIATION" as a whole
      .replace(/\s*\((?:[A-Z]{2,6}|Citi)\)/g, '') // drop "(HSBC)" but keep "(Thai)"
      .trim();
    return cleaned || raw;
  };

  const fixBank = () => { bank.value = cleanEnglishBankName(bank.value); };
  bank.addEventListener('change', () => { fixBank(); saveToConfig(); });
  const generate = generateReceipt;
  generateReceipt = () => { fixBank(); generate(); };

  // Deposited By: LAVENIA O is always offered
  const dep = document.getElementById('inDepositor');
  const list = document.getElementById('depositorSuggestions');
  const addLavenia = () => { if (![...list.options].some(o => o.value === 'LAVENIA O')) list.append(new Option('', 'LAVENIA O')); };
  const defaults = checkDefaultDepositor;
  checkDefaultDepositor = () => {
    defaults();
    addLavenia();
    if (dep.value && ![...list.options].some(o => o.value === dep.value)) list.append(new Option('', dep.value));
  };
  addLavenia();
  // A pre-filled box hides the other choices, so empty it while picking
  let before = '';
  dep.addEventListener('focus', () => { if (dep.readOnly) return; before = dep.value; if (before && ![...list.options].some(o => o.value === before)) list.append(new Option('', before)); dep.value = ''; });
  dep.addEventListener('blur', () => { if (!dep.value) dep.value = before; before = ''; saveToConfig(); });

  // The page asks for html2canvas 1.41.0, which I believe does not exist; load 1.4.1 if missing
  if (typeof html2canvas === 'undefined') {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    document.head.append(s);
  }
})();
