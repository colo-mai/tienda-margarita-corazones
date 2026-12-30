let productosAdmin = [];

const formatoPrecio = (valor) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);

async function verificarSesion() {
  const { data: { session } } = await sb.auth.getSession();
  const loginCard = document.getElementById("login-card");
  const adminContenido = document.getElementById("admin-contenido");

  if (session) {
    loginCard.classList.add("oculto");
    adminContenido.classList.remove("oculto");
    await cargarProductosAdmin();
  } else {
    loginCard.classList.remove("oculto");
    adminContenido.classList.add("oculto");
  }
}

async function iniciarSesion(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const errorEl = document.getElementById("login-error");
  errorEl.textContent = "";

  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    errorEl.textContent = "Email o contraseña incorrectos.";
    return;
  }
  await verificarSesion();
}

async function cerrarSesion() {
  await sb.auth.signOut();
  await verificarSesion();
}

async function cargarProductosAdmin() {
  const { data, error } = await sb
    .from("productos")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Error al cargar:", error);
    return;
  }
  productosAdmin = data || [];
  renderizarLista();
}

function renderizarLista() {
  const lista = document.getElementById("admin-lista");
  const cantidad = document.getElementById("admin-cantidad");
  cantidad.textContent = productosAdmin.length;

  if (productosAdmin.length === 0) {
    lista.innerHTML = `<p class="carrito-vacio">Todavía no hay piezas en Supabase.</p>`;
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

/*async function guardarProducto(e) {
  e.preventDefault();
  const id = document.getElementById("prod-id").value;

  const datos = {
    nombre: document.getElementById("prod-nombre").value.trim(),
    categoria: document.getElementById("prod-categoria").value.trim(),
    precio: Number(document.getElementById("prod-precio").value),
    stock: Number(document.getElementById("prod-stock").value),
    estado: document.getElementById("prod-estado").value,
    dimensiones: document.getElementById("prod-dimensiones").value.trim(),
    cuidados: document.getElementById("prod-cuidados").value.trim(),
    imagen: document.getElementById("prod-imagen").value.trim(),
  };

  let error;
  if (id) {
    ({ error } = await sb.from("productos").update(datos).eq("id", id));
  } else {
    ({ error } = await sb.from("productos").insert([datos]));
  }

  if (error) {
    alert("Error al guardar: " + error.message);
    return;
  }

  limpiarFormulario();
  await cargarProductosAdmin();
}*/
async function guardarProducto(e) {
  e.preventDefault();
  const id = document.getElementById("prod-id").value;
  const fileInput = document.getElementById("prod-imagen-file");
  const file = fileInput.files[0];
  let imagenUrl = document.getElementById("prod-imagen").value.trim();

  if (!file && !imagenUrl) {
    alert("Subí una foto o pegá una URL de imagen.");
    return;
  }

  const btnGuardar = document.getElementById("btn-guardar");
  btnGuardar.disabled = true;
  btnGuardar.textContent = "Guardando...";

  try {
    // Si el usuario eligió una foto, la subimos a Supabase Storage
    if (file) {
      const ext = file.name.split(".").pop();
      const nombreArchivo = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await sb.storage
        .from("productos-fotos")
        .upload(nombreArchivo, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = sb.storage
        .from("productos-fotos")
        .getPublicUrl(nombreArchivo);

      imagenUrl = urlData.publicUrl;
    }

    const datos = {
      nombre: document.getElementById("prod-nombre").value.trim(),
      categoria: document.getElementById("prod-categoria").value.trim(),
      precio: Number(document.getElementById("prod-precio").value),
      stock: Number(document.getElementById("prod-stock").value),
      estado: document.getElementById("prod-estado").value,
      dimensiones: document.getElementById("prod-dimensiones").value.trim(),
      cuidados: document.getElementById("prod-cuidados").value.trim(),
      imagen: imagenUrl,
    };

    let error;
    if (id) {
      ({ error } = await sb.from("productos").update(datos).eq("id", id));
    } else {
      ({ error } = await sb.from("productos").insert([datos]));
    }

    if (error) throw error;

    limpiarFormulario();
    await cargarProductosAdmin();
  } catch (err) {
    alert("Error al guardar: " + err.message);
  } finally {
    btnGuardar.disabled = false;
    btnGuardar.textContent = document.getElementById("prod-id").value
      ? "Actualizar pieza"
      : "Guardar pieza";
  }
}

function editarProducto(id) {
  const p = productosAdmin.find((item) => String(item.id) === String(id));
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

async function eliminarProducto(id) {
  const p = productosAdmin.find((item) => String(item.id) === String(id));
  if (!p) return;
  if (!confirm(`¿Seguro que querés borrar "${p.nombre}"?`)) return;

  const { error } = await sb.from("productos").delete().eq("id", id);
  if (error) {
    alert("Error al borrar: " + error.message);
    return;
  }
  await cargarProductosAdmin();
}

function limpiarFormulario() {
  document.getElementById("form-producto").reset();
  document.getElementById("prod-id").value = "";
  document.getElementById("form-titulo").textContent = "Nueva pieza";
  document.getElementById("btn-guardar").textContent = "Guardar pieza";
  document.getElementById("btn-cancelar-edicion").classList.add("oculto");
  document.getElementById("prod-imagen-file").value = "";
  document.getElementById("preview-wrapper").classList.add("oculto");
}

document.addEventListener("DOMContentLoaded", () => {
  verificarSesion();
  document.getElementById("form-login").addEventListener("submit", iniciarSesion);
  document.getElementById("btn-logout").addEventListener("click", cerrarSesion);
  document.getElementById("form-producto").addEventListener("submit", guardarProducto);
  document.getElementById("btn-cancelar-edicion").addEventListener("click", limpiarFormulario);
  document.getElementById("prod-imagen-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    const wrapper = document.getElementById("preview-wrapper");
    const preview = document.getElementById("prod-preview");
    if (file) {
      preview.src = URL.createObjectURL(file);
      wrapper.classList.remove("oculto");
    } else {
      wrapper.classList.add("oculto");
    }
  });
});