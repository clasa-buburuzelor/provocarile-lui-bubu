/* Citește cu Bubu — math exercises for grades 0–4 (Romanian primary school).
   Every generator returns one ticket line: "exercise | answer".
   A lone "?" is drawn on the ticket as an empty box to fill in;
   "[buburuze 7]" is drawn as 7 ladybugs. */

const MathGen = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  /* big numbers get a (non-breaking) space every 3 digits: 12 345 */
  const f = (n) => (Math.abs(n) >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
  const line = (q, a) => `${q} | ${a}`;
  const cmp = (a, b) => (a < b ? '<' : a > b ? '>' : '=');

  function addSub(max, { carry = null, min = 0 } = {}) {
    for (let k = 0; k < 200; k++) {
      if (Math.random() < 0.5) {
        const a = R(min, max), b = R(min, max - a);
        if (b < 0) continue;
        if (carry === false && (a % 10) + (b % 10) >= 10) continue;
        if (carry === true && (a % 10) + (b % 10) < 10) continue;
        return line(`${f(a)} + ${f(b)} = ?`, f(a + b));
      } else {
        const a = R(min, max), b = R(0, a);
        if (carry === false && (a % 10) < (b % 10)) continue;
        if (carry === true && (a % 10) >= (b % 10)) continue;
        return line(`${f(a)} − ${f(b)} = ?`, f(a - b));
      }
    }
    return line('2 + 3 = ?', 5);
  }

  function missing(max) {
    const a = R(0, max), b = R(0, max - a), s = a + b;
    return pick([
      () => line(`${a} + ? = ${s}`, b),
      () => line(`? + ${b} = ${s}`, a),
      () => line(`${s} − ? = ${a}`, b),
      () => line(`? − ${b} = ${a}`, s),
    ])();
  }

  const mul = () => { const a = R(2, 10), b = R(2, 10); return line(`${a} × ${b} = ?`, a * b); };
  const div = () => { const b = R(2, 10), c = R(1, 10); return line(`${b * c} : ${b} = ?`, c); };

  /* grade → list of [key, label, generator] */
  const TYPES = {
    0: [
      ['count', 'Numărăm buburuzele (1–10)', () => { const n = R(1, 10); return line(`Câte buburuze sunt? [buburuze ${n}]`, n); }],
      ['add10', 'Adunări până la 10', () => { const a = R(1, 9), b = R(1, 10 - a); return line(`${a} + ${b} = ?`, a + b); }],
      ['sub10', 'Scăderi până la 10', () => { const a = R(2, 10), b = R(1, a); return line(`${a} − ${b} = ?`, a - b); }],
      ['next', 'Vecinii numerelor', () => {
        const n = R(1, 9);
        return Math.random() < 0.5 ? line(`Ce număr vine după ${n}?`, n + 1) : line(`Ce număr vine înainte de ${n}?`, n - 1);
      }],
      ['cmp10', 'Comparăm numere (<, >, =)', () => { const a = R(0, 10), b = Math.random() < 0.15 ? a : R(0, 10); return line(`${a} ? ${b}`, cmp(a, b)); }],
    ],
    1: [
      ['as20', 'Adunări și scăderi până la 20', () => addSub(20)],
      ['as100nc', 'Până la 100, fără trecere peste ordin', () => addSub(100, { carry: false, min: 10 })],
      ['miss20', 'Numărul care lipsește (până la 20)', () => missing(20)],
      ['cmp100', 'Comparăm numere până la 100', () => { const a = R(10, 99), b = Math.random() < 0.1 ? a : R(10, 99); return line(`${a} ? ${b}`, cmp(a, b)); }],
      ['tens', 'Zeci și unități', () => { const n = R(11, 99); return line(`${n} = ? zeci și ? unități`, `${Math.floor(n / 10)} zeci și ${n % 10} unități`); }],
    ],
    2: [
      ['as100c', 'Până la 100, cu trecere peste ordin', () => addSub(100, { carry: true, min: 10 })],
      ['as1000', 'Adunări și scăderi până la 1000', () => addSub(1000, { min: 100 })],
      ['mul', 'Tabla înmulțirii', mul],
      ['div', 'Împărțiri (tabla împărțirii)', div],
      ['miss100', 'Numărul care lipsește (până la 100)', () => missing(100)],
    ],
    3: [
      ['as10000', 'Adunări și scăderi până la 10 000', () => addSub(10000, { min: 1000 })],
      ['muldiv', 'Înmulțiri și împărțiri (tabla)', () => (Math.random() < 0.5 ? mul() : div())],
      ['mul2x1', 'Înmulțirea unui număr de 2 cifre cu o cifră', () => { const a = R(11, 99), b = R(2, 9); return line(`${a} × ${b} = ?`, a * b); }],
      ['order', 'Ordinea efectuării operațiilor', () => {
        const a = R(2, 20), b = R(2, 9), c = R(2, 9);
        return pick([
          () => line(`${a} + ${b} × ${c} = ?`, a + b * c),
          () => line(`${b} × ${c} − ${Math.min(a, b * c)} = ?`, b * c - Math.min(a, b * c)),
          () => line(`${b * c} : ${b} + ${a} = ?`, c + a),
        ])();
      }],
      ['frac3', 'Jumătate, sfert, treime', () => {
        const [name, d] = pick([['jumătatea', 2], ['sfertul', 4], ['treimea', 3]]);
        const n = d * R(2, 10);
        return line(`Cât este ${name} lui ${n}?`, n / d);
      }],
    ],
    4: [
      ['as1m', 'Adunări și scăderi până la 1 000 000', () => addSub(999999, { min: 10000 })],
      ['mul2x2', 'Înmulțiri cu numere de 2 cifre', () => { const a = R(12, 99), b = R(11, 39); return line(`${a} × ${b} = ?`, f(a * b)); }],
      ['divrest', 'Împărțiri cu rest', () => {
        const b = R(3, 9), c = R(3, 12), r = R(1, b - 1);
        return line(`${b * c + r} : ${b} = ? rest ?`, `${c} rest ${r}`);
      }],
      ['paren', 'Exerciții cu paranteze', () => {
        const a = R(5, 40), b = R(5, 40), c = R(2, 9);
        return pick([
          () => line(`(${a} + ${b}) × ${c} = ?`, (a + b) * c),
          () => line(`${c} × (${Math.max(a, b)} − ${Math.min(a, b)}) = ?`, c * (Math.max(a, b) - Math.min(a, b))),
          () => line(`(${a * c} + ${b * c}) : ${c} = ?`, a + b),
        ])();
      }],
      ['frac', 'Fracții dintr-un număr', () => {
        const d = R(2, 10), num = R(1, d - 1), n = d * R(2, 12);
        return line(`Cât este ${num}/${d} din ${n}?`, (n / d) * num);
      }],
    ],
  };

  /* `count` different exercises, made from the chosen types of a grade */
  function generate(grade, keys, count) {
    const types = (TYPES[grade] || []).filter(([k]) => keys.includes(k));
    if (!types.length) return [];
    const out = new Set();
    for (let k = 0; out.size < count && k < count * 60; k++) {
      out.add(types[out.size % types.length][2]());
    }
    return [...out].sort(() => Math.random() - 0.5);
  }

  return { TYPES, generate };
})();
