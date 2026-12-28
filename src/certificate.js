import { score } from './audio.js';
import { S } from './state.js';
import { TOPICS, QUESTIONS } from './questions.js';
import { portrait } from './art.js';
import { showHud } from './ui.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function showCertificate() {
  score('certificate');
  showHud(false);
  document.querySelectorAll('.dest, .interact, .bossbar').forEach((e) => e.remove());
  const res = Object.entries(S.results);
  const total = res.length, right = res.filter(([, r]) => r.first).length;
  const byTopic = {};
  res.forEach(([, r]) => { byTopic[r.topic] = byTopic[r.topic] || { n: 0, ok: 0 }; byTopic[r.topic].n++; if (r.first) byTopic[r.topic].ok++; });
  const rows = Object.keys(TOPICS).filter((t) => byTopic[t]).map((t) => {
    const { n, ok } = byTopic[t], pct = ok / n;
    return `<tr><td>${TOPICS[t]}</td><td>${ok} / ${n}</td><td class="${pct >= 0.75 ? 'ok' : 'rev'}">${pct >= 0.75 ? '✔ Strong' : '⚠ Review this topic'}</td></tr>`;
  }).join('');
  const missed = res.filter(([, r]) => !r.first).map(([id]) => QUESTIONS.find((q) => q.id === id)).filter(Boolean);
  const ans = (q) => q.type === 'mc' ? q.choices[q.answer] : q.type === 'multi' ? q.answer.map((i) => q.choices[i]).join('; ') : q.type === 'order' ? q.choices.join(' → ')
    : q.type === 'match' ? q.pairs.map((p) => `${p[0]} = ${p[1]}`).join('; ') : q.type === 'bits' ? `${q.answer.toString(2).padStart(8, '0')} (${q.answer})` : q.answer[0];
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const wrap = document.createElement('div');
  wrap.className = 'cert-wrap';
  wrap.innerHTML = `
    <div class="cert-tools no-print"><button class="btn" data-print>🖨 Print certificate</button><button class="btn ghost" data-title>Back to title</button></div>
    <section class="cert page1">
      <div class="cert-border">
        <p class="cert-kicker">The Guild of Wardens of Eldmoor presents</p>
        <h1>The Warden's Commendation</h1>
        <p class="cert-for">for the Recovery of the Cyber Crown</p>
        <div class="cert-portrait"></div>
        <p class="cert-presented">Presented to</p>
        <p class="cert-name">${esc(S.student.name)}</p>
        <p class="cert-line">Period ${esc(S.student.period)} · Cybersecurity 1</p>
        <p class="cert-body">who, as <b>${esc(S.hero.name)}</b> the ${esc(S.hero.ancestryName)} ${esc(S.hero.className)}, defeated the Hollow King and answered
          <b>${right} of ${total}</b> trials correctly on the first attempt.</p>
        <div class="cert-foot">
          <div><span>${date}</span><hr>Date</div>
          <div class="seal">⚜</div>
          <div><span>&nbsp;</span><hr>Instructor</div>
        </div>
      </div>
    </section>
    <section class="cert page2">
      <h2>Study Report: ${esc(S.student.name)}</h2>
      <p>First-attempt results by midterm topic. Topics marked ⚠ deserve extra review before the midterm.</p>
      <table class="report"><thead><tr><th>Topic</th><th>Correct</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
      <h3>Trials to review (${missed.length})</h3>
      ${missed.length ? `<ol class="missed">${missed.map((q) => `<li><p>${esc(q.prompt)}</p><p><b>Answer:</b> ${esc(ans(q))}</p><p class="why">${esc(q.explain)}</p></li>`).join('')}</ol>` : '<p>No missed trials. Flawless!</p>'}
    </section>`;
  document.getElementById('ui').appendChild(wrap);
  wrap.querySelector('.cert-portrait').appendChild(portrait(S.hero, 120));
  wrap.querySelector('[data-print]').onclick = () => window.print();
  wrap.querySelector('[data-title]').onclick = () => location.reload();
}
