"use strict";

// ==========================================
// ELEMENTOS DEL HTML
// ==========================================

function volverDashboard() {
    window.location.href = "dashboard.html";
}

const formulario = document.getElementById("formProducto");
const botonMostrar = document.getElementById("btnMostrarProducto");
const listaProductos = document.getElementById("listaProducto");
const buscarProducto = document.getElementById("buscarProducto");
const totalProductos = document.getElementById("totalProductos");
const btnLimpiarConsulta = document.getElementById("btnLimpiarConsulta");
const mensajeProducto = document.getElementById("mensajeProducto");
const filtroEstadoProducto = document.getElementById("filtroEstadoProducto");
const botonGuardar = formulario.querySelector('button[type="submit"]');

// ==========================================
// VARIABLES
// ==========================================

let productos = [];
let productoEnEdicion = null;
let productoPendienteBaja = null;
let productoPendienteActivar = null;

// ==========================================
// BOTÓN CANCELAR EDICIÓN
// ==========================================

const botonCancelar = document.createElement("button");

botonCancelar.type = "button";
botonCancelar.textContent = "Cancelar edición";
botonCancelar.className = "btn-cancelar-edicion";
botonCancelar.hidden = true;

botonGuardar.insertAdjacentElement("afterend", botonCancelar);

// ==========================================
// MOSTRAR MENSAJES EN LA PÁGINA
// ==========================================

function mostrarMensaje(texto, tipo = "info") {
    if (!mensajeProducto) return;

    mensajeProducto.textContent = texto;
    mensajeProducto.className = "mensaje-producto mensaje-" + tipo;
}

// ==========================================
// CANCELAR EDICIÓN
// ==========================================

function cancelarEdicion() {
    productoEnEdicion = null;
    formulario.reset();

    botonGuardar.textContent = "💾 Guardar producto";
    botonCancelar.hidden = true;

    mostrarMensaje(
        "Edición cancelada. Puedes registrar otro producto.",
        "info"
    );
}

botonCancelar.addEventListener("click", cancelarEdicion);

// ==========================================
// REGISTRAR O ACTUALIZAR PRODUCTO
// ==========================================

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const producto = {
        codigo: document.getElementById("codigo").value.trim(),
        nombre: document.getElementById("nombre").value.trim(),
        descripcion: document.getElementById("descripcion").value.trim(),
        precio_compra: document.getElementById("precio_compra").value,
        precio_venta: document.getElementById("precio_venta").value,
        stock: document.getElementById("stock").value,
        stock_minimo: document.getElementById("stock_minimo").value
    };

    const datosEnviar = {
        ...producto,
        accion: productoEnEdicion ? "editar" : "guardar"
    };

    if (productoEnEdicion) {
        datosEnviar.id_producto = productoEnEdicion;
    }

    try {
        botonGuardar.disabled = true;

        mostrarMensaje(
            productoEnEdicion
                ? "Actualizando producto..."
                : "Guardando producto...",
            "info"
        );

        const respuesta = await fetch("backend/producto.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datosEnviar)
        });

        const resultado = await respuesta.json();

        if (resultado.success) {
            productoEnEdicion = null;
            formulario.reset();

            botonGuardar.textContent = "💾 Guardar producto";
            botonCancelar.hidden = true;

            mostrarMensaje(resultado.mensaje, "exito");

            // Después de guardar, consultar productos activos.
            filtroEstadoProducto.value = "Activo";
            await cargarProductos();
        } else {
            mostrarMensaje(
                resultado.mensaje || "No se pudo completar la operación.",
                "error"
            );
        }
    } catch (error) {
        console.error("Error al guardar el producto:", error);

        mostrarMensaje(
            "No se pudo conectar con el servidor. Intenta nuevamente.",
            "error"
        );
    } finally {
        botonGuardar.disabled = false;
    }
});

// ==========================================
// CONSULTAR PRODUCTOS SEGÚN SU ESTADO
// ==========================================

async function cargarProductos() {
    try {
        const estado = filtroEstadoProducto.value;

        listaProductos.innerHTML = `
            <tr>
                <td colspan="7">Cargando productos...</td>
            </tr>
        `;

        const respuesta = await fetch(
            "backend/producto.php?estado=" + encodeURIComponent(estado)
        );

        const resultado = await respuesta.json();

        if (!resultado.success) {
            productos = [];

            listaProductos.innerHTML = `
                <tr>
                    <td colspan="7">No se pudieron consultar los productos.</td>
                </tr>
            `;

            totalProductos.textContent = "0";
            mostrarMensaje(resultado.mensaje || "Error al consultar productos.", "error");
            return;
        }

        productos = resultado.productos || [];

        mostrarProductosFiltrados();

    } catch (error) {
        console.error("Error al consultar productos:", error);

        listaProductos.innerHTML = `
            <tr>
                <td colspan="7">Error al conectar con el servidor.</td>
            </tr>
        `;

        totalProductos.textContent = "0";
        mostrarMensaje("No se pudieron cargar los productos.", "error");
    }
}

// ==========================================
// BUSCAR POR CÓDIGO O NOMBRE
// ==========================================

function mostrarProductosFiltrados() {
    const texto = buscarProducto.value.toLowerCase().trim();

    const productosFiltrados = productos.filter(function (producto) {
        const codigo = String(producto.codigo || "").toLowerCase();
        const nombre = String(producto.nombre || "").toLowerCase();

        return codigo.includes(texto) || nombre.includes(texto);
    });

    mostrarProductos(productosFiltrados);
    totalProductos.textContent = productosFiltrados.length;
}

// ==========================================
// CREAR TABLA DE PRODUCTOS
// ==========================================

function mostrarProductos(lista) {
    listaProductos.innerHTML = "";

    productoPendienteBaja = null;
    productoPendienteActivar = null;

    const estadoActual = filtroEstadoProducto.value;

    if (lista.length === 0) {
        listaProductos.innerHTML = `
            <tr>
                <td colspan="7">
                    No hay productos ${estadoActual === "Activo" ? "activos" : "dados de baja"}
                    que coincidan con la búsqueda.
                </td>
            </tr>
        `;
        return;
    }

    lista.forEach(function (producto) {
        const fila = document.createElement("tr");

        const valores = [
            producto.codigo,
            producto.nombre,
            producto.descripcion || "",
            "Q " + Number(producto.precio_compra).toFixed(2),
            "Q " + Number(producto.precio_venta).toFixed(2),
            producto.stock
        ];

        valores.forEach(function (valor, indice) {
            const celda = document.createElement("td");
            celda.textContent = valor;

            // Destacar productos con pocas existencias
            if (
                indice === 0 &&
                Number(producto.stock) <= Number(producto.stock_minimo ?? 10)
            ) {
                celda.classList.add("stock-bajo");
                celda.title = "¡Stock bajo! Considera reponer este producto.";
            }

            fila.appendChild(celda);
        });




        // Columna de acciones
        const celdaAcciones = document.createElement("td");
        celdaAcciones.className = "acciones-producto";

        if (estadoActual === "Activo") {

            // BOTÓN EDITAR
            const botonEditar = document.createElement("button");

            botonEditar.type = "button";
            botonEditar.textContent = "✏️ Editar";
            botonEditar.className = "btn-editar-producto";

            botonEditar.addEventListener("click", function () {
                editarProducto(producto);
            });

            celdaAcciones.appendChild(botonEditar);

            // BOTÓN DAR DE BAJA
            const botonBaja = document.createElement("button");

            botonBaja.type = "button";
            botonBaja.textContent = "Dar de baja";
            botonBaja.className = "btn-baja-producto";

            botonBaja.addEventListener("click", function () {
                darDeBajaProducto(producto, botonBaja);
            });

            celdaAcciones.appendChild(botonBaja);

        } else {

            // BOTÓN ACTIVAR
            const botonActivar = document.createElement("button");

            botonActivar.type = "button";
            botonActivar.textContent = "Activar";
            botonActivar.className = "btn-activar-producto";

            botonActivar.addEventListener("click", function () {
                activarProducto(producto, botonActivar);
            });

            celdaAcciones.appendChild(botonActivar);
        }

        fila.appendChild(celdaAcciones);
        listaProductos.appendChild(fila);
    });
}

// ==========================================
// EDITAR PRODUCTO
// ==========================================

function editarProducto(producto) {
    productoEnEdicion = Number(producto.id_producto);

    document.getElementById("codigo").value = producto.codigo || "";
    document.getElementById("nombre").value = producto.nombre || "";
    document.getElementById("descripcion").value = producto.descripcion || "";

    document.getElementById("precio_compra").value =
        Number(producto.precio_compra).toFixed(2);

    document.getElementById("precio_venta").value =
        Number(producto.precio_venta).toFixed(2);

    document.getElementById("stock").value = producto.stock;


    document.getElementById("stock_minimo").value =
    producto.stock_minimo ?? 10;

    botonGuardar.textContent = "💾 Actualizar producto";
    botonCancelar.hidden = false;

    mostrarMensaje(
        "Editando el producto: " + producto.nombre +
        ". Modifica los datos y presiona Actualizar producto.",
        "info"
    );

    formulario.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// DAR DE BAJA PRODUCTO
// ==========================================

async function darDeBajaProducto(producto, boton) {
    const id = Number(producto.id_producto);

    if (productoPendienteBaja !== id) {
        productoPendienteBaja = id;

        boton.textContent = "¿Confirmar baja?";
        boton.classList.add("confirmar-baja");

        mostrarMensaje(
            "Vuelve a pulsar «¿Confirmar baja?» para dar de baja " +
            producto.nombre + ".",
            "info"
        );

        return;
    }

    try {
        boton.disabled = true;
        boton.textContent = "Procesando...";

        const respuesta = await fetch("backend/producto.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                accion: "baja",
                id_producto: id
            })
        });

        const resultado = await respuesta.json();

        if (resultado.success) {
            if (productoEnEdicion === id) {
                productoEnEdicion = null;
                formulario.reset();

                botonGuardar.textContent = "💾 Guardar producto";
                botonCancelar.hidden = true;
            }

            mostrarMensaje(resultado.mensaje, "exito");
            await cargarProductos();
        } else {
            mostrarMensaje(resultado.mensaje, "error");
            await cargarProductos();
        }

    } catch (error) {
        console.error("Error al dar de baja:", error);

        mostrarMensaje("No se pudo conectar con el servidor.", "error");
        await cargarProductos();
    }
}

// ==========================================
// ACTIVAR PRODUCTO
// ==========================================

async function activarProducto(producto, boton) {
    const id = Number(producto.id_producto);

    if (productoPendienteActivar !== id) {
        productoPendienteActivar = id;

        boton.textContent = "¿Confirmar activación?";

        mostrarMensaje(
            "Vuelve a pulsar «¿Confirmar activación?» para activar " +
            producto.nombre + ".",
            "info"
        );

        return;
    }

    try {
        boton.disabled = true;
        boton.textContent = "Activando...";

        const respuesta = await fetch("backend/producto.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                accion: "activar",
                id_producto: id
            })
        });

        const resultado = await respuesta.json();

        if (resultado.success) {
            mostrarMensaje(resultado.mensaje, "exito");

            // Si estamos viendo inactivos, el producto activado
            // desaparecerá de esta lista.
            await cargarProductos();
        } else {
            mostrarMensaje(resultado.mensaje, "error");
            await cargarProductos();
        }

    } catch (error) {
        console.error("Error al activar el producto:", error);

        mostrarMensaje("No se pudo conectar con el servidor.", "error");
        await cargarProductos();
    }
}

// ==========================================
// BOTÓN MOSTRAR PRODUCTOS
// ==========================================

botonMostrar.addEventListener("click", function () {
    cargarProductos();
});

// ==========================================
// CAMBIAR ENTRE ACTIVOS E INACTIVOS
// ==========================================

filtroEstadoProducto.addEventListener("change", function () {
    buscarProducto.value = "";
    cargarProductos();
});

// ==========================================
// BUSCAR PRODUCTOS
// ==========================================

buscarProducto.addEventListener("input", function () {
    mostrarProductosFiltrados();
});

// ==========================================
// LIMPIAR CONSULTA
// ==========================================

btnLimpiarConsulta.addEventListener("click", function () {
    buscarProducto.value = "";
    mostrarProductosFiltrados();

    mostrarMensaje("Búsqueda limpiada.", "info");
});

// ==========================================
// INICIO
// ==========================================

cargarProductos();