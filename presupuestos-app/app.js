// ---------- ESTADO ----------
const STORAGE_KEY_USUARIOS = "usuarios";
let usuarios = Storage.getUsuarios();
let usuarioActual = null;

let presupuestos = [];
let presupuestoActual = null;

let modoRegistro = false;

// ---------- ELEMENTOS ----------
const tituloPresupuesto = document.getElementById("tituloPresupuesto");
const tabla = document.getElementById("tablaItems");
const totalSpan = document.getElementById("total");
const lista = document.getElementById("listaPresupuestos");

const pantallaInicio = document.getElementById("pantallaInicio");
const app = document.getElementById("app");


async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);

  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  const hashArray = Array.from(new Uint8Array(hashBuffer));

  return hashArray
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

// ---------- TOGGLE LOGIN / REGISTRO ----------
const toggleRegistro = document.getElementById("toggleRegistro");

function actualizarTextoToggle() {
  toggleRegistro.textContent = modoRegistro
    ? "¿Ya tenés cuenta? Inicia sesión"
    : "¿No tenés cuenta? Registrarte";
}

toggleRegistro.addEventListener("click", () => {
  modoRegistro = !modoRegistro;

  document.querySelector("#pantallaInicio h1").textContent =
    modoRegistro ? "Registrarse" : "Iniciar sesión";

  document.getElementById("btnLogin").textContent =
    modoRegistro ? "Crear cuenta" : "Ingresar";

  actualizarTextoToggle();
});

actualizarTextoToggle();

// ---------- LOGIN / REGISTRO ----------
document.getElementById("btnLogin").addEventListener("click", async () => {
  const user = document.getElementById("loginUsuario").value.trim();
  const pass = document.getElementById("loginPassword").value.trim();
  const hashed = await hashPassword(pass);
  if (!user || !pass) return;

  if (modoRegistro) {
    const existe = usuarios.find(u => u.usuario === user);

    if (existe) {
      alert("El usuario ya existe");
      return;
    }

    const nuevoUsuario = {
    usuario: user,
    password: hashed,
    presupuestos: []
}

    usuarios.push(nuevoUsuario);
    Storage.setUsuarios(usuarios);

    alert("Cuenta creada, ahora iniciá sesión");

    modoRegistro = false;

    document.querySelector("#pantallaInicio h1").textContent = "Iniciar sesión";
    document.getElementById("btnLogin").textContent = "Ingresar";
    actualizarTextoToggle();

    document.getElementById("loginUsuario").value = "";
    document.getElementById("loginPassword").value = "";

  } else {
    const encontrado = usuarios.find(
  u => u.usuario === user && u.password === hashed
);

    if (!encontrado) {
      alert("Usuario o contraseña incorrectos");
      return;
    }

    usuarioActual = encontrado;
    iniciarApp();
  }
});

const btnLogout = document.getElementById("btnLogout");

btnLogout.addEventListener("click", () => {
  usuarioActual = null;
  presupuestoActual = null;
  presupuestos = [];

  pantallaInicio.style.display = "flex";
  app.style.display = "none";

  modoRegistro = false;
  document.querySelector("#pantallaInicio h1").textContent = "Iniciar sesión";
  document.getElementById("btnLogin").textContent = "Ingresar";
  actualizarTextoToggle();

  // limpiar inputs
  document.getElementById("loginUsuario").value = "";
  document.getElementById("loginPassword").value = "";

  // reset UI
  tituloPresupuesto.textContent = "Sin nombre";
  tabla.innerHTML = "";
  totalSpan.textContent = 0;
  lista.innerHTML = "";
});

// ---------- GUARDAR ----------
function guardar() {
  if (!usuarioActual) return;

  usuarioActual.presupuestos = presupuestos;
  Storage.setUsuarios(usuarios);
}

// ---------- INICIAR APP ----------
function iniciarApp() {
  pantallaInicio.style.display = "none";
  app.style.display = "flex";

  presupuestos = usuarioActual.presupuestos || [];

  if (presupuestos.length > 0) {
    presupuestoActual = presupuestos[0];
    tituloPresupuesto.textContent = presupuestoActual.nombre;
  }

  renderLista();
  render();
}

// ---------- BOTÓN NUEVO ----------
const btnNuevo = document.getElementById("btnNuevo");

btnNuevo.addEventListener("click", () => {
  if (!usuarioActual) return;

  const nuevo = {
    id: Date.now(),
    nombre: "Nuevo presupuesto",
    items: []
  };

  presupuestos.push(nuevo);
  presupuestoActual = nuevo;

  guardar();

  renderLista();
  render();
  tituloPresupuesto.textContent = nuevo.nombre;
});

// ---------- RENDER LISTA ----------
function renderLista() {
  lista.innerHTML = "";

  presupuestos.forEach(p => {
    const li = document.createElement("li");

    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "🗑️";

    btnEliminar.addEventListener("click", (e) => {
      e.stopPropagation();
      eliminarPresupuesto(p.id);
    });

    if (presupuestoActual && p.id === presupuestoActual.id) {
      li.classList.add("activo");

      const input = document.createElement("input");
      input.value = p.nombre;

      input.addEventListener("click", (e) => e.stopPropagation());

      input.addEventListener("input", (e) => {
        p.nombre = e.target.value;
        tituloPresupuesto.textContent = p.nombre;
        guardar();
      });

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          input.blur();
          renderLista();
        }
      });

      input.addEventListener("blur", () => {
        renderLista();
      });

      li.appendChild(input);
      li.appendChild(btnEliminar);

    } else {
      const span = document.createElement("span");
      span.textContent = p.nombre;

      li.appendChild(span);
      li.appendChild(btnEliminar);

      li.addEventListener("click", () => {
        cargar(p.id);
      });
    }

    lista.appendChild(li);
  });
}

// ---------- CARGAR ----------
function cargar(id) {
  presupuestoActual = presupuestos.find(p => p.id === id);

  tituloPresupuesto.textContent = presupuestoActual.nombre;

  guardar();
  renderLista();
  render();
}

// ---------- ELIMINAR PRESUPUESTO ----------
function eliminarPresupuesto(id) {
  presupuestos = presupuestos.filter(p => p.id !== id);

  if (presupuestoActual && presupuestoActual.id === id) {
    presupuestoActual = null;
    tituloPresupuesto.textContent = "Sin nombre";
    tabla.innerHTML = "";
    totalSpan.textContent = 0;
  }

  guardar();
  renderLista();
}

// ---------- AGREGAR ITEM ----------
document.getElementById("agregarItem").addEventListener("click", () => {
  if (!presupuestoActual) return;

  presupuestoActual.items.push({
    nombre: "",
    cantidad: 1,
    precio: 0
  });

  guardar();
  render();
});

// ---------- RENDER TABLA ----------
function render() {
  tabla.innerHTML = "";

  if (!presupuestoActual) return;

  presupuestoActual.items.forEach((item, index) => {
    const subtotal = item.cantidad * item.precio;

    const row = document.createElement("tr");

    row.innerHTML = `
      <td><input value="${item.nombre}" onchange="actualizar(${index}, 'nombre', this.value)"></td>
      <td><input type="number" value="${item.cantidad}" onchange="actualizar(${index}, 'cantidad', this.value)"></td>
      <td><input type="number" value="${item.precio}" onchange="actualizar(${index}, 'precio', this.value)"></td>
      <td>${subtotal}</td>
      <td><button onclick="eliminar(${index})">🗑️</button></td>
    `;

    tabla.appendChild(row);
  });

  calcularTotal();
}

// ---------- ACTUALIZAR ITEM ----------
function actualizar(index, campo, valor) {
  if (!presupuestoActual) return;

  presupuestoActual.items[index][campo] =
    campo === "nombre" ? valor : Number(valor);

  guardar();
  render();
}

// ---------- ELIMINAR ITEM ----------
function eliminar(index) {
  if (!presupuestoActual) return;

  presupuestoActual.items.splice(index, 1);

  guardar();
  render();
}

// ---------- TOTAL ----------
function calcularTotal() {
  if (!presupuestoActual) {
    totalSpan.textContent = 0;
    return;
  }

  const total = presupuestoActual.items.reduce(
    (acc, item) => acc + item.cantidad * item.precio,
    0
  );

  totalSpan.textContent = total;
}