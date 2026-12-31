let todosLosProductos = [];
let categoriaActiva = "Todas";
let textoBusqueda = "";
let ordenActivo = "destacados";

/*async function cargarProductos() {
  try {
    const guardados = localStorage.getItem("productos_margarita");
    if (guardados) {
      todosLosProductos = JSON.parse(guardados);
    } else {
      const respuesta = await fetch("data/productos.json");
      todosLosProductos = await respuesta.json();
    }
    renderizarFiltros();
    renderizarProductos();
  } catch (error) {
    console.error("Error al cargar productos:", error);
    document.getElementById("grilla-productos").innerHTML =
      "<p>No se pudieron cargar los productos. Asegurate de abrir el proyecto con Live Server.</p>";
  }
}*/
async function cargarProductos() {
  try {
    const { data, error } = await sb
      .from("productos")
      .select("*")
      .order("id", { ascending: true });

    if (error) throw error;

    todosLosProductos = data || [];
    renderizarFiltros();
    renderizarProductos();
  } catch (error) {
    console.error("Error al cargar productos de Supabase:", error);
    document.getElementById("grilla-productos").innerHTML =
      "<p>No se pudieron cargar los productos desde la nube.</p>";
  }
}

function renderizarFiltros() {
  const categorias = [
    "Todas",
    ...new Set(todosLosProductos.map((p) => p.categoria)),
  ];
  const contenedor = document.getElementById("filtros");

  contenedor.innerHTML = categorias
    .map(
      (cat) => `
      <button
        class="btn-filtro ${cat === categoriaActiva ? "activo" : ""}"
        onclick="filtrarCategoria('${cat}')"
      >
        ${cat}
      </button>
    `
    )
    .join("");
}

function filtrarCategoria(categoria) {
  categoriaActiva = categoria;
  renderizarFiltros();
  renderizarProductos();
}


function renderizarProductos() {
  const grilla = document.getElementById("grilla-productos");

  let resultado = todosLosProductos.filter((p) => {
    const coincideCat =
      categoriaActiva === "Todas" || p.categoria === categoriaActiva;
    const coincideTexto =
      p.nombre.toLowerCase().includes(textoBusqueda) ||
      p.categoria.toLowerCase().includes(textoBusqueda);
    return coincideCat && coincideTexto;
  });

  if (ordenActivo === "menor") {
    resultado.sort((a, b) => a.precio - b.precio);
  } else if (ordenActivo === "mayor") {
    resultado.sort((a, b) => b.precio - a.precio);
  }

  if (resultado.length === 0) {
    grilla.innerHTML = `<p class="sin-resultados">No encontramos piezas que coincidan con tu búsqueda.</p>`;
    return;
  }

  grilla.innerHTML = resultado
    .map((p) => {
      const esAPedido = p.estado === "a_pedido" || p.stock === 0;
      const badgeTexto = esAPedido
        ? "A pedido"
        : p.stock === 1
        ? "Pieza única"
        : `Stock: ${p.stock}`;

      return `
        <article class="tarjeta">
          <a href="producto.html?id=${p.id}" class="tarjeta-link">
            <div class="tarjeta-img-wrap">
              <span class="badge">${badgeTexto}</span>
              <img src="${p.imagen}" alt="${p.nombre}" loading="lazy" />
            </div>
          </a>
          <div class="tarjeta-body">
            <span class="tarjeta-cat">${p.categoria}</span>
            <a href="producto.html?id=${p.id}" class="tarjeta-link">
              <h3 class="tarjeta-titulo">${p.nombre}</h3>
            </a>
            <p class="tarjeta-meta">${p.dimensiones}</p>
            <div class="tarjeta-precio">${formatoPrecio(p.precio)}</div>
            <button
              class="btn-primario"
              onclick="agregarPorId('${p.id}')"
            >
              ${esAPedido ? "Encargar a pedido" : "Agregar al carrito"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}


function agregarPorId(id) {
  const producto = todosLosProductos.find((p) => String(p.id) === String(id));
  if (!producto) return;
  agregarAlCarrito(producto);
}



document.addEventListener("DOMContentLoaded", () => {
  cargarProductos();
  const buscador = document.getElementById("buscador");
  const ordenar = document.getElementById("ordenar");

  if (buscador) {
    buscador.addEventListener("input", (e) => {
      textoBusqueda = e.target.value.trim().toLowerCase();
      renderizarProductos();
    });
  }

  if (ordenar) {
    ordenar.addEventListener("change", (e) => {
      ordenActivo = e.target.value;
      renderizarProductos();
    });
  }
});
