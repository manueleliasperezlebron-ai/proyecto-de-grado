// ===== Almacenamiento (localStorage) =====
const K = { users: "pigpis_users", session: "pigpis_session", jobs: "pigpis_vacantes" };
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const $ = id => document.getElementById(id);

const VACANTES_INICIALES = [
  { titulo: "Desarrollador Web Junior", empresa: "Grupo SID", ubicacion: "Santo Domingo", modalidad: "Híbrida", duracion: 4, requisitos: ["JavaScript", "HTML/CSS", "Git"] },
  { titulo: "Analista de QA", empresa: "Induveca", ubicacion: "La Vega", modalidad: "Presencial", duracion: 3, requisitos: ["Pruebas de software", "SQL"] },
  { titulo: "Soporte de Redes e Infraestructura", empresa: "Grupo Rica", ubicacion: "Santo Domingo Este", modalidad: "Presencial", duracion: 3, requisitos: ["Redes", "Linux"] },
  { titulo: "Analista de Datos", empresa: "Bepensa Dominicana", ubicacion: "San Cristóbal", modalidad: "Remota", duracion: 4, requisitos: ["Python", "Power BI", "SQL"] },
  { titulo: "Auxiliar de Ciberseguridad", empresa: "Grupo Industrial Cibao", ubicacion: "Santiago", modalidad: "Híbrida", duracion: 3, requisitos: ["Seguridad informática", "Redes"] }
];
if (!localStorage.getItem(K.jobs)) write(K.jobs, VACANTES_INICIALES);

// ===== Menú móvil =====
const menu = $("menu"), toggle = $("menuToggle");
const cerrarMenu = () => { menu.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.textContent = "☰"; };
toggle.addEventListener("click", () => {
  const abierto = menu.classList.toggle("open");
  toggle.setAttribute("aria-expanded", abierto);
  toggle.textContent = abierto ? "✕" : "☰";
});
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", cerrarMenu));
window.addEventListener("resize", () => { if (window.innerWidth > 860) cerrarMenu(); });

// ===== Diálogos =====
const dlg = { registro: $("dlgRegistro"), login: $("dlgLogin"), vacante: $("dlgVacante") };
const abrir = n => { cerrarMenu(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); dlg[n].showModal(); };
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
document.querySelectorAll("[data-to]").forEach(b => b.addEventListener("click", () => abrir(b.dataset.to)));
["btnLogin", "btnLogin2", "btnLogin3"].forEach(id => $(id).addEventListener("click", () => abrir("login")));
["btnRegistro", "btnHero"].forEach(id => $(id).addEventListener("click", () => abrir("registro")));
$("btnNuevaVacante").addEventListener("click", () => abrir("vacante"));

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// ===== Sesión =====
function render() {
  const s = read(K.session, null);
  $("authOut").classList.toggle("hidden", !!s);
  $("authIn").classList.toggle("hidden", !s);
  $("btnHero").classList.toggle("hidden", !!s);
  $("bloqueo").classList.toggle("hidden", !!s);
  $("vacantes").classList.toggle("hidden", !s);
  $("btnNuevaVacante").classList.toggle("hidden", !s);
  $("cvBloqueo").classList.toggle("hidden", !!s);
  $("cvPanel").classList.toggle("hidden", !s);
  if (s) { $("saludo").textContent = "Hola, " + s.nombre.split(" ")[0]; renderVacantes(); }
}

$("formRegistro").addEventListener("submit", e => {
  e.preventDefault();
  const users = read(K.users, []);
  const usuario = $("r-usuario").value.trim();
  const correo = $("r-correo").value.trim().toLowerCase();
  if (users.some(u => u.usuario.toLowerCase() === usuario.toLowerCase() || u.correo === correo)) {
    $("r-error").textContent = "Ese usuario o correo ya está registrado.";
    return;
  }
  users.push({ nombre: $("r-nombre").value.trim(), correo, usuario, password: $("r-pass").value, telefono: $("r-tel").value.trim() });
  write(K.users, users);
  e.target.reset(); $("r-error").textContent = "";
  abrir("login");
  toast("Cuenta creada. Ya puedes iniciar sesión.");
});

$("formLogin").addEventListener("submit", e => {
  e.preventDefault();
  const id = $("l-usuario").value.trim().toLowerCase();
  const u = read(K.users, []).find(x => (x.usuario.toLowerCase() === id || x.correo === id) && x.password === $("l-pass").value);
  if (!u) { $("l-error").textContent = "Usuario o contraseña incorrectos."; return; }
  write(K.session, { nombre: u.nombre, usuario: u.usuario });
  e.target.reset(); $("l-error").textContent = "";
  dlg.login.close(); render();
  location.hash = "#pasantias";
});

$("btnLogout").addEventListener("click", () => { localStorage.removeItem(K.session); render(); toast("Sesión cerrada."); });

// ===== Vacantes =====
function renderVacantes() {
  const cont = $("vacantes");
  cont.innerHTML = "";
  const jobs = read(K.jobs, []);
  if (!jobs.length) { cont.innerHTML = '<p class="empty">Aún no hay vacantes. Publica la primera.</p>'; return; }
  jobs.forEach(j => {
    const card = document.createElement("article");
    card.className = "card";
    const h = document.createElement("h3"); h.textContent = j.titulo;
    const emp = document.createElement("p"); emp.className = "empresa"; emp.textContent = j.empresa;
    const meta = document.createElement("p"); meta.className = "meta";
    meta.textContent = `${j.ubicacion} · ${j.modalidad} · ${j.duracion} ${j.duracion == 1 ? "mes" : "meses"}`;
    const tags = document.createElement("div"); tags.className = "tags";
    j.requisitos.forEach(r => { const t = document.createElement("span"); t.className = "tag"; t.textContent = r; tags.appendChild(t); });
    const btn = document.createElement("button"); btn.className = "btn btn-ghost"; btn.textContent = "Aplicar";
    btn.addEventListener("click", () => toast(`Aplicaste a ${j.titulo} en ${j.empresa}.`));
    card.append(h, emp, meta, tags, btn);
    cont.appendChild(card);
  });
}

$("formVacante").addEventListener("submit", e => {
  e.preventDefault();
  const jobs = read(K.jobs, []);
  jobs.unshift({
    titulo: $("v-titulo").value.trim(),
    empresa: $("v-empresa").value.trim(),
    ubicacion: $("v-ubicacion").value.trim(),
    modalidad: $("v-modalidad").value,
    duracion: Number($("v-duracion").value),
    requisitos: $("v-req").value.split(",").map(s => s.trim()).filter(Boolean)
  });
  write(K.jobs, jobs);
  e.target.reset(); dlg.vacante.close();
  renderVacantes(); toast("Vacante publicada.");
});

// ===== Evaluación de CV (análisis por reglas, en el navegador) =====
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const SECCIONES = [
  ["Perfil o resumen", ["perfil", "resumen", "objetivo", "sobre mi"], 10],
  ["Educación", ["educacion", "formacion", "estudios", "universidad"], 15],
  ["Experiencia o pasantías", ["experiencia", "pasantia", "practicas", "trabajo"], 15],
  ["Proyectos", ["proyecto", "portafolio", "github"], 15],
  ["Habilidades técnicas", ["habilidades", "competencias", "tecnologias", "skills", "conocimientos"], 10],
  ["Idiomas", ["idioma", "ingles", "english"], 5]
];
const TECNOLOGIAS = ["javascript", "typescript", "python", "java", "c#", "c++", "php", "sql", "mysql", "postgresql", "mongodb", "html", "css", "react", "angular", "vue", "node", "git", "github", "docker", "linux", "redes", "cisco", "aws", "azure", "api", "rest", "power bi", "excel", "scrum", "agile", "ciberseguridad", "pruebas", "qa", "django", "spring", ".net", "flutter", "android"];
const VERBOS = ["desarrolle", "implemente", "disene", "automatice", "optimice", "lidere", "configure", "administre", "cree", "analice", "mejore", "integre", "colabore", "despliegue"];

function evaluarCV(texto) {
  const t = norm(texto);
  const crit = [], mejoras = [], fuertes = [];
  let total = 0;
  SECCIONES.forEach(([nombre, claves, pts]) => {
    const ok = claves.some(c => t.includes(c));
    crit.push([nombre, ok ? pts : 0, pts]); total += ok ? pts : 0;
    (ok ? fuertes : mejoras).push(ok ? `Incluye la sección: ${nombre}.` : `Agrega una sección de ${nombre.toLowerCase()}.`);
  });
  const contacto = /[\w.+-]+@[\w-]+\.[\w.]+/.test(texto) && /\d[\d\s().-]{6,}/.test(texto);
  crit.push(["Datos de contacto", contacto ? 10 : 0, 10]); total += contacto ? 10 : 0;
  (contacto ? fuertes : mejoras).push(contacto ? "Incluye correo y teléfono." : "Incluye un correo y un teléfono de contacto.");
  const techs = TECNOLOGIAS.filter(k => new RegExp("(^|[^a-z])" + k.replace(/[.+#]/g, "\\$&") + "([^a-z]|$)").test(t));
  const ptsTec = Math.min(10, techs.length * 1.5);
  crit.push(["Tecnologías relevantes", Math.round(ptsTec), 10]); total += Math.round(ptsTec);
  (techs.length >= 7 ? fuertes : mejoras).push(techs.length >= 7 ? `Menciona ${techs.length} tecnologías relevantes.` : "Menciona más tecnologías o herramientas que dominas.");
  const verbos = VERBOS.filter(v => t.includes(v)).length;
  const cuant = /\d+\s?(%|usuarios|clientes|meses|proyectos|equipos)/.test(t);
  const ptsImp = Math.min(5, verbos) + (cuant ? 5 : 0);
  crit.push(["Impacto y logros", ptsImp, 10]); total += ptsImp;
  if (verbos < 3) mejoras.push("Describe tu trabajo con verbos de acción (desarrollé, implementé, optimicé).");
  if (!cuant) mejoras.push("Agrega resultados medibles, por ejemplo: «reduje el tiempo de carga en 30%».");
  const palabras = texto.trim().split(/\s+/).length;
  const largoOk = palabras >= 150 && palabras <= 900;
  crit.push(["Extensión adecuada", largoOk ? 5 : 0, 5]); total += largoOk ? 5 : 0;
  if (!largoOk) mejoras.push(palabras < 150 ? "El CV es muy corto: amplía proyectos y experiencia." : "El CV es muy largo: resúmelo a una o dos páginas.");
  return { total: Math.min(100, Math.round(total)), crit, mejoras, fuertes, techs };
}

function li(arr) { const u = document.createElement("ul"); arr.forEach(x => { const l = document.createElement("li"); l.textContent = x; u.appendChild(l); }); return u; }
function el(tag, txt, cls) { const e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; }

function mostrarCV(r) {
  const out = $("cvResultado"); out.innerHTML = "";
  const nivel = r.total >= 80 ? "Muy buen CV" : r.total >= 60 ? "CV sólido, con aspectos por mejorar" : r.total >= 40 ? "CV básico, necesita desarrollo" : "CV incompleto";
  const sc = el("div", "", "score"); sc.append(el("strong", r.total), el("span", "/ 100")); out.append(sc, el("p", nivel));
  const bar = el("div", "", "bar"); const fill = document.createElement("i"); fill.style.width = r.total + "%"; bar.appendChild(fill); out.appendChild(bar);
  r.crit.forEach(([n, p, max]) => {
    const c = el("div", "", "crit"); const row = el("div", "", "row"); row.append(el("span", n), el("span", `${p}/${max}`));
    const b = el("div", "", "bar"); const f = document.createElement("i"); f.style.width = (p / max * 100) + "%"; b.appendChild(f);
    c.append(row, b); out.appendChild(c);
  });
  if (r.mejoras.length) { out.append(el("h4", "Qué mejorar"), li(r.mejoras)); }
  if (r.fuertes.length) { out.append(el("h4", "Puntos fuertes"), li(r.fuertes)); }
  const jobs = read(K.jobs, []).map(j => ({ j, n: j.requisitos.filter(q => r.techs.some(t => norm(q).includes(t) || t.includes(norm(q)))).length }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  out.appendChild(el("h4", "Vacantes que coinciden con tu CV"));
  out.appendChild(jobs.length ? li(jobs.map(x => `${x.j.titulo} en ${x.j.empresa} (${x.n} requisito${x.n > 1 ? "s" : ""} en común)`)) : el("p", "Aún no hay coincidencias con las vacantes publicadas.", "empty"));
  out.appendChild(el("p", "Esta evaluación es una guía automática basada en reglas y no sustituye la revisión de un tutor o de recursos humanos.", "empty"));
  out.classList.remove("hidden");
}

$("cvArchivo").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader(); rd.onload = () => { $("cvTexto").value = rd.result; }; rd.readAsText(f);
});
$("formCV").addEventListener("submit", e => { e.preventDefault(); mostrarCV(evaluarCV($("cvTexto").value)); $("cvResultado").scrollIntoView({ behavior: "smooth", block: "nearest" }); });

// ===== Mensajes =====
$("formMensaje").addEventListener("submit", e => {
  e.preventDefault();
  $("respuestaIA").textContent = generarRespuestaIA($("mensaje").value);
  e.target.reset();
});

// ===== Footer =====
$("year").textContent = new Date().getFullYear();

// ===== Chatbot =====
const box = $("chatbot-box"), msgs = $("chatbot-messages"), input = $("chatbot-input");
$("chatbot-button").addEventListener("click", () => {
  box.classList.remove("hidden"); $("chatbot-button").classList.add("hidden");
  msgs.innerHTML = '<div class="message bot">¡Hola! Soy PIGPIS-IA. ¿En qué puedo ayudarte hoy?</div>';
});
$("close-chatbot").addEventListener("click", () => { box.classList.add("hidden"); $("chatbot-button").classList.remove("hidden"); });
$("send-message").addEventListener("click", enviarChat);
input.addEventListener("keypress", e => { if (e.key === "Enter") enviarChat(); });

function addMsg(text, who) {
  const d = document.createElement("div");
  d.className = "message " + who; d.textContent = text;
  msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
}
function enviarChat() {
  const t = input.value.trim();
  if (!t) return;
  addMsg(t, "user"); input.value = "";
  setTimeout(() => addMsg(generarRespuestaIA(t), "bot"), 600);
}

function generarRespuestaIA(msg) {
  const m = msg.toLowerCase();
  if (m.includes("hola")) return "¡Hola! ¿Buscas información sobre pasantías o sobre cómo registrarte?";
  if (m.includes("pasant") || m.includes("vacante")) return "Inicia sesión y verás las vacantes de Ingeniería en Sistemas en la sección Pasantías. También puedes publicar nuevas.";
  if (m.includes("registro") || m.includes("cuenta")) return "Pulsa ‘Registrarme’, completa tus datos y luego inicia sesión.";
  if (m.includes("sesión") || m.includes("sesion") || m.includes("login")) return "Usa ‘Iniciar sesión’ con tu usuario o correo y tu contraseña.";
  if (m.includes("publicar") || m.includes("empresa")) return "Con tu sesión iniciada, usa el botón ‘Publicar vacante’ en la sección Pasantías.";
  if (m.includes("cv") || m.includes("curr")) return "En la sección Evaluar CV puedes pegar tu currículum y recibir una puntuación con recomendaciones.";
  if (m.includes("gracias")) return "¡Con gusto! Aquí estoy si necesitas algo más.";
  return "No tengo una respuesta exacta para eso. ¿Puedes darme más detalles?";
}

render();
