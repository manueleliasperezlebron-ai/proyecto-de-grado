// ===== Almacenamiento (localStorage) =====
const K = { users: "plataforma_users", session: "plataforma_session", jobs: "plataforma_vacantes", apps: "plataforma_aplicaciones" };
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const $ = id => document.getElementById(id);
const on = (id, ev, fn) => { const e = $(id); if (e) e.addEventListener(ev, fn); };
const mostrar = (id, v) => { const e = $(id); if (e) e.classList.toggle("hidden", !v); };
const PAGINA = document.body.dataset.page;
const SIN_MOVIMIENTO = matchMedia("(prefers-reduced-motion: reduce)").matches;

const VACANTES_INICIALES = [
  { titulo: "Desarrollador Web Junior", empresa: "Grupo SID", ubicacion: "Santo Domingo", modalidad: "Híbrida", duracion: 4, requisitos: ["JavaScript", "HTML/CSS", "Git"] },
  { titulo: "Analista de QA", empresa: "Induveca", ubicacion: "La Vega", modalidad: "Presencial", duracion: 3, requisitos: ["Pruebas de software", "SQL"] },
  { titulo: "Soporte de Redes e Infraestructura", empresa: "Grupo Rica", ubicacion: "Santo Domingo Este", modalidad: "Presencial", duracion: 3, requisitos: ["Redes", "Linux"] },
  { titulo: "Analista de Datos", empresa: "Bepensa Dominicana", ubicacion: "San Cristóbal", modalidad: "Remota", duracion: 4, requisitos: ["Python", "Power BI", "SQL"] },
  { titulo: "Auxiliar de Ciberseguridad", empresa: "Grupo Industrial Cibao", ubicacion: "Santiago", modalidad: "Híbrida", duracion: 3, requisitos: ["Seguridad informática", "Redes"] }
];
if (!localStorage.getItem(K.jobs)) write(K.jobs, VACANTES_INICIALES);

// ===== Elementos compartidos por todas las páginas =====
const ENLACES = [
  ["index.html", "inicio", "Inicio"],
  ["mision.html", "mision", "Misión y Visión"],
  ["pasantias.html", "pasantias", "Pasantías"],
  ["evaluacion.html", "evaluacion", "Evaluar CV"],
  ["mensajes.html", "mensajes", "Mensajes"]
];

document.body.insertAdjacentHTML("afterbegin", `
<header class="navbar">
  <a class="logo" href="index.html"><span class="logo-dot"></span><span class="logo-text"><strong>Plataforma Integral</strong><small>Gestión de Pasantías</small></span></a>
  <button class="menu-toggle" id="menuToggle" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu">☰</button>
  <div class="menu" id="menu">
    <nav class="nav">
      ${ENLACES.map(([href, p, txt]) => `<a href="${href}"${p === PAGINA ? ' class="active" aria-current="page"' : ""}>${txt}</a>`).join("")}
    </nav>
    <div class="auth">
      <div id="authOut">
        <button class="btn btn-ghost" id="btnLogin">Iniciar sesión</button>
        <button class="btn btn-primary" id="btnRegistro">Registrarme</button>
      </div>
      <div id="authIn" class="hidden">
        <span id="saludo"></span>
        <button class="btn btn-ghost" id="btnLogout">Cerrar sesión</button>
      </div>
    </div>
  </div>
</header>`);

document.body.insertAdjacentHTML("beforeend", `
<dialog id="dlgRegistro">
  <div class="dialog-body">
    <h2>Crear cuenta</h2>
    <p class="sub">Completa tus datos para acceder a la plataforma.</p>
    <form id="formRegistro">
      <div class="form-group"><label for="r-nombre">Nombre completo</label><input id="r-nombre" required></div>
      <div class="form-group"><label for="r-correo">Correo electrónico</label><input id="r-correo" type="email" required></div>
      <div class="form-group"><label for="r-usuario">Usuario</label><input id="r-usuario" required></div>
      <div class="form-group"><label for="r-pass">Contraseña</label><input id="r-pass" type="password" minlength="6" required></div>
      <div class="form-group"><label for="r-tel">Teléfono</label><input id="r-tel" type="tel" placeholder="+1 809 000 0000" required></div>
      <p class="error" id="r-error"></p>
      <div class="actions"><button type="button" class="btn btn-ghost" data-close>Cancelar</button><button class="btn btn-primary">Crear cuenta</button></div>
    </form>
    <p class="switch">¿Ya tienes cuenta? <button type="button" data-to="login">Inicia sesión</button></p>
  </div>
</dialog>

<dialog id="dlgLogin">
  <div class="dialog-body">
    <h2>Iniciar sesión</h2>
    <p class="sub">Entra con tu usuario o correo.</p>
    <form id="formLogin">
      <div class="form-group"><label for="l-usuario">Usuario o correo</label><input id="l-usuario" required></div>
      <div class="form-group"><label for="l-pass">Contraseña</label><input id="l-pass" type="password" required></div>
      <p class="error" id="l-error"></p>
      <div class="actions"><button type="button" class="btn btn-ghost" data-close>Cancelar</button><button class="btn btn-primary">Entrar</button></div>
    </form>
    <p class="switch">¿Aún no tienes cuenta? <button type="button" data-to="registro">Regístrate</button></p>
  </div>
</dialog>

<dialog id="dlgVacante">
  <div class="dialog-body">
    <h2>Publicar vacante</h2>
    <p class="sub">Describe la pasantía de Ingeniería en Sistemas.</p>
    <form id="formVacante">
      <div class="form-group"><label for="v-titulo">Puesto</label><input id="v-titulo" placeholder="Ej: Desarrollador Backend Junior" required></div>
      <div class="form-group"><label for="v-empresa">Empresa</label><input id="v-empresa" required></div>
      <div class="form-group"><label for="v-ubicacion">Ubicación</label><input id="v-ubicacion" placeholder="Ej: Santo Domingo Este" required></div>
      <div class="form-group"><label for="v-modalidad">Modalidad</label>
        <select id="v-modalidad"><option>Presencial</option><option>Híbrida</option><option>Remota</option></select></div>
      <div class="form-group"><label for="v-duracion">Duración (meses)</label><input id="v-duracion" type="number" min="1" max="12" value="3" required></div>
      <div class="form-group"><label for="v-req">Requisitos (separados por coma)</label><input id="v-req" placeholder="Java, SQL, Git" required></div>
      <div class="actions"><button type="button" class="btn btn-ghost" data-close>Cancelar</button><button class="btn btn-primary">Publicar</button></div>
    </form>
  </div>
</dialog>

<div class="chatbot-container">
  <div id="chatbot-box" class="chatbot-box hidden">
    <div class="chatbot-header">Asistente virtual<button id="close-chatbot" class="close-chatbot" aria-label="Cerrar chat">×</button></div>
    <div id="chatbot-messages" class="chatbot-messages"></div>
    <div class="chatbot-input">
      <input id="chatbot-input" type="text" placeholder="Escribe tu mensaje">
      <button id="send-message" aria-label="Enviar">➤</button>
    </div>
  </div>
  <button id="chatbot-button" class="chatbot-button" aria-label="Abrir chat">💬</button>
</div>

<footer class="footer">
  <p><strong>Plataforma Integral para la Gestión de Pasantías de Ingenieras en Sistemas</strong></p>
  <p class="autores">Desarrollado por <strong class="autores">Manuel Elias Pérez Lebrón, Reynaldo Johan Mena Báez &amp; Anderson Basora Rincón</strong></p>
  <p>©<span id="year"></span> Todos los derechos reservados.</p>
</footer>`);

$("year").textContent = new Date().getFullYear();

// ===== Transición entre páginas =====
document.querySelectorAll('a[href$=".html"]').forEach(a => a.addEventListener("click", e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || a.target === "_blank") return;
  const destino = a.getAttribute("href");
  if (destino === location.pathname.split("/").pop()) return;
  e.preventDefault();
  document.body.classList.add("leaving");
  setTimeout(() => { location.href = destino; }, SIN_MOVIMIENTO ? 0 : 220);
}));
window.addEventListener("pageshow", () => document.body.classList.remove("leaving"));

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
["btnLogin", "btnLogin2", "btnLogin3"].forEach(id => on(id, "click", () => abrir("login")));
["btnRegistro", "btnHero", "btnCta"].forEach(id => on(id, "click", () => abrir("registro")));
on("btnNuevaVacante", "click", () => abrir("vacante"));

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2700);
}

// ===== Animaciones =====
function contar(elem, hasta, ms = 1200) {
  if (SIN_MOVIMIENTO || hasta === 0) { elem.textContent = hasta; return; }
  const ini = performance.now();
  const paso = ahora => {
    const p = Math.min(1, (ahora - ini) / ms);
    elem.textContent = Math.round(hasta * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

// Aparición al hacer scroll
const io = "IntersectionObserver" in window && !SIN_MOVIMIENTO
  ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) {
    const t = en.target; t.classList.add("in"); io.unobserve(t);
    // Al terminar la aparición se libera el elemento para que sus efectos hover funcionen sin retraso
    setTimeout(() => t.classList.remove("reveal", "in"), 900 + (Number(t.style.getPropertyValue("--i")) || 0) * 120);
  } }), { threshold: .15 })
  : null;
document.querySelectorAll(".reveal").forEach(e => io ? io.observe(e) : e.classList.add("in"));

// Contadores del inicio
const sv = $("statVacantes"); if (sv) sv.dataset.count = read(K.jobs, []).length;
document.querySelectorAll("[data-count]").forEach(e => contar(e, Number(e.dataset.count)));

// Palabra rotatoria del título
const rot = $("rotador");
if (rot && !SIN_MOVIMIENTO) {
  const palabras = ["programación", "redes", "datos", "ciberseguridad", "calidad de software"];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % palabras.length;
    rot.classList.remove("swap"); void rot.offsetWidth;
    rot.textContent = palabras[i]; rot.classList.add("swap");
  }, 2400);
}

// ===== Sesión =====
function render() {
  const s = read(K.session, null);
  mostrar("authOut", !s); mostrar("authIn", !!s); mostrar("btnHero", !s); mostrar("btnCta", !s);
  mostrar("bloqueo", !s); mostrar("vacantes", !!s); mostrar("btnNuevaVacante", !!s);
  mostrar("cvBloqueo", !s); mostrar("cvPanel", !!s);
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
  if (!u) { $("l-error").textContent = ""; void $("l-error").offsetWidth; $("l-error").textContent = "Usuario o contraseña incorrectos."; return; }
  write(K.session, { nombre: u.nombre, usuario: u.usuario });
  e.target.reset(); $("l-error").textContent = "";
  dlg.login.close();
  // En las páginas con contenido protegido nos quedamos; en las demás vamos a Pasantías
  if (PAGINA === "pasantias" || PAGINA === "evaluacion") { render(); toast("¡Bienvenido a la plataforma!"); }
  else location.href = "pasantias.html";
});

$("btnLogout").addEventListener("click", () => { localStorage.removeItem(K.session); render(); toast("Sesión cerrada."); });

// ===== Aplicaciones a vacantes =====
const claveVacante = j => `${j.titulo}|${j.empresa}`.toLowerCase();
const usuarioActual = () => (read(K.session, null) || {}).usuario;
const yaAplico = j => read(K.apps, []).some(a => a.usuario === usuarioActual() && a.clave === claveVacante(j));
function aplicar(j) {
  const usuario = usuarioActual();
  if (!usuario) { toast("Inicia sesión para aplicar."); return false; }
  if (yaAplico(j)) return false;
  const apps = read(K.apps, []);
  apps.push({ usuario, clave: claveVacante(j), titulo: j.titulo, empresa: j.empresa, fecha: new Date().toISOString() });
  write(K.apps, apps);
  return true;
}
function retirarAplicacion(j) {
  write(K.apps, read(K.apps, []).filter(a => !(a.usuario === usuarioActual() && a.clave === claveVacante(j))));
}

// ===== Vacantes =====
function renderVacantes() {
  const cont = $("vacantes");
  if (!cont) return;
  cont.innerHTML = "";
  const jobs = read(K.jobs, []);
  if (!jobs.length) { cont.innerHTML = '<p class="empty">Aún no hay vacantes. Publica la primera.</p>'; return; }
  jobs.forEach((j, idx) => {
    const card = document.createElement("article");
    card.className = "card"; card.style.setProperty("--i", Math.min(idx, 8));
    const h = document.createElement("h3"); h.textContent = j.titulo;
    const emp = document.createElement("p"); emp.className = "empresa"; emp.textContent = j.empresa;
    const meta = document.createElement("p"); meta.className = "meta";
    meta.textContent = `${j.ubicacion} · ${j.modalidad} · ${j.duracion} ${j.duracion == 1 ? "mes" : "meses"}`;
    const tags = document.createElement("div"); tags.className = "tags";
    j.requisitos.forEach(r => { const t = document.createElement("span"); t.className = "tag"; t.textContent = r; tags.appendChild(t); });
    const btn = document.createElement("button"); btn.type = "button";
    const pintarBoton = () => {
      const ya = yaAplico(j);
      btn.className = "btn " + (ya ? "btn-applied" : "btn-ghost");
      btn.textContent = ya ? "✓ Aplicado (clic para retirar)" : "Aplicar";
      btn.setAttribute("aria-pressed", ya);
    };
    btn.addEventListener("click", () => {
      if (yaAplico(j)) { retirarAplicacion(j); toast(`Retiraste tu aplicación a ${j.titulo}.`); }
      else if (aplicar(j)) toast(`Aplicaste a ${j.titulo} en ${j.empresa}.`);
      pintarBoton();
    });
    pintarBoton();
    card.append(h, emp, meta, tags, btn);
    cont.appendChild(card);
  });
}

on("formVacante", "submit", e => {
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
  if (PAGINA === "pasantias") renderVacantes();
  toast("Vacante publicada.");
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
  out.classList.remove("hidden");
  out.style.animation = "none"; void out.offsetWidth; out.style.animation = "";
  const barras = [];
  const nivel = r.total >= 80 ? "Muy buen CV" : r.total >= 60 ? "CV sólido, con aspectos por mejorar" : r.total >= 40 ? "CV básico, necesita desarrollo" : "CV incompleto";
  const num = el("strong", "0");
  const sc = el("div", "", "score"); sc.append(num, el("span", "/ 100")); out.append(sc, el("p", nivel));
  const bar = el("div", "", "bar"); const fill = document.createElement("i"); bar.appendChild(fill); out.appendChild(bar);
  barras.push([fill, r.total]);
  r.crit.forEach(([n, p, max]) => {
    const c = el("div", "", "crit"); const row = el("div", "", "row"); row.append(el("span", n), el("span", `${p}/${max}`));
    const b = el("div", "", "bar"); const f = document.createElement("i"); b.appendChild(f); barras.push([f, p / max * 100]);
    c.append(row, b); out.appendChild(c);
  });
  if (r.mejoras.length) { out.append(el("h4", "Qué mejorar"), li(r.mejoras)); }
  if (r.fuertes.length) { out.append(el("h4", "Puntos fuertes"), li(r.fuertes)); }
  const jobs = read(K.jobs, []).map(j => ({ j, n: j.requisitos.filter(q => r.techs.some(t => norm(q).includes(t) || t.includes(norm(q)))).length }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  out.appendChild(el("h4", "Vacantes que coinciden con tu CV"));
  out.appendChild(jobs.length ? li(jobs.map(x => `${x.j.titulo} en ${x.j.empresa} (${x.n} requisito${x.n > 1 ? "s" : ""} en común)`)) : el("p", "Aún no hay coincidencias con las vacantes publicadas.", "empty"));
  out.appendChild(el("p", "Esta evaluación es una guía automática basada en reglas y no sustituye la revisión de un tutor o de recursos humanos.", "empty"));
  // Las barras y el número se animan después de pintar
  setTimeout(() => { barras.forEach(([f, w]) => { f.style.width = w + "%"; }); contar(num, r.total, 1100); }, 80);
  if (r.total >= 80) toast("🎉 ¡Excelente puntuación!");
}

// ----- Lectura de archivos: PDF, Word (.docx) y texto -----
const LIBS = {
  pdf: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
  pdfWorker: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
  mammoth: "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js"
};
const cargados = {};
function cargarScript(url) {
  if (!cargados[url]) cargados[url] = new Promise((ok, fallo) => {
    const s = document.createElement("script");
    s.src = url; s.onload = ok;
    s.onerror = () => { delete cargados[url]; fallo(new Error("No se pudo cargar la librería. Revisa tu conexión a internet.")); };
    document.head.appendChild(s);
  });
  return cargados[url];
}
async function textoDePDF(buffer) {
  await cargarScript(LIBS.pdf);
  pdfjsLib.GlobalWorkerOptions.workerSrc = LIBS.pdfWorker;
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  let out = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const pag = await (await pdf.getPage(i)).getTextContent();
    pag.items.forEach(it => { out += it.str + (it.hasEOL ? "\n" : " "); });
    out += "\n";
  }
  return out;
}
async function textoDeWord(buffer) {
  await cargarScript(LIBS.mammoth);
  return (await mammoth.extractRawText({ arrayBuffer: buffer })).value;
}
async function leerArchivo(f) {
  const nombre = f.name.toLowerCase();
  if (nombre.endsWith(".pdf")) return textoDePDF(await f.arrayBuffer());
  if (nombre.endsWith(".docx")) return textoDeWord(await f.arrayBuffer());
  if (nombre.endsWith(".doc")) throw new Error("El formato .doc antiguo no es compatible. Guárdalo como .docx o PDF desde Word.");
  if (/\.(txt|md)$/.test(nombre)) return f.text();
  throw new Error("Formato no compatible. Usa un archivo PDF o Word (.docx).");
}
on("cvArchivo", "change", async e => {
  const input = e.target, f = input.files[0]; if (!f) return;
  const area = $("cvTexto"), estado = $("cvEstado");
  if (estado) estado.textContent = "Leyendo " + f.name + "…";
  try {
    const texto = (await leerArchivo(f)).replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    if (texto.length < 30) throw new Error("No se encontró texto en el archivo. Si es un PDF escaneado (imagen), no se puede leer; usa uno con texto seleccionable.");
    area.value = texto;
    if (estado) estado.textContent = "✅ " + f.name + " cargado. Puedes revisar el texto antes de evaluar.";
  } catch (err) {
    input.value = "";
    if (estado) estado.textContent = "";
    toast(err.message);
  }
});
on("formCV", "submit", e => { e.preventDefault(); mostrarCV(evaluarCV($("cvTexto").value)); $("cvResultado").scrollIntoView({ behavior: "smooth", block: "nearest" }); });

// ===== Mensajes =====
on("formMensaje", "submit", e => {
  e.preventDefault();
  const pregunta = $("mensaje").value;
  const cont = $("respuestaIA");
  cont.innerHTML = '<div class="resp dots" aria-label="Escribiendo"><span></span><span></span><span></span></div>';
  e.target.reset();
  setTimeout(() => {
    cont.innerHTML = "";
    const r = el("div", generarRespuestaIA(pregunta), "resp");
    cont.appendChild(r);
  }, SIN_MOVIMIENTO ? 0 : 900);
});

// ===== Chatbot =====
const box = $("chatbot-box"), msgs = $("chatbot-messages"), input = $("chatbot-input");
$("chatbot-button").addEventListener("click", () => {
  box.classList.remove("hidden"); $("chatbot-button").classList.add("hidden");
  msgs.innerHTML = '<div class="message bot">¡Hola! Soy el asistente virtual de la plataforma. ¿En qué puedo ayudarte hoy?</div>';
  input.focus();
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
  if (m.includes("pasant") || m.includes("vacante")) return "Inicia sesión y verás las vacantes de Ingeniería en Sistemas en la página Pasantías. También puedes publicar nuevas.";
  if (m.includes("registro") || m.includes("cuenta")) return "Pulsa ‘Registrarme’, completa tus datos y luego inicia sesión.";
  if (m.includes("sesión") || m.includes("sesion") || m.includes("login")) return "Usa ‘Iniciar sesión’ con tu usuario o correo y tu contraseña.";
  if (m.includes("publicar") || m.includes("empresa")) return "Con tu sesión iniciada, usa el botón ‘Publicar vacante’ en la página Pasantías.";
  if (m.includes("cv") || m.includes("curr")) return "En la página Evaluar CV puedes subir tu currículum en PDF o Word, o pegar el texto, y recibir una puntuación con recomendaciones.";
  if (m.includes("gracias")) return "¡Con gusto! Aquí estoy si necesitas algo más.";
  return "No tengo una respuesta exacta para eso. ¿Puedes darme más detalles?";
}

render();
