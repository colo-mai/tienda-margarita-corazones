const STORAGE_KEY = "productos_margarita";
let productosAdmin = [];

const formatoPrecio = (valor) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);

async function inicializarAdmin() {
  const guardados = localStorage.getItem(STORAGE_KEY);

  if (guardados) {
    productosAdmin = JSON.parse(guardados);
  } else {
    try {
      const resp = await fetch("data/productos.json");
      productosAdmin = await resp.json();
      guardarEnStorage();
    } catch (error) {
      console.error("Error al cargar productos.json:", error);
      productosAdmin = [];
    }
  }

  renderizarLista();
}

function guardarEnStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(productosAdmin));
}

function renderizarLista() {
  const lista = document.getElementById("admin-lista");
  const cantidad = document.getElementById("admin-cantidad");
  cantidad.textContent = productosAdmin.length;

  if (productosAdmin.length === 0) {
    lista.innerHTML = `<p class="carrito-vacio">No hay piezas cargadas.</p>`;
    return;
  }

  lista.innerHTML = productosAdmin
    .map(
      (p) => `
      <div class="admin-item">
        <img src="${p.imagen}" alt="${p.nombre}" />
        <div class="admin-item-info">
          <strong>${p.nombre}</strong>
          <span>${p.categoria} · ${formatoPrecio(p.precio)} · Stock: ${p.stock} (${p.estado === "a_pedido" ? "A pedido" : "Disponible"})</span>
        </div>
        <div class="admin-item-btns">
          <button class="btn-mini" onclick="editarProducto('${p.id}')">Editar</button>
          <button class="btn-mini btn-mini-danger" onclick="eliminarProducto('${p.id}')">Borrar</button>
        </div>
      </div>
    `
    )
    .join("");
}

function guardarProducto(e) {
  e.preventDefault();

  const id = document.getElementById("prod-id").value;
  const nuevo = {
    id: id || String(Date.now()),
    nombre: document.getElementById("prod-nombre").value.trim(),
    categoria: document.getElementById("prod-categoria").value.trim(),
    precio: Number(document.getElementById("prod-precio").value),
    stock: Number(document.getElementById("prod-stock").value),
    estado: document.getElementById("prod-estado").value,
    dimensiones: document.getElementById("prod-dimensiones").value.trim(),
    cuidados: document.getElementById("prod-cuidados").value.trim(),
    imagen: document.getElementById("prod-imagen").value.trim(),
  };

  if (id) {
    const idx = productosAdmin.findIndex((p) => p.id === id);
    if (idx !== -1) productosAdmin[idx] = nuevo;
  } else {
    productosAdmin.push(nuevo);
  }

  guardarEnStorage();
  renderizarLista();
  limpiarFormulario();
}

function editarProducto(id) {
  const p = productosAdmin.find((item) => item.id === id);
  if (!p) return;

  document.getElementById("prod-id").value = p.id;
  document.getElementById("prod-nombre").value = p.nombre;
  document.getElementById("prod-categoria").value = p.categoria;
  document.getElementById("prod-precio").value = p.precio;
  document.getElementById("prod-stock").value = p.stock;
  document.getElementById("prod-estado").value = p.estado;
  document.getElementById("prod-dimensiones").value = p.dimensiones;
  document.getElementById("prod-cuidados").value = p.cuidados || "";
  document.getElementById("prod-imagen").value = p.imagen;

  document.getElementById("form-titulo").textContent = "Editar pieza";
  document.getElementById("btn-guardar").textContent = "Actualizar pieza";
  document.getElementById("btn-cancelar-edicion").classList.remove("oculto");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function eliminarProducto(id) {
  const p = productosAdmin.find((item) => item.id === id);
  if (!p) return;
  if (!confirm(`¿Seguro que querés borrar "${p.nombre}"?`)) return;

  productosAdmin = productosAdmin.filter((item) => item.id !== id);
  guardarEnStorage();
  renderizarLista();
}

function limpiarFormulario() {
  document.getElementById("form-producto").reset();
  document.getElementById("prod-id").value = "";
  document.getElementById("form-titulo").textContent = "Nueva pieza";
  document.getElementById("btn-guardar").textContent = "Guardar pieza";
  document.getElementById("btn-cancelar-edicion").classList.add("oculto");
}

function exportarJSON() {
  const blob = new Blob([JSON.stringify(productosAdmin, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "productos.json";
  a.click();
  URL.revokeObjectURL(url);
}

async function restaurarIniciales() {
  if (!confirm("Esto borra tus cambios locales y vuelve a cargar data/productos.json. ¿Seguir?")) return;
  localStorage.removeItem(STORAGE_KEY);
  await inicializarAdmin();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarAdmin();
  document.getElementById("form-producto").addEventListener("submit", guardarProducto);
  document.getElementById("btn-cancelar-edicion").addEventListener("click", limpiarFormulario);
  document.getElementById("btn-exportar").addEventListener("click", exportarJSON);
  document.getElementById("btn-restaurar").addEventListener("click", restaurarIniciales);
});
