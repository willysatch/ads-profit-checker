/* Halaman produk: peragaan tombol, nota yang bisa diisi, dan lingkaran spidol. Tanpa skrip ini semuanya tetap terbaca. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (i) { return document.getElementById(i); };

  /* Laptop: halaman tertutup, kursor mengklik tombol, panel terbuka. Setelah itu pengunjung bisa membuka dan menutupnya sendiri. */
  const demo = $('demo'), pil = $('pil');
  if (demo) {
    const set = function (v) { demo.classList.toggle('on', v); pil.setAttribute('aria-expanded', String(v)); };
    let touched = false;
    pil.addEventListener('click', function () { touched = true; demo.classList.remove('play'); set(!demo.classList.contains('on')); });
    if (!calm && 'IntersectionObserver' in window) {
      set(false);
      const io = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return; io.disconnect(); if (touched) return;
        demo.classList.add('play'); setTimeout(function () { if (!touched) set(true); }, 1750); setTimeout(function () { demo.classList.remove('play'); }, 2600);
      }, { threshold: 1 });
      io.observe(pil);
    }
  }

  /* Lingkaran spidol digambar saat terlihat. */
  if (!calm && 'IntersectionObserver' in window) {
    const ink = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { ink.unobserve(e.target); e.target.classList.add('go'); } }); }, { threshold: .7 });
    document.querySelectorAll('.ink').forEach(function (s) { s.classList.add('wait'); ink.observe(s); });
  }

  /* Nota: rumus yang sama dengan ekstensinya. */
  const nota = $('nota'); if (!nota) return;
  const c = JSON.parse(nota.dataset.c), fmt = function (v, d) { return v.toLocaleString(c.loc, { minimumFractionDigits: d, maximumFractionDigits: d }); };
  const money = function (v) { const r = c.dec ? Math.round(v * 100) / 100 : Math.round(v); return (r < 0 ? '\u2212' : '') + c.cur + fmt(Math.abs(r), c.dec); };
  const idn = c.loc === 'id-ID';
  function read(e, frac) {
    let s = e.value.replace(/[^\d.,]/g, '');
    if (idn) s = frac ? s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.') : s.replace(/[.,]/g, ''); else s = s.replace(/,/g, '');
    const v = parseFloat(s); return isFinite(v) ? Math.min(v, 1e12) : 0;
  }
  const f = nota.elements, cap = $('cap'), out = $('laba'), o = function (k) { return nota.querySelector('[data-o=' + k + ']'); }; let last = null;
  function run() {
    const jual = read(f.jual), fee = Math.min(read(f.fee, true), 100), modal = read(f.modal), pesan = f.pesan ? read(f.pesan) : 0, iklan = read(f.iklan);
    const a = jual * fee / 100, b = pesan * c.ord, d = iklan * (1 + c.tax / 100), laba = jual - a - modal - b - d, r = c.dec ? Math.round(laba * 100) / 100 : Math.round(laba);
    o('jual').textContent = money(jual); o('fee').textContent = money(-a); o('modal').textContent = money(-modal); if (o('pesan')) o('pesan').textContent = money(-b); o('iklan').textContent = money(-d);
    out.textContent = money(laba); const k = r < 0 ? 'neg' : r > 0 ? 'pos' : '';
    nota.classList.toggle('neg', k === 'neg'); nota.classList.toggle('pos', k === 'pos'); cap.hidden = !k; cap.textContent = k === 'neg' ? c.rugi : c.untung;
    if (last !== null && last !== k && k && !calm) { cap.classList.remove('hit'); void cap.offsetWidth; cap.classList.add('hit'); } last = k;
  }
  nota.addEventListener('submit', function (e) { e.preventDefault(); });
  nota.addEventListener('input', function (e) {
    const t = e.target; if (idn && t.name !== 'fee') { // titik ribuan ikut terpasang saat mengetik, kursor tetap di tempatnya
      const kanan = t.value.slice(t.selectionEnd).replace(/\D/g, '').length, n = t.value.replace(/\D/g, '').slice(0, 12); t.value = n ? fmt(+n, 0) : '';
      let i = t.value.length, k = 0; while (i > 0 && k < kanan) { i--; if (/\d/.test(t.value[i])) k++; } t.setSelectionRange(i, i);
    }
    run();
  });
  nota.addEventListener('focusin', function (e) { if (e.target.select) e.target.select(); });
  run();
})();
