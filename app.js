
const CLAVE = 'tareas';

function cargarTareas() {
  try {
    const texto = localStorage.getItem(CLAVE);   
    return texto ? JSON.parse(texto) : [];        
  } catch (e) { return []; }
}

function guardarTareas() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(tareas)); // array -> string JSONeTimeString('es', { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    ultimo.textContent = 'No se pudo guardar';
  }
}


let tareas = cargarTareas();
let filtro = 'todas';
const $ = id => document.getElementById(id);
const form = $('form'), input = $('nueva'), lista = $('lista'), vacio = $('vacio');
const ultimo = $('ultimo');


function agregar(texto) {
  tareas.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    texto, hecha: false, creada: new Date().toISOString()
  });
  actualizar();
}
function alternar(id) { const t = tareas.find(t => t.id === id); if (t) t.hecha = !t.hecha; actualizar(); }
function eliminar(id) { tareas = tareas.filter(t => t.id !== id); actualizar(); }
function editar(id, nuevo) { const t = tareas.find(t => t.id === id); if (t && nuevo.trim()) t.texto = nuevo.trim(); actualizar(); }
function actualizar() { guardarTareas(); Visible(); }


const dibujar = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fecha = iso => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short' });

function Visible() {
  const visibles = tareas.filter(t => filtro === 'todas' ? true : filtro === 'hechas' ? t.hecha : !t.hecha);

  lista.innerHTML = visibles.map(t => `
    <li class="${t.hecha ? 'done' : ''}" data-id="${dibujar(t.id)}">
      <input class="check" type="checkbox" ${t.hecha ? 'checked' : ''} aria-label="Marcar como hecha">
      <span class="text">${dibujar(t.texto)}</span>
      <span class="date">${dibujar(fecha(t.creada))}</span>
      <button class="del" type="button" aria-label="Eliminar tarea">✕</button>
    </li>`).join('');
  vacio.hidden = visibles.length > 0; 


  const total = tareas.length;
  const hechas = tareas.filter(t => t.hecha).length;
  const pend = total - hechas;
  const txtPend = pend === 1 ? '1 pendiente' : pend + ' pendientes';
  $('contador').textContent = txtPend;
  $('navCount').textContent = txtPend;
  $('hechasN').textContent = txtPend;
  $('totalN').textContent = hechas;

 const pct = total ? Math.round(hechas / total * 100) : 0;
  $('pctBar').style.width = pct + '%';
  $('pctTxt').textContent = total ? `${pct}% completado` : 'Aún no hay tareas';
  
  const siguiente = [...tareas].reverse().find(t => !t.hecha);
  $('next').textContent = siguiente ? siguiente.texto : 'Nada pendiente. ¡Buen trabajo!';
  $('hecho').hidden = !siguiente;
  $('hecho').dataset.id = siguiente ? siguiente.id : '';
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const texto = input.value.trim();
  if (texto) agregar(texto);
  input.value = '';
  input.focus();
});

$('focusNew').addEventListener('click', () => {
  $('top').scrollIntoView({ block: 'start' });
  input.focus({ preventScroll: true });
});

lista.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li) return;
  if (e.target.matches('.check')) alternar(li.dataset.id);
  if (e.target.closest('.del')) eliminar(li.dataset.id);
});

lista.addEventListener('dblclick', e => {
  const span = e.target.closest('.text');
  if (!span) return;
  const li = span.closest('li');
  const campo = document.createElement('input');
  campo.type = 'text'; campo.className = 'edit'; campo.value = span.textContent;
  campo.setAttribute('aria-label', 'Editar tarea');
  span.replaceWith(campo);
  campo.focus();
  let listo = false;
  const terminar = guardar => { if (listo) return; listo = true; guardar ? editar(li.dataset.id, campo.value) : dibujar(); };
  campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') terminar(true); if (ev.key === 'Escape') terminar(false); });
  campo.addEventListener('blur', () => terminar(true));
});

document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
  filtro = b.dataset.f;
  document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
  Visible();
}));

document.querySelectorAll('.pill a').forEach(a => a.addEventListener('click', () => {
  document.querySelectorAll('.pill a').forEach(x => x.classList.toggle('on', x === a));
}));

$('limpiar').addEventListener('click', () => { tareas = tareas.filter(t => !t.hecha); actualizar(); });

$('hecho').addEventListener('click', e => {
  const id = e.currentTarget.dataset.id;
  if (id) alternar(id);
});

window.addEventListener('storage', e => { if (e.key === CLAVE) { tareas = cargarTareas(); Visible(); } });
Visible();
