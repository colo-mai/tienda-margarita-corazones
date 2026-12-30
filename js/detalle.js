async function cargarDetalleProducto() {
  const contenedor = document.getElementById("detalle-producto");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    contenedor.innerHTML = `<p>No se especificó ninguna pieza. <a href="index.html">Volver al catálogo</a>.</p>`;
    return;
  }

  try {
    /*const guardados = localStorage.getItem("productos_margarita");
    const productos = guardados
    ? JSON.parse(guardados)
    : await (await fetch("data/productos.json")).json();
    const p = productos.find((item) => item.id === id);
    if (!p) {
      contenedor.innerHTML = `<p>No encontramos esa pieza. <a href="index.html">Volver al catálogo</a>.</p>`;
      return;
    }*/
   const { data: p, error } = await sb
      .from("productos")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !p) {
      contenedor.innerHTML = `<p>No encontramos esa pieza. <a href="index.html">Volver al catálogo</a>.</p>`;
      return;
    }

    const esAPedido = p.estado === "a_pedido" || p.stock === 0;
    document.title = `${p.nombre} — Taller de Cerámica`;

    contenedor.innerHTML = `
      <div class="detalle-img-wrap">
        <img src="${p.imagen}" alt="${p.nombre}" />
      </div>

      <div class="detalle-info">
        <span class="tarjeta-cat">${p.categoria}</span>
        <h1>${p.nombre}</h1>
        <p class="detalle-precio">${formatoPrecio(p.precio)}</p>
        <span class="modal-stock">
          ${
            esAPedido
              ? "Hecho a pedido"
              : p.stock === 1
              ? "Última pieza disponible (pieza única)"
              : `${p.stock} disponibles`
          }
        </span>

        <div class="modal-detalles">
          <p><strong>Dimensiones:</strong> ${p.dimensiones}</p>
          <p><strong>Cuidados:</strong> ${p.cuidados}</p>
        </div>

        <button id="btn-agregar-detalle" class="btn-primario">
          ${esAPedido ? "Encargar a pedido" : "Agregar al carrito"}
        </button>
      </div>
    `;

    document
      .getElementById("btn-agregar-detalle")
      .addEventListener("click", () => agregarAlCarrito(p));
  } catch (error) {
    console.error("Error al cargar el detalle:", error);
    contenedor.innerHTML = `<p>Error al cargar el producto. Verificá estar usando Live Server.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", cargarDetalleProducto);