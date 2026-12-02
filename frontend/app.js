/* Utilitários e layout compartilhado */
const Store = {
  get(k, def) { try { const v = localStorage.getItem("ead_" + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem("ead_" + k, JSON.stringify(v)); } catch (e) {} }
};

const PAGES = [
  ["painel.html", "", "Painel"],
  ["aulas.html", "", "Videoaulas"],
  ["materiais.html", "", "Materiais"],
  ["forum.html", "", "Fórum de dúvidas"],
  ["notas.html", "", "Notas e frequência"],
  ["estudo.html", "", "Ferramentas de estudo"]
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtData = d => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");
const disc = id => DATA.disciplinas.find(d => d.id === id);

/* Média: considera apenas as notas já lançadas */
function media(d) {
  const n = d.notas.filter(x => x !== null);
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null;
}
function freq(d) { return 100 - (d.faltas / d.aulas) * 100; }
function situacao(d) {
  const m = media(d), f = freq(d);
  if (m === null) return ["Sem notas", ""];
  if (f < DATA.frequenciaMinima) return ["Reprovado por falta", "bad"];
  const lancadas = d.notas.filter(x => x !== null).length;
  if (lancadas < 4) return m >= DATA.mediaMinima ? ["Em andamento (acima da média)", "ok"] : ["Em andamento (atenção)", "warn"];
  return m >= DATA.mediaMinima ? ["Aprovado", "ok"] : ["Recuperação", "bad"];
}
const f1 = n => n === null ? "–" : n.toFixed(1).replace(".", ",");

/* Proteção de login (apenas simulada no front) */
function exigirLogin() {
  if (!Store.get("logado", false)) location.replace("index.html");
}

/* Monta barra lateral e topo */
function montarLayout() {
  exigirLogin();
  const atual = location.pathname.split("/").pop() || "painel.html";
  $("#sidebar").innerHTML = `
    <div class="brand"><span>EaD</span> Plataforma</div>
    <nav>${PAGES.map(p => `<a href="${p[0]}" class="${p[0] === atual ? "active" : ""}">${p[1]} ${p[2]}</a>`).join("")}</nav>
    <div class="bottom">
      <a href="#" id="tema" style="display:block;padding:10px 12px;color:var(--side-t)">Alternar tema</a>
      <a href="#" id="sair" style="display:block;padding:10px 12px;color:var(--side-t)">Sair</a>
    </div>`;
  const titulo = (PAGES.find(p => p[0] === atual) || [0, 0, "Painel"])[2];
  $("#topbar").innerHTML = `
    <button class="btn sec sm" id="menuBtn" aria-label="Abrir menu">☰</button>
    <div class="title">${titulo}</div>
    <div class="user"><div style="text-align:right;line-height:1.2"><b>${esc(DATA.aluno.nome)}</b><br><span class="muted">RA ${DATA.aluno.ra}</span></div>
    <div class="avatar">${DATA.aluno.nome[0]}</div></div>`;
  $("#menuBtn").onclick = () => $("#sidebar").classList.toggle("open");
  $("#sair").onclick = e => { e.preventDefault(); Store.set("logado", false); location.href = "index.html"; };
  $("#tema").onclick = e => { e.preventDefault(); document.body.classList.toggle("dark"); Store.set("dark", document.body.classList.contains("dark")); };
  if (Store.get("dark", false)) document.body.classList.add("dark");
}
document.addEventListener("DOMContentLoaded", () => { if ($("#sidebar")) montarLayout(); else if (Store.get("dark", false)) document.body.classList.add("dark"); });
