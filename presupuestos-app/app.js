// ---------- ESTADO ----------
let presupuestos = JSON.parse(localStorage.getItem("presupuestos")) || [];
let presupuestoActual = null;
let ultimoId = localStorage.getItem("ultimoId") || null;

// ---------- ELEMENTOS ----------
const tituloPresupuesto = document.getElementById("tituloPresupuesto");
const tabla = document.getElementById("tablaItems");
const totalSpan = document.getElementById("total");
const lista = document.getElementById("listaPresupuestos");

const pantallaInicio = document.getElementById("pantallaInicio");
const app = document.getElementById("app");

// ---------- GUARDAR ----------
function guardar() {
  localStorage.setItem("presupuestos", JSON.stringify(presupuestos));
  if (presupuestoActual) {
    localStorage.setItem("ultimoId", presupuestoActual.id);
  }
}

// ---------- CREAR DESDE PANTALLA INICIO ----------
document.getElementById("btnInicio").addEventListener("click", () => {
  const nombre = document.getElementById("inputInicio").value.trim();
  if (!nombre) return;

  const nuevo = {
    id: Date.now(),
    nombre,
    items: [{ nombre: "", cantidad: 1, precio: 0 }]
  };

  presupuestos.push(nuevo);
  presupuestoActual = nuevo;

  guardar();

  pantallaInicio.style.display = "none";
  app.style.display = "flex";

  tituloPresupuesto.textContent = nombre;

  renderLista();
  render();
});

// ---------- CREAR DESDE SIDEBAR (+) ----------
document.getElementById("btnNuevo").addEventListener("click", () => {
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

    // botón eliminar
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

  guardar();

  tituloPresupuesto.textContent = presupuestoActual.nombre;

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

// ---------- ITEMS ----------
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

// ---------- INICIALIZACIÓN ----------
if (presupuestos.length > 0) {
  pantallaInicio.style.display = "none";
  app.style.display = "flex";

  if (ultimoId) {
    presupuestoActual = presupuestos.find(p => p.id == ultimoId);
  }

  if (!presupuestoActual) {
    presupuestoActual = presupuestos[0];
  }

  tituloPresupuesto.textContent = presupuestoActual.nombre;

  renderLista();
  render();
}