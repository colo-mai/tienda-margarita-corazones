const TELEFONO_WHATSAPP = "5493435115336"; // Formato: 549 + código de área sin 0 + número sin 15

let carrito = JSON.parse(localStorage.getItem("carrito_ceramica")) || [];

const formatoPrecio = (valor) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);

function guardarCarrito() {
  localStorage.setItem("carrito_ceramica", JSON.stringify(carrito));
}

function agregarAlCarrito(producto) {
  const existente = carrito.find((item) => String(item.id) === String(producto.id));

  if (existente) {
    if (producto.stock > 0 && existente.cantidad >= producto.stock) {
      alert("Alcanzaste el stock disponible de esta pieza.");
      return;
    }
    existente.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
      cantidad: 1,
    });
  }

  guardarCarrito();
  renderizarCarrito();
  abrirCarrito();
}

function cambiarCantidad(id, delta) {
  const item = carrito.find((i) => String(i.id) === String(id));
  if (!item) return;

  const nuevaCantidad = item.cantidad + delta;
  if (nuevaCantidad <= 0) {
    carrito = carrito.filter((i) => String(i.id) !== String(id));
  } else if (item.stock > 0 && nuevaCantidad > item.stock) {
    alert("No hay más stock disponible de esta pieza.");
    return;
  } else {
    item.cantidad = nuevaCantidad;
  }

  guardarCarrito();
  renderizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
  renderizarCarrito();
}

function renderizarCarrito() {
  const lista = document.getElementById("lista-carrito");
  const contador = document.getElementById("contador-carrito");
  const totalEl = document.getElementById("total-carrito");

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  contador.textContent = totalItems;
  totalEl.textContent = formatoPrecio(totalPrecio);

  if (carrito.length === 0) {
    lista.innerHTML = `<p class="carrito-vacio">Todavía no agregaste piezas.</p>`;
    return;
  }

  lista.innerHTML = carrito
    .map(
      (item) => `
      <div class="item-carrito">
        <img src="${item.imagen}" alt="${item.nombre}" />
        <div class="item-info">
          <h4>${item.nombre}</h4>
          <span>${formatoPrecio(item.precio)} c/u</span>
          <div class="item-controles">
            <button class="btn-cant" onclick="cambiarCantidad('${item.id}', -1)">-</button>
            <span>${item.cantidad}</span>
            <button class="btn-cant" onclick="cambiarCantidad('${item.id}', 1)">+</button>
          </div>
        </div>
        <strong>${formatoPrecio(item.precio * item.cantidad)}</strong>
      </div>
    `
    )
    .join("");
}

function abrirCarrito() {
  document.getElementById("panel-carrito").classList.remove("oculto");
  document.getElementById("overlay").classList.remove("oculto");
}

function cerrarCarrito() {
  document.getElementById("panel-carrito").classList.add("oculto");
  document.getElementById("overlay").classList.add("oculto");
}


function enviarPorWhatsApp() {
  if (carrito.length === 0) {
    alert("Tu carrito está vacío.");
    return;
  }

  const nombreInput = document.getElementById("cliente-nombre");
  const entregaSelect = document.getElementById("cliente-entrega");
  const nombre = nombreInput ? nombreInput.value.trim() : "";
  const entrega = entregaSelect ? entregaSelect.value : "A coordinar";

  let mensaje = nombre
    ? `¡Hola! Soy ${nombre}. Quiero consultar/encargar estas piezas:\n\n`
    : "¡Hola! Quiero consultar/encargar estas piezas:\n\n";

  carrito.forEach((item) => {
    mensaje += `- ${item.cantidad}x ${item.nombre} (${formatoPrecio(
      item.precio * item.cantidad
    )})\n`;
  });

  const total = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );
  mensaje += `\nEntrega: ${entrega}`;
  mensaje += `\nTotal estimado: ${formatoPrecio(total)}`;

  const url = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(
    mensaje
  )}`;
  window.open(url, "_blank");
}

// Eventos
document.addEventListener("DOMContentLoaded", () => {
  renderizarCarrito();
  document
    .getElementById("btn-abrir-carrito")
    .addEventListener("click", abrirCarrito);
  document
    .getElementById("btn-cerrar-carrito")
    .addEventListener("click", cerrarCarrito);
  document.getElementById("overlay").addEventListener("click", cerrarCarrito);
  document
    .getElementById("btn-vaciar")
    .addEventListener("click", vaciarCarrito);
  document
    .getElementById("btn-whatsapp")
    .addEventListener("click", enviarPorWhatsApp);
});