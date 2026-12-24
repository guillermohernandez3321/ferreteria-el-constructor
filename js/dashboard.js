// ==========================================
// OBTENER Y VERIFICAR SESIÓN ACTIVA
// ==========================================

const sesionGuardada = localStorage.getItem("sesionActiva");

if (!sesionGuardada) {
    window.location.href = "login.html";
    throw new Error("No existe una sesión activa.");
}

let sesion;

try {
    sesion = JSON.parse(sesionGuardada);
} catch (error) {
    localStorage.removeItem("sesionActiva");
    window.location.href = "login.html";
    throw new Error("La sesión no es válida.");
}

if (!sesion || !sesion.usuario || !sesion.rol) {
    localStorage.removeItem("sesionActiva");
    window.location.href = "login.html";
    throw new Error("Los datos de sesión están incompletos.");
}

// ==========================================
// VERIFICAR LA SESIÓN CON EL SERVIDOR
// ==========================================

fetch("backend/sesion.php")
    .then(function (respuesta) {
        return respuesta.json();
    })
    .then(function (datos) {

        // El servidor no conoce esta sesión: fuera
        if (!datos.activa) {
            localStorage.removeItem("sesionActiva");
            window.location.href = "login.html";
            return;
        }

        // El rol del servidor manda sobre el del navegador
        if (datos.usuario.rol !== sesion.rol) {

            sesion.rol = datos.usuario.rol;
            sesion.usuario = datos.usuario.usuario;
            sesion.nombre = datos.usuario.nombre;

            localStorage.setItem(
                "sesionActiva",
                JSON.stringify(sesion)
            );

            window.location.reload();
        }
    })
    .catch(function (error) {
        console.error("No se pudo verificar la sesión:", error);
    });


// ==========================================
// PANELES
// ==========================================

function abrirPanel(idPanel) {

    const panel = document.getElementById(idPanel);

    if (!panel) {
        console.error("No se encontró el panel:", idPanel);
        return;
    }

    const seccion = panel.closest(".seccion");

    if (seccion) {
        seccion.querySelectorAll(".menu-usuarios").forEach(function (p) {

            if (p !== panel) {
                cerrarPanel(p.id);
            }

        });
    }

    panel.classList.remove("oculto");

    panel.style.setProperty(
        "display",
        "block",
        "important"
    );

    if (idPanel.startsWith("panelDash")) {
        cargarDetalleDashboard(idPanel);
    }

    if (idPanel === "registroUsuarios") {
        cargarRegistroUsuarios();
    }
}


function cerrarPanel(idPanel) {

    const panel = document.getElementById(idPanel);

    if (!panel) {
        return;
    }

    panel.classList.add("oculto");

    panel.style.setProperty(
        "display",
        "none",
        "important"
    );
}


// ==========================================
// MOSTRAR SECCIÓN
// ==========================================

function mostrarSeccion(idSeccion) {

    console.log("Mostrando sección:", idSeccion);

    document.querySelectorAll(".menu-usuarios").forEach(function (panel) {
        cerrarPanel(panel.id);
    });

    document.querySelectorAll(".seccion").forEach(function (seccion) {
        seccion.classList.add("oculto");
    });

    const seleccionada = document.getElementById(idSeccion);

    if (seleccionada) {

        seleccionada.classList.remove("oculto");

        console.log(
            "Sección mostrada correctamente:",
            idSeccion
        );

            if (idSeccion === "dashboard") {
            cargarResumenDashboard();
        }

    } else {

        console.error(
            "No existe la sección:",
            idSeccion
        );
    }


}




// ==========================================
// OCULTAR BOTÓN
// ==========================================

function ocultarBoton(idBoton) {

    const boton = document.getElementById(idBoton);

    if (boton) {
        boton.style.display = "none";
    }
}


// ==========================================
// OCULTAR ELEMENTO
// ==========================================

function ocultarElemento(idElemento) {

    const elemento = document.getElementById(idElemento);

    if (elemento) {
        elemento.style.display = "none";
    }
}


// ==========================================
// CONFIGURAR PERMISOS
// ==========================================

function configurarPermisos() {

    // ==========================================
    // ADMINISTRADOR
    // ==========================================

    if (sesion.rol === "Administrador") {
        return;
    }


    // ==========================================
    // TÉCNICO
    // Inventarios + Reportes
    // ==========================================

    if (sesion.rol === "Tecnico") {

        ocultarBoton("btnVentas");
        ocultarBoton("btnInicio");

        ocultarElemento("tarjetaUsuarios");
        ocultarElemento("tarjetaRegistro");

        ocultarElemento("tarjetaDashVentas");

        return;
    }


    // ==========================================
    // OPERATIVO
    // Ventas + Cuadre de caja
    // ==========================================

    if (sesion.rol === "Operativo") {

        ocultarBoton("btnInventarios");
        ocultarBoton("btnReportes");
        ocultarBoton("btnInicio");

        ocultarElemento("tarjetaUsuarios");
        ocultarElemento("tarjetaRegistro");

        ocultarElemento("tarjetaDashStock");
        ocultarElemento("tarjetaDashCompras");

        return;
    }


    // ==========================================
    // ROL NO VÁLIDO
    // ==========================================

    localStorage.removeItem("sesionActiva");
    window.location.href = "login.html";
}


// ==========================================
// MOSTRAR INFORMACIÓN DEL USUARIO
// ==========================================

function mostrarUsuario() {

    const nombreUsuario =
        document.getElementById("nombreUsuario");

    const bienvenida =
        document.getElementById("bienvenida");

    const nombreMostrar =
        sesion.nombre || sesion.usuario;

    if (nombreUsuario) {
        nombreUsuario.textContent = nombreMostrar;
    }

    if (bienvenida) {

        bienvenida.textContent =
            "Bienvenido " +
            nombreMostrar +
            " | Rol: " +
            sesion.rol;
    }
}


// ==========================================
// MÓDULOS DE INVENTARIO
// ==========================================

function abrirProductos() {

    window.location.href = "producto.html";
}






// ==========================================
// CERRAR SESIÓN
// ==========================================

function cerrarSesion() {

    const pantallaCarga =
        document.getElementById("pantallaCarga");

    if (pantallaCarga) {

        pantallaCarga.classList.remove("oculto");

        const titulo =
            pantallaCarga.querySelector("h2");

        const mensaje =
            pantallaCarga.querySelector("p");

        if (titulo) {
            titulo.textContent = "Cerrando sesión...";
        }

        if (mensaje) {
            mensaje.textContent = "Por favor espera";
        }
    }

    setTimeout(function () {

        fetch("backend/logout.php")
            .finally(function () {

                localStorage.removeItem("sesionActiva");

                window.location.href = "login.html";
            });

    }, 1000);
}


// ==========================================
// OPCIONES DEL DASHBOARD
// ==========================================


// ==========================================
// OPCIONES DE INVENTARIO
// ==========================================

function mostrarOpcionInventario(modulo, opcion) {

    console.log(
        "Inventario:",
        modulo,
        opcion
    );
}



// ==========================================
// ADMINISTRACIÓN DE USUARIOS
// ==========================================

function mostrarOpcionUsuario(opcion) {

    const contenido =
        document.getElementById("contenidoUsuarios");

    if (!contenido) {

        console.error(
            "No se encontró contenidoUsuarios."
        );

        return;
    }


    // ==========================================
    // INGRESAR USUARIO
    // ==========================================

    if (opcion === "ingresar") {

        contenido.innerHTML = `

            <div class="formulario-usuario">

                <h3>➕ Registrar nuevo usuario</h3>

                <label>Nombre completo</label>

                <input
                    type="text"
                    id="nuevoNombre"
                    placeholder="Ingrese el nombre completo"
                >

                <label>Usuario</label>

                <input
                    type="text"
                    id="nuevoUsuario"
                    placeholder="Ingrese el usuario"
                >

                <label>Contraseña</label>

                <input
                    type="password"
                    id="nuevaClave"
                    placeholder="Ingrese la contraseña"
                >

                <label>Rol</label>

                <select id="nuevoRol">

                    <option value="">
                        Seleccione un rol
                    </option>

                    <option value="Administrador">
                        Administrador
                    </option>

                    <option value="Tecnico">
                        Técnico
                    </option>

                    <option value="Operativo">
                        Operativo
                    </option>

                </select>

                <label>Estado</label>

                <select id="nuevoStatus">

                    <option value="Activo">
                        Activo
                    </option>

                    <option value="Inactivo">
                        Inactivo
                    </option>

                </select>

                <button
                    type="button"
                    onclick="guardarNuevoUsuario()"
                >
                    💾 Guardar usuario
                </button>

                <p id="mensajeUsuario"></p>

            </div>
        `;

        return;
    }


    // ==========================================
    // CONSULTAR USUARIOS
    // ==========================================

    if (opcion === "consultar") {

        contenido.innerHTML = `

            <div class="consulta-usuarios">

                <h3>🔎 Consulta de usuarios</h3>

                <div class="barra-consulta-usuarios">

                    <input
                        type="text"
                        id="buscarUsuario"
                        placeholder="Buscar por nombre o usuario..."
                        onkeypress="if(event.key === 'Enter') consultarUsuarios()"
                    >

                    <button
                        type="button"
                        class="btn-buscar-usuario"
                        onclick="consultarUsuarios()"
                    >
                        🔎 Buscar
                    </button>

                    <button
                        type="button"
                        class="btn-todos-usuarios"
                        onclick="consultarTodosLosUsuarios()"
                    >
                        📋 Mostrar todos
                    </button>

                    <button
                        type="button"
                        class="btn-limpiar-usuarios"
                        onclick="limpiarConsultaUsuarios()"
                    >
                        🧹 Limpiar
                    </button>

                </div>

                <div id="resultadoUsuarios">

                    <div class="sin-resultados">
                        🔄 Cargando usuarios...
                    </div>

                </div>

            </div>
        `;

        consultarTodosLosUsuarios();

        return;
    }


    // ==========================================
    // EDITAR USUARIO
    // ==========================================

        if (opcion === "editar") {

        contenido.innerHTML = `

            <div class="consulta-usuarios">

                <h3>✏️ Editar usuario</h3>

                <p>
                    Elige un usuario de la lista para
                    modificar sus datos.
                </p>

                <div id="listaEditarUsuarios">
                    <div class="sin-resultados">
                        🔄 Cargando usuarios...
                    </div>
                </div>

                <div id="formularioEditarUsuario"></div>

            </div>
        `;

        cargarUsuariosParaEditar();

        return;
    }
   

}





// ==========================================
// GUARDAR NUEVO USUARIO
// ==========================================

async function guardarNuevoUsuario() {

    const nombre =
        document.getElementById("nuevoNombre").value;

    const usuario =
        document.getElementById("nuevoUsuario").value;

    const password =
        document.getElementById("nuevaClave").value;

    const rol =
        document.getElementById("nuevoRol").value;

    const estado =
        document.getElementById("nuevoStatus").value;

    const mensaje =
        document.getElementById("mensajeUsuario");


    if (
        nombre === "" ||
        usuario === "" ||
        password === "" ||
        rol === "" ||
        estado === ""
    ) {

        mensaje.textContent =
            "Todos los campos son obligatorios.";

        return;
    }


    const datos = new FormData();

    datos.append("accion", "guardar");
    datos.append("nombre", nombre);
    datos.append("usuario", usuario);
    datos.append("password", password);
    datos.append("rol", rol);
    datos.append("estado", estado);


    try {

        const respuesta =
            await fetch(
                "backend/usuario.php",
                {
                    method: "POST",
                    body: datos
                }
            );

        const resultado =
            await respuesta.json();


        if (resultado.success) {

            mensaje.textContent =
                resultado.mensaje;

            document.getElementById("nuevoNombre").value = "";
            document.getElementById("nuevoUsuario").value = "";
            document.getElementById("nuevaClave").value = "";
            document.getElementById("nuevoRol").value = "";
            document.getElementById("nuevoStatus").value = "Activo";

            cargarCantidadUsuarios();

        } else {

            mensaje.textContent =
                resultado.mensaje;
        }

    } catch (error) {

        console.error(
            "Error al guardar usuario:",
            error
        );

        mensaje.textContent =
            "No se pudo conectar con el servidor.";
    }
}


// ==========================================
// CONSULTAR USUARIOS
// ==========================================

async function consultarUsuarios() {

    const campo =
        document.getElementById("buscarUsuario");

    const resultado =
        document.getElementById("resultadoUsuarios");

    if (!campo || !resultado) {
        return;
    }

    const buscar =
        campo.value.trim();


    resultado.innerHTML = `
        <div class="sin-resultados">
            🔄 Consultando usuarios...
        </div>
    `;


    try {

        const respuesta =
            await fetch(
                "backend/usuario.php?accion=consultar&buscar=" +
                encodeURIComponent(buscar)
            );

        const datos =
            await respuesta.json();


        if (!datos.success) {

            resultado.innerHTML = `
                <div class="sin-resultados">
                    ❌ ${datos.mensaje}
                </div>
            `;

            return;
        }


        mostrarTablaUsuarios(
            datos.usuarios
        );

    } catch (error) {

        console.error(
            "Error al consultar usuarios:",
            error
        );

        resultado.innerHTML = `
            <div class="sin-resultados">
                ❌ No se pudo conectar con el servidor.
            </div>
        `;
    }
}


// ==========================================
// CONSULTAR TODOS LOS USUARIOS
// ==========================================

async function consultarTodosLosUsuarios() {

    const resultado =
        document.getElementById("resultadoUsuarios");

    if (!resultado) {
        return;
    }


    resultado.innerHTML = `
        <div class="sin-resultados">
            🔄 Cargando usuarios...
        </div>
    `;


    try {

        const respuesta =
            await fetch(
                "backend/usuario.php?accion=consultar"
            );

        const datos =
            await respuesta.json();


        if (!datos.success) {

            resultado.innerHTML = `
                <div class="sin-resultados">
                    ❌ ${datos.mensaje}
                </div>
            `;

            return;
        }


        mostrarTablaUsuarios(
            datos.usuarios
        );

    } catch (error) {

        console.error(
            "Error al consultar usuarios:",
            error
        );

        resultado.innerHTML = `
            <div class="sin-resultados">
                ❌ No se pudo conectar con el servidor.
            </div>
        `;
    }
}


// ==========================================
// ESCAPAR HTML (MOSTRAR DATOS COMO TEXTO)
// ==========================================

function escaparHTML(texto) {

    const div =
        document.createElement("div");

    // textContent guarda el dato como texto, no como HTML
    div.textContent =
        texto;

    return div.innerHTML;
}


// ==========================================
// MOSTRAR TABLA DE USUARIOS
// ==========================================

function mostrarTablaUsuarios(usuarios) {

    const resultado =
        document.getElementById("resultadoUsuarios");

    if (!resultado) {
        return;
    }


    if (!usuarios || usuarios.length === 0) {

        resultado.innerHTML = `

            <div class="sin-resultados">

                🔎 No se encontraron usuarios.

            </div>

        `;

        return;
    }


    let tabla = `

        <div class="contador-usuarios">

            <strong>${usuarios.length}</strong>
            usuario(s) encontrado(s)

        </div>


        <div class="tabla-usuarios">

            <table>

                <thead>

                    <tr>

                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Usuario</th>
                        <th>Rol</th>
                        <th>Estado</th>

                    </tr>

                </thead>

                <tbody>

    `;


    usuarios.forEach(function (usuario) {

        const claseEstado =
            usuario.estado === "Activo"
                ? "estado-activo"
                : "estado-inactivo";


        tabla += `

            <tr>

                <td>
                    ${usuario.id_usuario}
                </td>

                <td>
                    ${escaparHTML(usuario.nombre)}
                </td>

                <td>
                    ${escaparHTML(usuario.usuario)}
                </td>

                <td>
                    ${escaparHTML(usuario.rol)}
                </td>

                <td>

                    <span
                        class="estado-usuario ${claseEstado}"
                    >
                        ${usuario.estado}
                    </span>

                </td>

            </tr>

        `;
    });


    tabla += `

                </tbody>

            </table>

        </div>

    `;


    resultado.innerHTML =
        tabla;
}


// ==========================================
// LIMPIAR CONSULTA
// ==========================================

function limpiarConsultaUsuarios() {

    const campo =
        document.getElementById("buscarUsuario");

    const resultado =
        document.getElementById("resultadoUsuarios");


    if (campo) {
        campo.value = "";
    }


    if (resultado) {

        resultado.innerHTML = `

            <div class="sin-resultados">

                🔎 Escriba un nombre o usuario
                para realizar una búsqueda.

            </div>

        `;
    }
}


// ==========================================
// CANTIDAD DE USUARIOS
// ==========================================

async function cargarCantidadUsuarios() {

    const elemento =
        document.getElementById("cantidadUsuarios");

    if (!elemento) {
        return;
    }


    try {

        const respuesta =
            await fetch(
                "backend/usuario.php?accion=consultar"
            );

        const datos =
            await respuesta.json();


        if (
            datos.success &&
            Array.isArray(datos.usuarios)
        ) {

            elemento.textContent =
                datos.usuarios.length;
        }

    } catch (error) {

        console.error(
            "No se pudo cargar la cantidad de usuarios:",
            error
        );
    }
}


// ==========================================
// INICIO DEL DASHBOARD
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "Dashboard iniciado correctamente."
        );


        configurarPermisos();

        mostrarUsuario();

        cargarCantidadUsuarios();

        cargarResumenInventario();

        cargarCantidadProveedores();

        cargarCantidadVentas();

        if (sesion.rol !== "Tecnico") {
            cargarCantidadClientes();
        }

        cargarCantidadCaja();

        // El Operativo no tiene acceso al módulo de compras
        if (sesion.rol !== "Operativo") {
            cargarCantidadCompras();
        }

        cargarResumenDashboard();
        


        


        // ==========================================
        // ADMINISTRADOR
        // ==========================================

        if (sesion.rol === "Administrador") {

            mostrarSeccion("inicio");
        }


        // ==========================================
        // TÉCNICO
        // ==========================================

        if (sesion.rol === "Tecnico") {

            mostrarSeccion("dashboard");
        }


        // ==========================================
        // OPERATIVO
        // ==========================================

        if (sesion.rol === "Operativo") {

            mostrarSeccion("dashboard");
        }


        // ==========================================
        // OCULTAR PANTALLA DE CARGA
        // ==========================================

        const pantallaCarga =
            document.getElementById("pantallaCarga");

        if (pantallaCarga) {

            pantallaCarga.classList.add("oculto");
        }

    }





    
);

// ==========================================
// EDITAR USUARIO
// ==========================================

async function cargarUsuariosParaEditar() {

    const lista = document.getElementById("listaEditarUsuarios");

    if (!lista) {
        return;
    }

    try {

        const respuesta = await fetch(
            "backend/usuario.php?accion=consultar"
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            lista.textContent = "❌ " + datos.mensaje;
            return;
        }

        mostrarListaParaEditar(datos.usuarios);

    } catch (error) {

        console.error("Error al cargar usuarios:", error);

        lista.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


function mostrarListaParaEditar(usuarios) {

    const lista = document.getElementById("listaEditarUsuarios");

    lista.innerHTML = "";

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    // Encabezados
    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    ["ID", "Nombre", "Usuario", "Rol", "Estado", "Acción"].forEach(
        function (titulo) {
            const th = document.createElement("th");
            th.textContent = titulo;
            filaTitulos.appendChild(th);
        }
    );

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    // Filas
    const tbody = document.createElement("tbody");

    usuarios.forEach(function (usuario) {

        const fila = document.createElement("tr");

        [
            usuario.id_usuario,
            usuario.nombre,
            usuario.usuario,
            usuario.rol,
            usuario.estado
        ].forEach(function (valor) {
            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        const tdAccion = document.createElement("td");
        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "btn-editar-usuario";
        boton.textContent = "✏️ Editar";

        boton.addEventListener("click", function () {
            abrirFormularioEditarUsuario(usuario);
        });

        tdAccion.appendChild(boton);
        fila.appendChild(tdAccion);

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    lista.appendChild(contenedor);
}


function abrirFormularioEditarUsuario(usuario) {

    const zona = document.getElementById("formularioEditarUsuario");

    zona.innerHTML = `
        <div class="formulario-usuario">

            <h3>✏️ Editando a <span id="editarTitulo"></span></h3>

            <label>Nombre completo</label>
            <input type="text" id="editarNombre">

            <label>Usuario (no se puede cambiar)</label>
            <input type="text" id="editarUsuario" disabled>

            <label>Rol</label>
            <select id="editarRol">
                <option value="Administrador">Administrador</option>
                <option value="Tecnico">Técnico</option>
                <option value="Operativo">Operativo</option>
            </select>

            <label>Estado</label>
            <select id="editarEstado">
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
            </select>

            <label>Nueva contraseña (opcional)</label>
            <input
                type="password"
                id="editarClave"
                placeholder="Déjala vacía para conservar la actual"
                autocomplete="new-password"
            >

            <button type="button" id="btnGuardarEdicionUsuario">
                💾 Guardar cambios
            </button>

            <button type="button" id="btnCancelarEdicionUsuario">
                Cancelar
            </button>

            <p id="mensajeEditarUsuario"></p>

        </div>
    `;

    // Los datos se asignan con .value / .textContent (más seguro)
    document.getElementById("editarTitulo").textContent = usuario.usuario;
    document.getElementById("editarNombre").value = usuario.nombre;
    document.getElementById("editarUsuario").value = usuario.usuario;
    document.getElementById("editarRol").value = usuario.rol;
    document.getElementById("editarEstado").value = usuario.estado;

    document
        .getElementById("btnGuardarEdicionUsuario")
        .addEventListener("click", function () {
            guardarEdicionUsuario(usuario.id_usuario);
        });

    document
        .getElementById("btnCancelarEdicionUsuario")
        .addEventListener("click", function () {
            zona.innerHTML = "";
        });

    zona.scrollIntoView({ behavior: "smooth", block: "nearest" });
}


async function guardarEdicionUsuario(idUsuario) {

    const mensaje = document.getElementById("mensajeEditarUsuario");

    const nombre = document.getElementById("editarNombre").value.trim();
    const rol = document.getElementById("editarRol").value;
    const estado = document.getElementById("editarEstado").value;
    const clave = document.getElementById("editarClave").value;

    if (nombre === "") {
        mensaje.textContent = "El nombre es obligatorio.";
        return;
    }

    const datos = new FormData();

    datos.append("accion", "editar");
    datos.append("id_usuario", idUsuario);
    datos.append("nombre", nombre);
    datos.append("rol", rol);
    datos.append("estado", estado);
    datos.append("password", clave);

    try {

        const respuesta = await fetch(
            "backend/usuario.php",
            {
                method: "POST",
                body: datos
            }
        );

        const resultado = await respuesta.json();

        mensaje.textContent = resultado.mensaje;

        if (resultado.success) {
            document.getElementById("editarClave").value = "";
            cargarUsuariosParaEditar();
        }

    } catch (error) {

        console.error("Error al editar usuario:", error);

        mensaje.textContent = "No se pudo conectar con el servidor.";
    }
}



// ==========================================
// STOCK
// ==========================================

let productosStock = [];


function mostrarStock() {

    abrirPanel("menuStock");

    cargarStock();
}


// Devuelve el estado de un producto según su stock
function estadoDeStock(producto) {

    const stock = Number(producto.stock);
    const minimo = Number(producto.stock_minimo ?? 0);

    if (stock === 0) {
        return { texto: "Agotado", clase: "estado-stock-agotado" };
    }

    if (stock <= minimo) {
        return { texto: "Stock bajo", clase: "estado-stock-bajo" };
    }

    return { texto: "Normal", clase: "estado-stock-normal" };
}


// Pide al servidor los productos activos
async function obtenerProductosActivos() {

    const respuesta = await fetch(
        "backend/producto.php?estado=Activo"
    );

    const datos = await respuesta.json();

    if (!datos.success) {
        throw new Error(datos.mensaje);
    }

    return datos.productos;
}


async function cargarStock() {

    const contenido = document.getElementById("contenidoStock");

    if (!contenido) {
        return;
    }

    contenido.innerHTML = `

        <div class="resumen-stock" id="resumenStock"></div>

        <div class="barra-consulta-usuarios">

            <input
                type="text"
                id="buscarStock"
                placeholder="Buscar por código o nombre..."
            >

            <select id="filtroStock">
                <option value="todos">Todos los productos</option>
                <option value="bajo">Solo stock bajo y agotados</option>
                <option value="agotado">Solo agotados</option>
            </select>

        </div>

        <div id="tablaStock">
            <div class="sin-resultados">
                🔄 Cargando stock...
            </div>
        </div>
    `;

    document
        .getElementById("buscarStock")
        .addEventListener("input", mostrarTablaStock);

    document
        .getElementById("filtroStock")
        .addEventListener("change", mostrarTablaStock);

    try {

        productosStock = await obtenerProductosActivos();

        mostrarResumenStock();
        mostrarTablaStock();

    } catch (error) {

        console.error("Error al cargar el stock:", error);

        document.getElementById("tablaStock").textContent =
            "❌ No se pudo cargar el stock.";
    }
}


function mostrarResumenStock() {

    const resumen = document.getElementById("resumenStock");

    resumen.innerHTML = "";

    let bajos = 0;
    let agotados = 0;
    let unidades = 0;

    productosStock.forEach(function (producto) {

        unidades += Number(producto.stock);

        const estado = estadoDeStock(producto).texto;

        if (estado === "Agotado") {
            agotados++;
        }

        if (estado === "Stock bajo") {
            bajos++;
        }
    });

    [
        ["Productos activos", productosStock.length],
        ["Unidades en existencia", unidades],
        ["Con stock bajo", bajos],
        ["Agotados", agotados]
    ].forEach(function (dato) {

        const caja = document.createElement("div");
        caja.className = "caja-resumen-stock";

        const etiqueta = document.createElement("span");
        etiqueta.textContent = dato[0];

        const valor = document.createElement("strong");
        valor.textContent = dato[1];

        caja.appendChild(etiqueta);
        caja.appendChild(valor);
        resumen.appendChild(caja);
    });
}


function mostrarTablaStock() {

    const zona = document.getElementById("tablaStock");

    const texto = document
        .getElementById("buscarStock")
        .value.toLowerCase().trim();

    const filtro = document.getElementById("filtroStock").value;

    const prioridad = { "Agotado": 0, "Stock bajo": 1, "Normal": 2 };

    const lista = productosStock
        .filter(function (producto) {

            const coincide =
                String(producto.codigo).toLowerCase().includes(texto) ||
                String(producto.nombre).toLowerCase().includes(texto);

            const estado = estadoDeStock(producto).texto;

            if (filtro === "bajo") {
                return coincide &&
                    (estado === "Stock bajo" || estado === "Agotado");
            }

            if (filtro === "agotado") {
                return coincide && estado === "Agotado";
            }

            return coincide;
        })
        .sort(function (a, b) {
            return prioridad[estadoDeStock(a).texto] -
                   prioridad[estadoDeStock(b).texto];
        });

    zona.innerHTML = "";

    if (lista.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = "🔎 No hay productos que coincidan.";

        zona.appendChild(vacio);
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    ["Código", "Producto", "Stock", "Stock mínimo", "Estado"].forEach(
        function (titulo) {
            const th = document.createElement("th");
            th.textContent = titulo;
            filaTitulos.appendChild(th);
        }
    );

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    lista.forEach(function (producto) {

        const fila = document.createElement("tr");

        [
            producto.codigo,
            producto.nombre,
            producto.stock,
            producto.stock_minimo
        ].forEach(function (valor) {
            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        const estado = estadoDeStock(producto);

        const tdEstado = document.createElement("td");
        const etiqueta = document.createElement("span");

        etiqueta.className = "estado-stock " + estado.clase;
        etiqueta.textContent = estado.texto;

        tdEstado.appendChild(etiqueta);
        fila.appendChild(tdEstado);

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    zona.appendChild(contenedor);
}



// ==========================================
// NÚMEROS DE LAS TARJETAS DE INVENTARIO
// ==========================================

function actualizarNumeroTarjeta(id, valor) {

    const elemento = document.getElementById(id);

    if (elemento) {
        elemento.textContent = valor;
    }
}


async function cargarResumenInventario() {

    try {

        const productos = await obtenerProductosActivos();

        let unidades = 0;
        let porReponer = 0;

        productos.forEach(function (producto) {

            unidades += Number(producto.stock);

            const estado = estadoDeStock(producto).texto;

            if (estado === "Stock bajo" || estado === "Agotado") {
                porReponer++;
            }
        });

        actualizarNumeroTarjeta("cantidadProductos", productos.length);
        actualizarNumeroTarjeta("cantidadStock", unidades);
        actualizarNumeroTarjeta("dashCantidadStock", porReponer);

    } catch (error) {

        console.error(
            "No se pudo cargar el resumen de inventario:",
            error
        );
    }
}



// ==========================================
// PROVEEDORES
// ==========================================






// ==========================================
// PROVEEDORES

// ==========================================

// Si no es null, el formulario está editando a ese proveedor
let proveedorEditandoId = null;


function mostrarProveedores() {

    proveedorEditandoId = null;

    abrirPanel("menuProveedores");

    armarPantallaProveedores();
}


function armarPantallaProveedores() {

    const contenido = document.getElementById("contenidoProveedores");

    if (!contenido) {
        return;
    }

    contenido.innerHTML = `

        <div class="formulario-usuario">

            <h3 id="tituloFormProveedor">➕ Registrar proveedor</h3>

            <label>Nombre del proveedor</label>
            <input type="text" id="provNombre" maxlength="100">

            <label>NIT (opcional)</label>
            <input type="text" id="provNit" maxlength="45">

            <label>Teléfono (opcional)</label>
            <input type="text" id="provTelefono" maxlength="45">

            <label>Correo electrónico (opcional)</label>
            <input type="email" id="provCorreo" maxlength="45">

            <label>Dirección (opcional)</label>
            <input type="text" id="provDireccion" maxlength="45">

            <button type="button" id="btnGuardarProveedor">
                💾 Guardar proveedor
            </button>

            <button type="button" id="btnCancelarProveedor" style="display:none">
                Cancelar
            </button>

            <p id="mensajeProveedor"></p>

        </div>

        <div class="consulta-usuarios">

            <h3>🔎 Proveedores registrados</h3>

            <div class="barra-consulta-usuarios">
                <input
                    type="text"
                    id="buscarProveedor"
                    placeholder="Buscar por nombre, NIT o teléfono..."
                >
                <select id="estadoProveedor">
                    <option value="Activo">Activos</option>
                    <option value="Inactivo">Dados de baja</option>
                </select>
            </div>

            <div id="listaProveedores"></div>

        </div>
    `;

    document
        .getElementById("btnGuardarProveedor")
        .addEventListener("click", guardarProveedor);

    document
        .getElementById("btnCancelarProveedor")
        .addEventListener("click", salirEdicionProveedor);

    document
        .getElementById("buscarProveedor")
        .addEventListener("input", cargarProveedores);

    document
        .getElementById("estadoProveedor")
        .addEventListener("change", cargarProveedores);

    cargarProveedores();
}


// Vuelve el formulario al modo "registrar"
function salirEdicionProveedor() {

    proveedorEditandoId = null;

    document.getElementById("tituloFormProveedor").textContent =
        "➕ Registrar proveedor";

    document.getElementById("btnGuardarProveedor").textContent =
        "💾 Guardar proveedor";

    document.getElementById("btnCancelarProveedor").style.display = "none";

    ["provNombre", "provNit", "provTelefono", "provCorreo", "provDireccion"]
        .forEach(function (id) {
            document.getElementById(id).value = "";
        });

    document.getElementById("mensajeProveedor").textContent = "";
}


// Llena el formulario con los datos del proveedor a editar
function editarProveedor(proveedor) {

    proveedorEditandoId = proveedor.id_proveedor;

    document.getElementById("tituloFormProveedor").textContent =
        "✏️ Editando a " + proveedor.nombre;

    document.getElementById("btnGuardarProveedor").textContent =
        "💾 Guardar cambios";

    document.getElementById("btnCancelarProveedor").style.display =
        "inline-block";

    document.getElementById("provNombre").value = proveedor.nombre || "";
    document.getElementById("provNit").value = proveedor.nit || "";
    document.getElementById("provTelefono").value = proveedor.telefono || "";
    document.getElementById("provCorreo").value = proveedor.correo || "";
    document.getElementById("provDireccion").value = proveedor.direccion || "";

    document.getElementById("mensajeProveedor").textContent = "";

    document.getElementById("tituloFormProveedor").scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


async function activarProveedor(proveedor) {

    const datos = new FormData();

    datos.append("accion", "activar");
    datos.append("id_proveedor", proveedor.id_proveedor);

    const mensaje = document.getElementById("mensajeProveedor");

    try {

        const respuesta = await fetch(
            "backend/proveedor.php",
            {
                method: "POST",
                body: datos
            }
        );

        const resultado = await respuesta.json();

        mensaje.textContent = resultado.mensaje;

        if (resultado.success) {
            cargarProveedores();
            cargarCantidadProveedores();
        }

    } catch (error) {

        console.error("Error al activar el proveedor:", error);

        mensaje.textContent = "No se pudo conectar con el servidor.";
    }
}


async function darDeBajaProveedor(proveedor) {

    const datos = new FormData();

    datos.append("accion", "baja");
    datos.append("id_proveedor", proveedor.id_proveedor);

    const mensaje = document.getElementById("mensajeProveedor");

    try {

        const respuesta = await fetch(
            "backend/proveedor.php",
            {
                method: "POST",
                body: datos
            }
        );

        const resultado = await respuesta.json();

        mensaje.textContent = resultado.mensaje;

        if (resultado.success) {

            // Si justo se estaba editando a este proveedor, se cierra la edición
            if (proveedorEditandoId === proveedor.id_proveedor) {
                salirEdicionProveedor();
                mensaje.textContent = resultado.mensaje;
            }

            cargarProveedores();
            cargarCantidadProveedores();
        }

    } catch (error) {

        console.error("Error al dar de baja el proveedor:", error);

        mensaje.textContent = "No se pudo conectar con el servidor.";
    }
}


async function guardarProveedor() {

    const mensaje = document.getElementById("mensajeProveedor");

    const nombre = document.getElementById("provNombre").value.trim();

    if (nombre === "") {
        mensaje.textContent = "El nombre del proveedor es obligatorio.";
        return;
    }

    const datos = new FormData();

    datos.append("accion", proveedorEditandoId ? "editar" : "guardar");

    if (proveedorEditandoId) {
        datos.append("id_proveedor", proveedorEditandoId);
    }

    datos.append("nombre", nombre);
    datos.append("nit", document.getElementById("provNit").value.trim());
    datos.append(
        "telefono",
        document.getElementById("provTelefono").value.trim()
    );
    datos.append(
        "correo",
        document.getElementById("provCorreo").value.trim()
    );
    datos.append(
        "direccion",
        document.getElementById("provDireccion").value.trim()
    );

    try {

        const respuesta = await fetch(
            "backend/proveedor.php",
            {
                method: "POST",
                body: datos
            }
        );

        const resultado = await respuesta.json();

        mensaje.textContent = resultado.mensaje;

        if (resultado.success) {

            const textoExito = resultado.mensaje;

            // Limpia el formulario y vuelve al modo "registrar"
            salirEdicionProveedor();

            mensaje.textContent = textoExito;

            cargarProveedores();
            cargarCantidadProveedores();
        }

    } catch (error) {

        console.error("Error al guardar proveedor:", error);

        mensaje.textContent = "No se pudo conectar con el servidor.";
    }
}


async function cargarProveedores() {

    const zona = document.getElementById("listaProveedores");

    if (!zona) {
        return;
    }

    const buscar = document.getElementById("buscarProveedor").value.trim();
    const estado = document.getElementById("estadoProveedor").value;

    try {

        const respuesta = await fetch(
            "backend/proveedor.php?accion=consultar&buscar=" +
            encodeURIComponent(buscar) +
            "&estado=" + encodeURIComponent(estado)
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            zona.textContent = "❌ " + datos.mensaje;
            return;
        }

        mostrarTablaProveedores(datos.proveedores, estado === "Inactivo");

    } catch (error) {

        console.error("Error al cargar proveedores:", error);

        zona.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


function mostrarTablaProveedores(lista, dadosDeBaja) {

    const zona = document.getElementById("listaProveedores");

    zona.innerHTML = "";

    if (lista.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = dadosDeBaja
            ? "🔎 No hay proveedores dados de baja."
            : "🔎 No hay proveedores que mostrar.";

        zona.appendChild(vacio);
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    ["Nombre", "NIT", "Teléfono", "Correo", "Dirección", "Acciones"].forEach(
        function (titulo) {
            const th = document.createElement("th");
            th.textContent = titulo;
            filaTitulos.appendChild(th);
        }
    );

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    lista.forEach(function (proveedor) {

        const fila = document.createElement("tr");

        [
            proveedor.nombre,
            proveedor.nit || "—",
            proveedor.telefono || "—",
            proveedor.correo || "—",
            proveedor.direccion || "—"
        ].forEach(function (valor) {
            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        const tdAcciones = document.createElement("td");

        // En la lista de dados de baja solo se puede activar
        if (dadosDeBaja) {

            const botonActivar = document.createElement("button");
            botonActivar.type = "button";
            botonActivar.className = "btn-editar-usuario";
            botonActivar.textContent = "✅ Activar";

            botonActivar.addEventListener("click", function () {
                activarProveedor(proveedor);
            });

            tdAcciones.appendChild(botonActivar);
            fila.appendChild(tdAcciones);
            tbody.appendChild(fila);

            return;
        }

        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.className = "btn-editar-usuario";
        botonEditar.textContent = "✏️ Editar";

        botonEditar.addEventListener("click", function () {
            editarProveedor(proveedor);
        });

        const botonBaja = document.createElement("button");
        botonBaja.type = "button";
        botonBaja.className = "btn-quitar-linea";
        botonBaja.textContent = "🚫 Dar de baja";

        // Dos clics: el primero pide confirmar
        botonBaja.addEventListener("click", function () {

            if (!botonBaja.dataset.confirmar) {

                botonBaja.dataset.confirmar = "si";
                botonBaja.textContent = "⚠ ¿Confirmar?";

                setTimeout(function () {
                    delete botonBaja.dataset.confirmar;
                    botonBaja.textContent = "🚫 Dar de baja";
                }, 4000);

                return;
            }

            darDeBajaProveedor(proveedor);
        });

        tdAcciones.appendChild(botonEditar);
        tdAcciones.appendChild(botonBaja);
        fila.appendChild(tdAcciones);

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    zona.appendChild(contenedor);
}


// Número de la tarjeta Proveedores
async function cargarCantidadProveedores() {

    try {

        const respuesta = await fetch(
            "backend/proveedor.php?accion=consultar"
        );

        const datos = await respuesta.json();

        if (datos.success) {
            actualizarNumeroTarjeta(
                "cantidadProveedores",
                datos.proveedores.length
            );
        }

    } catch (error) {

        console.error("No se pudo contar los proveedores:", error);
    }
}





// ==========================================
// COMPRAS
// Usa obtenerProductosActivos(), actualizarNumeroTarjeta()
// y cargarResumenInventario() del módulo de Stock.
// ==========================================

let lineasCompra = [];
let productosCompra = [];


function formatoQ(valor) {

    return "Q " + Number(valor).toFixed(2);
}


function mostrarMensajeCompra(texto, correcto) {

    const mensaje = document.getElementById("mensajeCompra");

    if (!mensaje) {
        return;
    }

    mensaje.textContent = texto;
    mensaje.className = correcto ? "compra-ok" : "compra-error";
}


function abrirCompras() {

    abrirPanel("menuCompras");

    armarPantallaCompras();
}


// Pide al servidor los proveedores activos
async function obtenerProveedoresActivos() {

    const respuesta = await fetch(
        "backend/proveedor.php?accion=consultar"
    );

    const datos = await respuesta.json();

    if (!datos.success) {
        throw new Error(datos.mensaje);
    }

    return datos.proveedores;
}


async function armarPantallaCompras() {

    const contenido = document.getElementById("contenidoCompras");

    if (!contenido) {
        return;
    }

    lineasCompra = [];

    contenido.innerHTML = `

        <div class="consulta-usuarios">

            <h3>➕ Registrar compra</h3>

            <label for="compraProveedor">Proveedor</label>
            <select id="compraProveedor">
                <option value="">Cargando proveedores...</option>
            </select>

            <div class="fila-agregar-compra">

                <div>
                    <label for="compraProducto">Producto</label>
                    <select id="compraProducto">
                        <option value="">Cargando productos...</option>
                    </select>
                </div>

                <div>
                    <label for="compraCantidad">Cantidad</label>
                    <input
                        type="number"
                        id="compraCantidad"
                        min="1"
                        step="1"
                        value="1"
                    >
                </div>

                <div>
                    <label for="compraPrecio">Precio unitario (Q)</label>
                    <input
                        type="number"
                        id="compraPrecio"
                        min="0.01"
                        step="0.01"
                        placeholder="0.00"
                    >
                </div>

                <button
                    type="button"
                    id="btnAgregarLinea"
                    class="btn-compra-secundario"
                >
                    ➕ Agregar
                </button>

            </div>

            <div id="lineasCompra"></div>

            <div class="total-compra">
                Total: <span id="totalCompra">Q 0.00</span>
            </div>

            <div class="acciones-compra">

                <button
                    type="button"
                    id="btnGuardarCompra"
                    class="btn-compra-primario"
                >
                    💾 Guardar compra
                </button>

                <button
                    type="button"
                    id="btnVaciarCompra"
                    class="btn-compra-secundario"
                >
                    🧹 Vaciar
                </button>

            </div>

            <p id="mensajeCompra"></p>

        </div>

        <div class="consulta-usuarios">

            <h3>📋 Compras registradas</h3>

            <div class="barra-consulta-usuarios">
                <input
                    type="text"
                    id="buscarCompra"
                    placeholder="Buscar por proveedor..."
                >
            </div>

            <div id="listaCompras"></div>

            <div id="detalleCompra"></div>

        </div>
    `;

    document
        .getElementById("compraProducto")
        .addEventListener("change", function () {

            // Al elegir un producto, sugiere su último precio de compra
            const producto = productosCompra.find(function (p) {
                return String(p.id_producto) === this.value;
            }, this);

            if (producto) {
                document.getElementById("compraPrecio").value =
                    Number(producto.precio_compra).toFixed(2);
            }
        });

    document
        .getElementById("btnAgregarLinea")
        .addEventListener("click", agregarLineaCompra);

    document
        .getElementById("btnGuardarCompra")
        .addEventListener("click", guardarCompra);

    document
        .getElementById("btnVaciarCompra")
        .addEventListener("click", function () {

            lineasCompra = [];
            mostrarLineasCompra();
            mostrarMensajeCompra("", true);
        });

    document
        .getElementById("buscarCompra")
        .addEventListener("input", cargarCompras);

    mostrarLineasCompra();
    cargarCompras();

    try {

        const resultados = await Promise.all([
            obtenerProveedoresActivos(),
            obtenerProductosActivos()
        ]);

        productosCompra = resultados[1];

        llenarSelectProveedores(resultados[0]);
        llenarSelectProductos(productosCompra);

    } catch (error) {

        console.error("Error al cargar proveedores o productos:", error);

        mostrarMensajeCompra(
            "No se pudieron cargar los proveedores o los productos.",
            false
        );
    }
}


function llenarSelectProveedores(proveedores) {

    const select = document.getElementById("compraProveedor");

    select.innerHTML = "";

    const inicial = document.createElement("option");
    inicial.value = "";
    inicial.textContent = "— Selecciona un proveedor —";
    select.appendChild(inicial);

    proveedores.forEach(function (proveedor) {

        const opcion = document.createElement("option");

        opcion.value = proveedor.id_proveedor;
        opcion.textContent = proveedor.nombre;

        select.appendChild(opcion);
    });
}


function llenarSelectProductos(productos) {

    const select = document.getElementById("compraProducto");

    select.innerHTML = "";

    const inicial = document.createElement("option");
    inicial.value = "";
    inicial.textContent = "— Selecciona un producto —";
    select.appendChild(inicial);

    productos.forEach(function (producto) {

        const opcion = document.createElement("option");

        opcion.value = producto.id_producto;
        opcion.textContent =
            producto.codigo + " - " + producto.nombre +
            " (stock: " + producto.stock + ")";

        select.appendChild(opcion);
    });
}


function agregarLineaCompra() {

    const idProducto = document.getElementById("compraProducto").value;
    const cantidad = Number(document.getElementById("compraCantidad").value);
    const precio = Number(document.getElementById("compraPrecio").value);

    if (idProducto === "") {
        mostrarMensajeCompra("Selecciona un producto.", false);
        return;
    }

    if (!Number.isInteger(cantidad) || cantidad < 1) {
        mostrarMensajeCompra(
            "La cantidad debe ser un número entero mayor que cero.",
            false
        );
        return;
    }

    if (!(precio > 0)) {
        mostrarMensajeCompra("El precio debe ser mayor que cero.", false);
        return;
    }

    const repetido = lineasCompra.some(function (linea) {
        return String(linea.id_producto) === idProducto;
    });

    if (repetido) {
        mostrarMensajeCompra(
            "Ese producto ya está en la compra. Quítalo para cambiarlo.",
            false
        );
        return;
    }

    const producto = productosCompra.find(function (p) {
        return String(p.id_producto) === idProducto;
    });

    if (!producto) {
        mostrarMensajeCompra("El producto seleccionado no es válido.", false);
        return;
    }

    lineasCompra.push({
        id_producto: Number(idProducto),
        codigo: producto.codigo,
        nombre: producto.nombre,
        cantidad: cantidad,
        precio: precio
    });

    mostrarLineasCompra();

    document.getElementById("compraProducto").value = "";
    document.getElementById("compraCantidad").value = 1;
    document.getElementById("compraPrecio").value = "";

    mostrarMensajeCompra("", true);
}


function mostrarLineasCompra() {

    const zona = document.getElementById("lineasCompra");
    const totalEtiqueta = document.getElementById("totalCompra");

    if (!zona || !totalEtiqueta) {
        return;
    }

    zona.innerHTML = "";

    if (lineasCompra.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = "Aún no hay productos en la compra.";

        zona.appendChild(vacio);
        totalEtiqueta.textContent = formatoQ(0);
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    ["Código", "Producto", "Cantidad", "Precio", "Subtotal", ""].forEach(
        function (titulo) {
            const th = document.createElement("th");
            th.textContent = titulo;
            filaTitulos.appendChild(th);
        }
    );

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    let total = 0;

    lineasCompra.forEach(function (linea, posicion) {

        const subtotal = Math.round(linea.cantidad * linea.precio * 100) / 100;

        total += subtotal;

        const fila = document.createElement("tr");

        [
            linea.codigo,
            linea.nombre,
            linea.cantidad,
            formatoQ(linea.precio),
            formatoQ(subtotal)
        ].forEach(function (valor) {

            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        const tdQuitar = document.createElement("td");
        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "btn-quitar-linea";
        boton.textContent = "✖ Quitar";

        boton.addEventListener("click", function () {

            lineasCompra.splice(posicion, 1);
            mostrarLineasCompra();
        });

        tdQuitar.appendChild(boton);
        fila.appendChild(tdQuitar);

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    zona.appendChild(contenedor);

    totalEtiqueta.textContent = formatoQ(total);
}


async function guardarCompra() {

    const idProveedor = document.getElementById("compraProveedor").value;

    if (idProveedor === "") {
        mostrarMensajeCompra("Selecciona un proveedor.", false);
        return;
    }

    if (lineasCompra.length === 0) {
        mostrarMensajeCompra(
            "Agrega al menos un producto a la compra.",
            false
        );
        return;
    }

    const boton = document.getElementById("btnGuardarCompra");

    boton.disabled = true;

    try {

        const respuesta = await fetch(
            "backend/compra.php",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    id_proveedor: Number(idProveedor),
                    items: lineasCompra.map(function (linea) {
                        return {
                            id_producto: linea.id_producto,
                            cantidad: linea.cantidad,
                            precio: linea.precio
                        };
                    })
                })
            }
        );

        const resultado = await respuesta.json();

        if (!resultado.success) {

            mostrarMensajeCompras(
                resultado.mensaje +
                (resultado.detalle ? " " + resultado.detalle : ""),
                false
            );

            if (resultado.detalle) {
                console.error("Detalle técnico:", resultado.detalle);
            }

            return;
        }

        mostrarMensajeCompra(
            "Compra registrada correctamente. Total: " +
            formatoQ(resultado.total),
            true
        );

        lineasCompra = [];
        mostrarLineasCompra();

        document.getElementById("compraProveedor").value = "";

        cargarCompras();
        cargarResumenInventario();

        // Actualiza el stock que se muestra en la lista de productos
        try {

            productosCompra = await obtenerProductosActivos();
            llenarSelectProductos(productosCompra);

        } catch (error) {

            console.error("No se pudo actualizar la lista de productos:", error);
        }

    } catch (error) {

        console.error("Error al guardar la compra:", error);

        mostrarMensajeCompra(
            "No se pudo conectar con el servidor.",
            false
        );

    } finally {

        boton.disabled = false;
    }
}


async function cargarCompras() {

    const zona = document.getElementById("listaCompras");

    if (!zona) {
        return;
    }

    const buscar = document.getElementById("buscarCompra").value.trim();

    try {

        const respuesta = await fetch(
            "backend/compra.php?accion=consultar&buscar=" +
            encodeURIComponent(buscar)
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            zona.textContent = "❌ " + datos.mensaje;
            return;
        }

        mostrarTablaCompras(datos.compras);

    } catch (error) {

        console.error("Error al cargar las compras:", error);

        zona.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


function mostrarTablaCompras(lista) {

    const zona = document.getElementById("listaCompras");

    zona.innerHTML = "";

    if (lista.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = "🔎 No hay compras registradas.";

        zona.appendChild(vacio);
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    ["N°", "Fecha", "Proveedor", "Registrada por", "Total", ""].forEach(
        function (titulo) {
            const th = document.createElement("th");
            th.textContent = titulo;
            filaTitulos.appendChild(th);
        }
    );

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    lista.forEach(function (compra) {

        const fila = document.createElement("tr");

        [
            compra.id_compra,
            String(compra.fecha).substring(0, 16),
            compra.proveedor,
            compra.usuario,
            formatoQ(compra.total)
        ].forEach(function (valor) {

            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        const tdDetalle = document.createElement("td");
        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "btn-ver-detalle";
        boton.textContent = "👁 Ver detalle";

        boton.addEventListener("click", function () {
            verDetalleCompra(compra.id_compra);
        });

        tdDetalle.appendChild(boton);
        fila.appendChild(tdDetalle);

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    zona.appendChild(contenedor);
}


async function verDetalleCompra(idCompra) {

    const zona = document.getElementById("detalleCompra");

    if (!zona) {
        return;
    }

    zona.innerHTML = "";

    try {

        const respuesta = await fetch(
            "backend/compra.php?accion=detalle&id_compra=" +
            encodeURIComponent(idCompra)
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            zona.textContent = "❌ " + datos.mensaje;
            return;
        }

        const titulo = document.createElement("h3");
        titulo.textContent = "Detalle de la compra N° " + idCompra;
        zona.appendChild(titulo);

        const contenedor = document.createElement("div");
        contenedor.className = "tabla-usuarios";

        const tabla = document.createElement("table");

        const thead = document.createElement("thead");
        const filaTitulos = document.createElement("tr");

        ["Código", "Producto", "Cantidad", "Precio unitario", "Subtotal"].forEach(
            function (texto) {
                const th = document.createElement("th");
                th.textContent = texto;
                filaTitulos.appendChild(th);
            }
        );

        thead.appendChild(filaTitulos);
        tabla.appendChild(thead);

        const tbody = document.createElement("tbody");

        datos.detalle.forEach(function (linea) {

            const fila = document.createElement("tr");

            [
                linea.codigo,
                linea.producto,
                linea.cantidad,
                formatoQ(linea.precio_unitario),
                formatoQ(linea.subtotal)
            ].forEach(function (valor) {

                const td = document.createElement("td");
                td.textContent = valor;
                fila.appendChild(td);
            });

            tbody.appendChild(fila);
        });

        tabla.appendChild(tbody);
        contenedor.appendChild(tabla);
        zona.appendChild(contenedor);

        zona.scrollIntoView({ behavior: "smooth", block: "nearest" });

    } catch (error) {

        console.error("Error al cargar el detalle:", error);

        zona.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


// Números de las tarjetas: compras registradas y compras del mes
async function cargarCantidadCompras() {

    try {

        const respuesta = await fetch(
            "backend/compra.php?accion=consultar"
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            return;
        }

        const hoy = new Date();

        const mesActual =
            hoy.getFullYear() + "-" +
            String(hoy.getMonth() + 1).padStart(2, "0");

        const delMes = datos.compras.filter(function (compra) {
            return String(compra.fecha).substring(0, 7) === mesActual;
        });

        actualizarNumeroTarjeta("cantidadCompras", datos.compras.length);
        actualizarNumeroTarjeta("dashCantidadCompras", delMes.length);

    } catch (error) {

        console.error("No se pudo contar las compras:", error);
    }
}



// ==========================================
// VENTAS
// Usa formatoQ(), obtenerProductosActivos(), actualizarNumeroTarjeta()
// y cargarResumenInventario() de los módulos de Compras y Stock.
// ==========================================

let lineasVenta = [];
let productosVenta = [];
let modoAnularVentas = false;





function mostrarMensajeVenta(texto, correcto) {

    const mensaje = document.getElementById("mensajeVenta");

    if (!mensaje) {
        return;
    }

    mensaje.textContent = texto;
    mensaje.className = correcto ? "compra-ok" : "compra-error";
}


// ==========================================
// REGISTRAR VENTA
// ==========================================

async function armarRegistroVenta() {

    const contenido = document.getElementById("contenidoVentas");

    if (!contenido) {
        return;
    }

    lineasVenta = [];

    contenido.innerHTML = `

        <div class="consulta-usuarios">

            <h3>➕ Registrar venta</h3>

            <label for="ventaCliente">Cliente</label>
            <select id="ventaCliente">
                <option value="">Cargando clientes...</option>
            </select>

            <div class="fila-agregar-compra">

                <div>
                    <label for="ventaProducto">Producto</label>
                    <select id="ventaProducto">
                        <option value="">Cargando productos...</option>
                    </select>
                </div>

                <div>
                    <label for="ventaCantidad">Cantidad</label>
                    <input
                        type="number"
                        id="ventaCantidad"
                        min="1"
                        step="1"
                        value="1"
                    >
                </div>

                <div>
                    <label for="ventaPrecio">Precio de venta (Q)</label>
                    <input
                        type="text"
                        id="ventaPrecio"
                        readonly
                        placeholder="0.00"
                    >
                </div>

                <button
                    type="button"
                    id="btnAgregarVenta"
                    class="btn-compra-secundario"
                >
                    ➕ Agregar
                </button>

            </div>

            <div id="zonaLineasVenta"></div>

            <div class="total-compra">
                Total: <span id="totalVenta">Q 0.00</span>
            </div>

            <div class="acciones-compra">

                <button
                    type="button"
                    id="btnGuardarVenta"
                    class="btn-compra-primario"
                >
                    💾 Guardar venta
                </button>

                <button
                    type="button"
                    id="btnVaciarVenta"
                    class="btn-compra-secundario"
                >
                    🧹 Vaciar
                </button>

            </div>

            <p id="mensajeVenta"></p>

            <div id="comprobanteVenta"></div>

        </div>
    `;

    document
        .getElementById("ventaProducto")
        .addEventListener("change", function () {

            const producto = productosVenta.find(function (p) {
                return String(p.id_producto) === this.value;
            }, this);

            document.getElementById("ventaPrecio").value =
                producto ? Number(producto.precio_venta).toFixed(2) : "";
        });

    document
        .getElementById("btnAgregarVenta")
        .addEventListener("click", agregarLineaVenta);

    document
        .getElementById("btnGuardarVenta")
        .addEventListener("click", guardarVenta);

    document
        .getElementById("btnVaciarVenta")
        .addEventListener("click", function () {

            lineasVenta = [];
            mostrarLineasVenta();
            mostrarMensajeVenta("", true);
        });

    mostrarLineasVenta();

    try {

        const resultados = await Promise.all([
            obtenerClientes(),
            obtenerProductosActivos()
        ]);

        productosVenta = resultados[1];

        llenarSelectClientes(resultados[0]);
        llenarSelectProductosVenta(productosVenta);

    } catch (error) {

        console.error("Error al cargar clientes o productos:", error);

        mostrarMensajeVenta(
            "No se pudieron cargar los clientes o los productos.",
            false
        );
    }
}


async function obtenerClientes() {

    const respuesta = await fetch("backend/venta.php?accion=clientes");

    const datos = await respuesta.json();

    if (!datos.success) {
        throw new Error(datos.mensaje);
    }

    return datos.clientes;
}


function llenarSelectClientes(clientes) {

    const select = document.getElementById("ventaCliente");

    select.innerHTML = "";

    const inicial = document.createElement("option");
    inicial.value = "";
    inicial.textContent = "— Selecciona un cliente —";
    select.appendChild(inicial);

    clientes.forEach(function (cliente) {

        const opcion = document.createElement("option");

        opcion.value = cliente.id_cliente;
        opcion.textContent =
            cliente.nombre + (cliente.nit ? " (NIT: " + cliente.nit + ")" : "");

        select.appendChild(opcion);

        // "Consumidor Final" queda seleccionado de entrada
        if (String(cliente.nombre).toLowerCase() === "consumidor final") {
            select.value = cliente.id_cliente;
        }
    });
}


function llenarSelectProductosVenta(productos) {

    const select = document.getElementById("ventaProducto");

    select.innerHTML = "";

    const inicial = document.createElement("option");
    inicial.value = "";
    inicial.textContent = "— Selecciona un producto —";
    select.appendChild(inicial);

    productos.forEach(function (producto) {

        const opcion = document.createElement("option");

        opcion.value = producto.id_producto;
        opcion.textContent =
            producto.codigo + " - " + producto.nombre +
            " (stock: " + producto.stock + ")";

        select.appendChild(opcion);
    });
}


function agregarLineaVenta() {

    const idProducto = document.getElementById("ventaProducto").value;
    const cantidad = Number(document.getElementById("ventaCantidad").value);

    if (idProducto === "") {
        mostrarMensajeVenta("Selecciona un producto.", false);
        return;
    }

    if (!Number.isInteger(cantidad) || cantidad < 1) {
        mostrarMensajeVenta(
            "La cantidad debe ser un número entero mayor que cero.",
            false
        );
        return;
    }

    const repetido = lineasVenta.some(function (linea) {
        return String(linea.id_producto) === idProducto;
    });

    if (repetido) {
        mostrarMensajeVenta(
            "Ese producto ya está en la venta. Quítalo para cambiarlo.",
            false
        );
        return;
    }

    const producto = productosVenta.find(function (p) {
        return String(p.id_producto) === idProducto;
    });

    if (!producto) {
        mostrarMensajeVenta("El producto seleccionado no es válido.", false);
        return;
    }

    if (cantidad > Number(producto.stock)) {
        mostrarMensajeVenta(
            "Solo hay " + producto.stock + " unidades en stock de " +
            producto.nombre + ".",
            false
        );
        return;
    }

    lineasVenta.push({
        id_producto: Number(idProducto),
        codigo: producto.codigo,
        nombre: producto.nombre,
        cantidad: cantidad,
        precio: Number(producto.precio_venta)
    });

    mostrarLineasVenta();

    document.getElementById("ventaProducto").value = "";
    document.getElementById("ventaCantidad").value = 1;
    document.getElementById("ventaPrecio").value = "";

    mostrarMensajeVenta("", true);
}


function mostrarLineasVenta() {

    const zona = document.getElementById("zonaLineasVenta");
    const totalEtiqueta = document.getElementById("totalVenta");

    if (!zona || !totalEtiqueta) {
        return;
    }

    zona.innerHTML = "";

    if (lineasVenta.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = "Aún no hay productos en la venta.";

        zona.appendChild(vacio);
        totalEtiqueta.textContent = formatoQ(0);
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    ["Código", "Producto", "Cantidad", "Precio", "Subtotal", ""].forEach(
        function (titulo) {
            const th = document.createElement("th");
            th.textContent = titulo;
            filaTitulos.appendChild(th);
        }
    );

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    let total = 0;

    lineasVenta.forEach(function (linea, posicion) {

        const subtotal = Math.round(linea.cantidad * linea.precio * 100) / 100;

        total += subtotal;

        const fila = document.createElement("tr");

        [
            linea.codigo,
            linea.nombre,
            linea.cantidad,
            formatoQ(linea.precio),
            formatoQ(subtotal)
        ].forEach(function (valor) {

            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        const tdQuitar = document.createElement("td");
        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "btn-quitar-linea";
        boton.textContent = "✖ Quitar";

        boton.addEventListener("click", function () {

            lineasVenta.splice(posicion, 1);
            mostrarLineasVenta();
        });

        tdQuitar.appendChild(boton);
        fila.appendChild(tdQuitar);

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    zona.appendChild(contenedor);

    totalEtiqueta.textContent = formatoQ(total);
}


async function guardarVenta() {

    const idCliente = document.getElementById("ventaCliente").value;

    if (idCliente === "") {
        mostrarMensajeVenta("Selecciona un cliente.", false);
        return;
    }

    if (lineasVenta.length === 0) {
        mostrarMensajeVenta("Agrega al menos un producto a la venta.", false);
        return;
    }

    const boton = document.getElementById("btnGuardarVenta");

    boton.disabled = true;

    try {

        // El precio no se envía: el servidor lo toma del producto
        const respuesta = await fetch(
            "backend/venta.php",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    accion: "guardar",
                    id_cliente: Number(idCliente),
                    items: lineasVenta.map(function (linea) {
                        return {
                            id_producto: linea.id_producto,
                            cantidad: linea.cantidad
                        };
                    })
                })
            }
        );

        const resultado = await respuesta.json();

        if (!resultado.success) {

            mostrarMensajeVenta(
                resultado.mensaje +
                (resultado.detalle ? " " + resultado.detalle : ""),
                false
            );

            return;
        }

        mostrarMensajeVenta(
            "Venta N° " + resultado.id_venta +
            " registrada correctamente. Total: " + formatoQ(resultado.total),
            true
        );

        lineasVenta = [];
        mostrarLineasVenta();

        cargarCantidadVentas();
        cargarResumenInventario();

        // Muestra el comprobante de la venta recién guardada
        mostrarComprobanteVenta(resultado.id_venta);

        // Actualiza el stock que se muestra en la lista de productos
        try {

            productosVenta = await obtenerProductosActivos();
            llenarSelectProductosVenta(productosVenta);

        } catch (error) {

            console.error("No se pudo actualizar la lista de productos:", error);
        }

    } catch (error) {

        console.error("Error al guardar la venta:", error);

        mostrarMensajeVenta("No se pudo conectar con el servidor.", false);

    } finally {

        boton.disabled = false;
    }
}


// ==========================================
// CONSULTAR Y ANULAR VENTAS
// ==========================================

function armarConsultaVentas(anular) {

    const contenido = document.getElementById("contenidoVentas");

    if (!contenido) {
        return;
    }

    modoAnularVentas = anular;

    contenido.innerHTML = `

        <div class="consulta-usuarios">

            <h3 id="tituloVentas"></h3>

            <p id="notaVentas"></p>

            <div class="barra-consulta-usuarios">
                <input
                    type="text"
                    id="buscarVenta"
                    placeholder="Buscar por cliente..."
                >
            </div>

            <p id="mensajeVenta"></p>

            <div id="listaVentas"></div>

            <div id="comprobanteVenta"></div>

        </div>
    `;

    document.getElementById("tituloVentas").textContent = anular
        ? "🚫 Anular venta"
        : "🔎 Consultar ventas";

    document.getElementById("notaVentas").textContent = anular
        ? "Solo se muestran las ventas activas. Al anular una venta, las unidades vuelven al stock."
        : "Presiona Ver para abrir el comprobante de una venta.";

    document
        .getElementById("buscarVenta")
        .addEventListener("input", cargarVentas);

    if (anular && sesion.rol !== "Administrador" && sesion.rol !== "Tecnico") {

        document.getElementById("listaVentas").textContent =
            "Solo el Administrador o el Técnico pueden anular ventas.";

        return;
    }

    cargarVentas();
}


async function cargarVentas() {

    const zona = document.getElementById("listaVentas");

    if (!zona) {
        return;
    }

    const buscar = document.getElementById("buscarVenta").value.trim();

    try {

        const respuesta = await fetch(
            "backend/venta.php?accion=consultar&buscar=" +
            encodeURIComponent(buscar)
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            zona.textContent = "❌ " + datos.mensaje;
            return;
        }

        let lista = datos.ventas;

        if (modoAnularVentas) {

            lista = lista.filter(function (venta) {
                return venta.estado === "Activa";
            });
        }

        mostrarTablaVentas(lista);

    } catch (error) {

        console.error("Error al cargar las ventas:", error);

        zona.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


function mostrarTablaVentas(lista) {

    const zona = document.getElementById("listaVentas");

    zona.innerHTML = "";

    if (lista.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = "🔎 No hay ventas que mostrar.";

        zona.appendChild(vacio);
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    ["N°", "Fecha", "Cliente", "Vendedor", "Total", "Estado", ""].forEach(
        function (titulo) {
            const th = document.createElement("th");
            th.textContent = titulo;
            filaTitulos.appendChild(th);
        }
    );

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    lista.forEach(function (venta) {

        const fila = document.createElement("tr");

        [
            venta.id_venta,
            String(venta.fecha).substring(0, 16),
            venta.cliente,
            venta.vendedor,
            formatoQ(venta.total),
            venta.estado
        ].forEach(function (valor) {

            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        const tdAcciones = document.createElement("td");

        const botonVer = document.createElement("button");

        botonVer.type = "button";
        botonVer.className = "btn-ver-detalle";
        botonVer.textContent = "👁 Ver";

        botonVer.addEventListener("click", function () {
            mostrarComprobanteVenta(venta.id_venta);
        });

        tdAcciones.appendChild(botonVer);

        if (modoAnularVentas && venta.estado === "Activa") {

            const botonAnular = document.createElement("button");

            botonAnular.type = "button";
            botonAnular.className = "btn-quitar-linea";
            botonAnular.textContent = "🚫 Anular";

            // Dos clics: el primero pide confirmar
            botonAnular.addEventListener("click", function () {

                if (!botonAnular.dataset.confirmar) {

                    botonAnular.dataset.confirmar = "si";
                    botonAnular.textContent = "⚠ ¿Confirmar?";

                    setTimeout(function () {
                        delete botonAnular.dataset.confirmar;
                        botonAnular.textContent = "🚫 Anular";
                    }, 4000);

                    return;
                }

                anularVenta(venta.id_venta);
            });

            tdAcciones.appendChild(botonAnular);
        }

        fila.appendChild(tdAcciones);

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    zona.appendChild(contenedor);
}


async function anularVenta(idVenta) {

    try {

        const respuesta = await fetch(
            "backend/venta.php",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    accion: "anular",
                    id_venta: idVenta
                })
            }
        );

        const resultado = await respuesta.json();

        mostrarMensajeVenta(
            resultado.mensaje +
            (resultado.detalle ? " " + resultado.detalle : ""),
            resultado.success
        );

        if (resultado.success) {

            cargarVentas();
            cargarCantidadVentas();
            cargarResumenInventario();

            document.getElementById("comprobanteVenta").innerHTML = "";
        }

    } catch (error) {

        console.error("Error al anular la venta:", error);

        mostrarMensajeVenta("No se pudo conectar con el servidor.", false);
    }
}


// ==========================================
// COMPROBANTE
// ==========================================

async function mostrarComprobanteVenta(idVenta) {

    const zona = document.getElementById("comprobanteVenta");

    if (!zona) {
        return;
    }

    try {

        const respuesta = await fetch(
            "backend/venta.php?accion=detalle&id_venta=" +
            encodeURIComponent(idVenta)
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            zona.textContent = "❌ " + datos.mensaje;
            return;
        }

        construirComprobante(zona, datos.venta, datos.detalle);

        zona.scrollIntoView({ behavior: "smooth", block: "nearest" });

    } catch (error) {

        console.error("Error al cargar el comprobante:", error);

        zona.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


function crearLineaTexto(etiqueta, valor) {

    const p = document.createElement("p");

    const negrita = document.createElement("strong");
    negrita.textContent = etiqueta + " ";

    p.appendChild(negrita);
    p.appendChild(document.createTextNode(valor));

    return p;
}


function construirComprobante(zona, venta, detalle) {

    zona.innerHTML = "";

    const caja = document.createElement("div");
    caja.className = "comprobante";

    const titulo = document.createElement("h3");
    titulo.textContent = "Ferretería El Constructor";
    caja.appendChild(titulo);

    const subtitulo = document.createElement("p");
    subtitulo.className = "comprobante-subtitulo";
    subtitulo.textContent = "Comprobante de venta N° " + venta.id_venta;
    caja.appendChild(subtitulo);

    if (venta.estado === "Anulada") {

        const anulada = document.createElement("p");
        anulada.className = "comprobante-anulada";
        anulada.textContent = "VENTA ANULADA";
        caja.appendChild(anulada);
    }

    caja.appendChild(
        crearLineaTexto("Fecha:", String(venta.fecha).substring(0, 16))
    );

    caja.appendChild(
        crearLineaTexto(
            "Cliente:",
            venta.cliente + (venta.nit ? " (NIT: " + venta.nit + ")" : "")
        )
    );

    caja.appendChild(crearLineaTexto("Atendió:", venta.vendedor));

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    ["Código", "Producto", "Cantidad", "Precio", "Subtotal"].forEach(
        function (texto) {
            const th = document.createElement("th");
            th.textContent = texto;
            filaTitulos.appendChild(th);
        }
    );

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    detalle.forEach(function (linea) {

        const fila = document.createElement("tr");

        [
            linea.codigo,
            linea.producto,
            linea.cantidad,
            formatoQ(linea.precio_unitario),
            formatoQ(linea.subtotal)
        ].forEach(function (valor) {

            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    caja.appendChild(contenedor);

    const total = document.createElement("p");
    total.className = "comprobante-total";
    total.textContent = "Total: " + formatoQ(venta.total);
    caja.appendChild(total);

    const acciones = document.createElement("div");
    acciones.className = "acciones-compra no-imprimir";

    const botonImprimir = document.createElement("button");
    botonImprimir.type = "button";
    botonImprimir.className = "btn-compra-primario";
    botonImprimir.textContent = "🖨 Imprimir";
    botonImprimir.addEventListener("click", function () {
        window.print();
    });

    const botonCerrar = document.createElement("button");
    botonCerrar.type = "button";
    botonCerrar.className = "btn-compra-secundario";
    botonCerrar.textContent = "Cerrar";
    botonCerrar.addEventListener("click", function () {
        zona.innerHTML = "";
    });

    acciones.appendChild(botonImprimir);
    acciones.appendChild(botonCerrar);
    caja.appendChild(acciones);

    zona.appendChild(caja);
}


// ==========================================
// NÚMEROS DE LAS TARJETAS DE VENTAS
// ==========================================

async function cargarCantidadVentas() {

    try {

        const respuesta = await fetch("backend/venta.php?accion=consultar");

        const datos = await respuesta.json();

        if (!datos.success) {
            return;
        }

        const activas = datos.ventas.filter(function (venta) {
            return venta.estado === "Activa";
        });

        const hoy = new Date(); 

        const dia =
            hoy.getFullYear() + "-" +
            String(hoy.getMonth() + 1).padStart(2, "0") + "-" +
            String(hoy.getDate()).padStart(2, "0");

        const deHoy = activas.filter(function (venta) {
            return String(venta.fecha).substring(0, 10) === dia;
        });

        actualizarNumeroTarjeta("cantidadVentas", activas.length);
        actualizarNumeroTarjeta("dashCantidadVentas", deHoy.length);

    } catch (error) {

        console.error("No se pudo contar las ventas:", error);
    }
}


// ==========================================
// REPORTES (PDF y Excel)
// (pegar al final de dashboard.js)
// Usa estadoDeStock() del módulo de Stock y la variable sesion.
// Necesita las librerías de js/lib: jsPDF, autoTable y SheetJS (xlsx).
// ==========================================


// Reemplaza la función vieja mostrarOpcionReporte
function mostrarOpcionReporte(tipo, modulo) {

    const contenedor = document.getElementById(
        tipo === "pdf" ? "contenidoPDF" : "contenidoExcel"
    );

    if (!contenedor) {
        return;
    }

    const conFechas = modulo === "ventas" || modulo === "compras";

    contenedor.innerHTML = `

        <div class="consulta-usuarios">

            <h3 id="tituloReporte-${tipo}"></h3>

            <p id="notaReporte-${tipo}"></p>

            <div class="filtros-reporte" id="filtrosReporte-${tipo}">

                <div>
                    <label for="reporteDesde-${tipo}">Desde</label>
                    <input type="date" id="reporteDesde-${tipo}">
                </div>

                <div>
                    <label for="reporteHasta-${tipo}">Hasta</label>
                    <input type="date" id="reporteHasta-${tipo}">
                </div>

            </div>

            <button
                type="button"
                id="btnReporte-${tipo}"
                class="btn-compra-primario"
            ></button>

            <p id="mensajeReporte-${tipo}"></p>

        </div>
    `;

    document.getElementById("tituloReporte-" + tipo).textContent =
        "Reporte de " + modulo + " en " + (tipo === "pdf" ? "PDF" : "Excel");

    document.getElementById("notaReporte-" + tipo).textContent = conFechas
        ? "Elige un período, o déjalo vacío para incluir todos los registros."
        : "Incluye los productos activos con su stock y su valor actual.";

    if (!conFechas) {
        document.getElementById("filtrosReporte-" + tipo).style.display = "none";
    }

    const boton = document.getElementById("btnReporte-" + tipo);

    boton.textContent =
        tipo === "pdf" ? "📄 Generar PDF" : "📊 Generar Excel";

    boton.addEventListener("click", function () {
        generarReporte(tipo, modulo);
    });
}


async function generarReporte(tipo, modulo) {

    const mensaje = document.getElementById("mensajeReporte-" + tipo);
    const boton = document.getElementById("btnReporte-" + tipo);

    function aviso(texto, correcto) {

        mensaje.textContent = texto;
        mensaje.className = correcto ? "compra-ok" : "compra-error";
    }

    if (tipo === "pdf" && !(window.jspdf && window.jspdf.jsPDF)) {

        aviso(
            "No se cargó la librería de PDF. Revisa los archivos de js/lib.",
            false
        );

        return;
    }

    if (tipo === "excel" && typeof XLSX === "undefined") {

        aviso(
            "No se cargó la librería de Excel. Revisa los archivos de js/lib.",
            false
        );

        return;
    }

    let desde = "";
    let hasta = "";

    if (modulo === "ventas" || modulo === "compras") {

        desde = document.getElementById("reporteDesde-" + tipo).value;
        hasta = document.getElementById("reporteHasta-" + tipo).value;

        if (desde && hasta && desde > hasta) {

            aviso("La fecha inicial no puede ser mayor que la final.", false);
            return;
        }
    }

    boton.disabled = true;

    aviso("Generando reporte...", true);

    try {

        const respuesta = await fetch(
            "backend/reporte.php?accion=" + modulo +
            "&desde=" + encodeURIComponent(desde) +
            "&hasta=" + encodeURIComponent(hasta)
        );

        const datos = await respuesta.json();

        if (!datos.success) {

            aviso(
                datos.mensaje + (datos.detalle ? " " + datos.detalle : ""),
                false
            );

            return;
        }

        const tabla = construirTablaReporte(modulo, datos);

        if (tabla.filas.length === 0) {

            aviso("No hay datos para generar el reporte.", false);
            return;
        }

        const filtros = { desde: desde, hasta: hasta };

        const nombre = tipo === "pdf"
            ? descargarReportePDF(tabla, filtros)
            : descargarReporteExcel(tabla, filtros);

        aviso(
            "Reporte generado: " + nombre +
            " (" + tabla.filas.length + " registros).",
            true
        );

    } catch (error) {

        console.error("Error al generar el reporte:", error);

        aviso("No se pudo generar el reporte.", false);

    } finally {

        boton.disabled = false;
    }
}


// ==========================================
// DATOS DE CADA REPORTE
// ==========================================

function construirTablaReporte(modulo, datos) {

    if (modulo === "ventas") {

        const ventas = datos.ventas;

        const activas = ventas.filter(function (venta) {
            return venta.estado === "Activa";
        });

        const totalActivas = activas.reduce(function (suma, venta) {
            return suma + Number(venta.total);
        }, 0);

        return {
            modulo: "ventas",
            titulo: "Reporte de ventas",
            hoja: "Ventas",
            horizontal: false,
            columnas: ["N°", "Fecha", "Cliente", "Vendedor", "Estado", "Total (Q)"],
            tipos: ["entero", "texto", "texto", "texto", "texto", "dinero"],
            filas: ventas.map(function (venta) {
                return [
                    Number(venta.id_venta),
                    String(venta.fecha).substring(0, 16),
                    venta.cliente,
                    venta.vendedor,
                    venta.estado,
                    Number(venta.total)
                ];
            }),
            resumen: [
                ["Ventas registradas", ventas.length, false],
                ["Ventas activas", activas.length, false],
                ["Total vendido (ventas activas)", totalActivas, true]
            ]
        };
    }

    if (modulo === "compras") {

        const compras = datos.compras;

        const totalCompras = compras.reduce(function (suma, compra) {
            return suma + Number(compra.total);
        }, 0);

        return {
            modulo: "compras",
            titulo: "Reporte de compras",
            hoja: "Compras",
            horizontal: false,
            columnas: ["N°", "Fecha", "Proveedor", "Registrada por", "Total (Q)"],
            tipos: ["entero", "texto", "texto", "texto", "dinero"],
            filas: compras.map(function (compra) {
                return [
                    Number(compra.id_compra),
                    String(compra.fecha).substring(0, 16),
                    compra.proveedor,
                    compra.usuario,
                    Number(compra.total)
                ];
            }),
            resumen: [
                ["Compras registradas", compras.length, false],
                ["Total comprado", totalCompras, true]
            ]
        };
    }

    // Inventario
    const productos = datos.inventario;

    let unidades = 0;
    let valorTotal = 0;

    const filas = productos.map(function (producto) {

        const stock = Number(producto.stock);
        const precioCompra = Number(producto.precio_compra);
        const valor = Math.round(stock * precioCompra * 100) / 100;

        unidades += stock;
        valorTotal += valor;

        return [
            producto.codigo,
            producto.nombre,
            stock,
            Number(producto.stock_minimo),
            precioCompra,
            Number(producto.precio_venta),
            valor,
            estadoDeStock(producto).texto
        ];
    });

    return {
        modulo: "inventario",
        titulo: "Reporte de inventario",
        hoja: "Inventario",
        horizontal: true,
        columnas: [
            "Código", "Producto", "Stock", "Mínimo",
            "P. compra (Q)", "P. venta (Q)", "Valor (Q)", "Estado"
        ],
        tipos: [
            "texto", "texto", "entero", "entero",
            "dinero", "dinero", "dinero", "texto"
        ],
        filas: filas,
        resumen: [
            ["Productos activos", productos.length, false],
            ["Unidades en existencia", unidades, false],
            ["Valor del inventario (a precio de compra)", valorTotal, true]
        ]
    };
}


// ==========================================
// AYUDAS DE FORMATO
// ==========================================

function dosDigitos(numero) {

    return String(numero).padStart(2, "0");
}


function soloFechaHoy() {

    const hoy = new Date();

    return hoy.getFullYear() + "-" +
        dosDigitos(hoy.getMonth() + 1) + "-" +
        dosDigitos(hoy.getDate());
}


function fechaHoraHoy() {

    const hoy = new Date();

    return soloFechaHoy() + " " +
        dosDigitos(hoy.getHours()) + ":" +
        dosDigitos(hoy.getMinutes());
}


function textoPeriodo(tabla, filtros) {

    if (tabla.modulo === "inventario") {
        return "Existencias al " + soloFechaHoy();
    }

    if (!filtros.desde && !filtros.hasta) {
        return "Período: todos los registros";
    }

    return "Período: del " + (filtros.desde || "inicio") +
        " al " + (filtros.hasta || "día de hoy");
}


function formatearDinero(valor) {

    return Number(valor).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


function formatearCelda(valor, tipo) {

    if (tipo === "dinero") {
        return formatearDinero(valor);
    }

    return String(valor);
}


// ==========================================
// PDF
// ==========================================

function descargarReportePDF(tabla, filtros) {

    const jsPDF = window.jspdf.jsPDF;

    const doc = new jsPDF({
        orientation: tabla.horizontal ? "landscape" : "portrait",
        unit: "mm",
        format: "a4"
    });

    doc.setFontSize(16);
    doc.text("Ferretería El Constructor", 14, 15);

    doc.setFontSize(12);
    doc.text(tabla.titulo, 14, 22);

    doc.setFontSize(9);
    doc.text(textoPeriodo(tabla, filtros), 14, 28);
    doc.text(
        "Generado por " + sesion.nombre + " el " + fechaHoraHoy(),
        14,
        33
    );

    const cuerpo = tabla.filas.map(function (fila) {

        return fila.map(function (valor, posicion) {
            return formatearCelda(valor, tabla.tipos[posicion]);
        });
    });

    const estilosColumnas = {};

    tabla.tipos.forEach(function (tipo, posicion) {

        if (tipo !== "texto") {
            estilosColumnas[posicion] = { halign: "right" };
        }
    });

    doc.autoTable({
        head: [tabla.columnas],
        body: cuerpo,
        startY: 38,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [20, 65, 116] },
        columnStyles: estilosColumnas,
        didParseCell: function (datos) {

            // Los títulos de las columnas numéricas también van a la derecha
            if (
                datos.section === "head" &&
                tabla.tipos[datos.column.index] !== "texto"
            ) {
                datos.cell.styles.halign = "right";
            }
        }
    });

    const ancho = doc.internal.pageSize.getWidth();
    const alto = doc.internal.pageSize.getHeight();

    let y = doc.lastAutoTable.finalY + 8;

    doc.setFontSize(10);

    tabla.resumen.forEach(function (linea) {

        if (y > alto - 15) {
            doc.addPage();
            y = 20;
        }

        doc.text(
            linea[0] + ": " +
            (linea[2] ? "Q " + formatearDinero(linea[1]) : linea[1]),
            14,
            y
        );

        y += 6;
    });

    const paginas = doc.internal.getNumberOfPages();

    doc.setFontSize(8);

    for (let i = 1; i <= paginas; i++) {

        doc.setPage(i);

        doc.text(
            "Página " + i + " de " + paginas,
            ancho - 14,
            alto - 8,
            { align: "right" }
        );
    }

    const nombre = "reporte_" + tabla.modulo + "_" + soloFechaHoy() + ".pdf";

    doc.save(nombre);

    return nombre;
}


// ==========================================
// EXCEL
// ==========================================

function descargarReporteExcel(tabla, filtros) {

    const encabezado = [
        ["Ferretería El Constructor"],
        [tabla.titulo],
        [textoPeriodo(tabla, filtros)],
        ["Generado por " + sesion.nombre + " el " + fechaHoraHoy()],
        [],
        tabla.columnas
    ];

    const resumen = tabla.resumen.map(function (linea) {
        return [linea[0], linea[1]];
    });

    const filasHoja = encabezado
        .concat(tabla.filas)
        .concat([[]])
        .concat(resumen);

    const hoja = XLSX.utils.aoa_to_sheet(filasHoja);

    // Ancho de cada columna según su contenido
    hoja["!cols"] = tabla.columnas.map(function (titulo, posicion) {

        let ancho = titulo.length;

        tabla.filas.forEach(function (fila) {

            const largo = String(fila[posicion]).length;

            if (largo > ancho) {
                ancho = largo;
            }
        });

        return { wch: ancho + 2 };
    });

    // Formato de dinero (dos decimales) en las columnas de dinero
    const primeraFila = encabezado.length;

    tabla.tipos.forEach(function (tipo, columna) {

        if (tipo !== "dinero") {
            return;
        }

        for (let i = 0; i < tabla.filas.length; i++) {

            const celda = hoja[
                XLSX.utils.encode_cell({ r: primeraFila + i, c: columna })
            ];

            if (celda) {
                celda.z = "#,##0.00";
            }
        }
    });

    const filaResumen = primeraFila + tabla.filas.length + 1;

    tabla.resumen.forEach(function (linea, posicion) {

        if (!linea[2]) {
            return;
        }

        const celda = hoja[
            XLSX.utils.encode_cell({ r: filaResumen + posicion, c: 1 })
        ];

        if (celda) {
            celda.z = "#,##0.00";
        }
    });

    const libro = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(libro, hoja, tabla.hoja);

    const nombre = "reporte_" + tabla.modulo + "_" + soloFechaHoy() + ".xlsx";

    XLSX.writeFile(libro, nombre);

    return nombre;
}



// ==========================================
// RESUMEN DEL DASHBOARD

// Usa funciones de los módulos anteriores: formato, soloFechaHoy,
// actualizarNumeroTarjeta, obtenerProductosActivos, estadoDeStock
// y obtenerClientes.
// ==========================================


// ------------------------------------------
// Ayudas para dibujar
// ------------------------------------------

function textoSubtarjeta(idTarjeta, texto) {

    const span = document.querySelector("#" + idTarjeta + " span");

    if (span) {
        span.textContent = texto;
    }
}


function crearResumenDash(zona, datos) {

    const resumen = document.createElement("div");
    resumen.className = "resumen-stock";

    datos.forEach(function (dato) {

        const caja = document.createElement("div");
        caja.className = "caja-resumen-stock";

        const etiqueta = document.createElement("span");
        etiqueta.textContent = dato[0];

        const valor = document.createElement("strong");
        valor.textContent = dato[1];

        caja.appendChild(etiqueta);
        caja.appendChild(valor);
        resumen.appendChild(caja);
    });

    zona.appendChild(resumen);
}


// Una celda puede ser un texto o un objeto { texto, clase } (etiqueta de color)
function crearTablaDash(zona, columnas, filas, textoVacio) {

    if (filas.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = textoVacio;

        zona.appendChild(vacio);
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    columnas.forEach(function (titulo) {

        const th = document.createElement("th");
        th.textContent = titulo;
        filaTitulos.appendChild(th);
    });

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    filas.forEach(function (fila) {

        const tr = document.createElement("tr");

        fila.forEach(function (valor) {

            const td = document.createElement("td");

            if (valor !== null && typeof valor === "object") {

                const etiqueta = document.createElement("span");
                etiqueta.className = "estado-stock " + valor.clase;
                etiqueta.textContent = valor.texto;

                td.appendChild(etiqueta);

            } else {

                td.textContent = valor;
            }

            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    zona.appendChild(contenedor);
}


// ------------------------------------------
// Datos del servidor
// ------------------------------------------

async function obtenerVentasDash() {

    const respuesta = await fetch("backend/venta.php?accion=consultar");

    const datos = await respuesta.json();

    if (!datos.success) {
        throw new Error(datos.mensaje);
    }

    return datos.ventas;
}


async function obtenerComprasDash() {

    const respuesta = await fetch("backend/compra.php?accion=consultar");

    const datos = await respuesta.json();

    if (!datos.success) {
        throw new Error(datos.mensaje);
    }

    return datos.compras;
}


function sumarTotales(lista) {

    return lista.reduce(function (suma, elemento) {
        return suma + Number(elemento.total);
    }, 0);
}


// ------------------------------------------
// Números de las 4 tarjetas
// ------------------------------------------

function cargarResumenDashboard() {

    resumenDashVentas();
    resumenDashStock();
    resumenDashClientes();

    // El Operativo no tiene acceso a las compras
    if (sesion.rol !== "Operativo") {
        resumenDashCompras();
    }
}


async function resumenDashVentas() {

    try {

        const ventas = await obtenerVentasDash();
        const hoy = soloFechaHoy();

        const deHoy = ventas.filter(function (venta) {
            return venta.estado === "Activa" &&
                String(venta.fecha).substring(0, 10) === hoy;
        });

        actualizarNumeroTarjeta("dashCantidadVentas", deHoy.length);

        textoSubtarjeta(
            "tarjetaDashVentas",
            "Vendido hoy: " + formatoQ(sumarTotales(deHoy))
        );

    } catch (error) {

        console.error("No se pudo actualizar las ventas del dashboard:", error);
    }
}


async function resumenDashStock() {

    try {

        const productos = await obtenerProductosActivos();

        const porReponer = productos.filter(function (producto) {
            return estadoDeStock(producto).texto !== "Normal";
        });

        actualizarNumeroTarjeta("dashCantidadStock", porReponer.length);

    } catch (error) {

        console.error("No se pudo actualizar el stock del dashboard:", error);
    }
}


async function resumenDashCompras() {

    try {

        const compras = await obtenerComprasDash();
        const mes = soloFechaHoy().substring(0, 7);

        const delMes = compras.filter(function (compra) {
            return String(compra.fecha).substring(0, 7) === mes;
        });

        actualizarNumeroTarjeta("dashCantidadCompras", delMes.length);

        textoSubtarjeta(
            "tarjetaDashCompras",
            "Comprado en el mes: " + formatoQ(sumarTotales(delMes))
        );

    } catch (error) {

        console.error("No se pudo actualizar las compras del dashboard:", error);
    }
}


async function resumenDashClientes() {

    try {

        const clientes = await obtenerClientes();

        // "Consumidor Final" es el cliente genérico, no cuenta como cliente registrado
        const registrados = clientes.filter(function (cliente) {
            return String(cliente.nombre).toLowerCase() !== "consumidor final";
        });

        actualizarNumeroTarjeta("dashCantidadClientes", registrados.length);

    } catch (error) {

        console.error("No se pudo actualizar los clientes del dashboard:", error);
    }
}


// ------------------------------------------
// Detalle de cada tarjeta (reemplaza la función vieja)
// ------------------------------------------

function cargarDetalleDashboard(id) {

    if (id === "panelDashVentas") {
        mostrarDashVentas();
    }

    if (id === "panelDashStock") {
        mostrarDashStock();
    }

    if (id === "panelDashCompras") {
        mostrarDashCompras();
    }

    if (id === "panelDashClientes") {
        mostrarDashClientes();
    }
}


async function mostrarDashVentas() {

    const zona = document.getElementById("contenidoDashVentas");

    if (!zona) {
        return;
    }

    zona.textContent = "Cargando datos...";

    try {

        const ventas = await obtenerVentasDash();
        const hoy = soloFechaHoy();

        const deHoy = ventas.filter(function (venta) {
            return String(venta.fecha).substring(0, 10) === hoy;
        });

        const activas = deHoy.filter(function (venta) {
            return venta.estado === "Activa";
        });

        zona.innerHTML = "";

        crearResumenDash(zona, [
            ["Ventas de hoy", activas.length],
            ["Total vendido hoy", formatoQ(sumarTotales(activas))],
            ["Ventas anuladas hoy", deHoy.length - activas.length]
        ]);

        crearTablaDash(
            zona,
            ["N°", "Hora", "Cliente", "Vendedor", "Total"],
            activas.map(function (venta) {
                return [
                    venta.id_venta,
                    String(venta.fecha).substring(11, 16),
                    venta.cliente,
                    venta.vendedor,
                    formatoQ(venta.total)
                ];
            }),
            "No hay ventas registradas hoy."
        );

    } catch (error) {

        console.error("Error al cargar las ventas de hoy:", error);

        zona.textContent = "❌ No se pudieron cargar las ventas.";
    }
}


async function mostrarDashStock() {

    const zona = document.getElementById("contenidoDashStock");

    if (!zona) {
        return;
    }

    zona.textContent = "Cargando datos...";

    try {

        const productos = await obtenerProductosActivos();

        const prioridad = { "Agotado": 0, "Stock bajo": 1 };

        const porReponer = productos
            .filter(function (producto) {
                return estadoDeStock(producto).texto !== "Normal";
            })
            .sort(function (a, b) {
                return prioridad[estadoDeStock(a).texto] -
                       prioridad[estadoDeStock(b).texto];
            });

        const agotados = porReponer.filter(function (producto) {
            return estadoDeStock(producto).texto === "Agotado";
        });

        zona.innerHTML = "";

        crearResumenDash(zona, [
            ["Por reponer", porReponer.length],
            ["Con stock bajo", porReponer.length - agotados.length],
            ["Agotados", agotados.length]
        ]);

        crearTablaDash(
            zona,
            ["Código", "Producto", "Stock", "Mínimo", "Estado"],
            porReponer.map(function (producto) {

                const estado = estadoDeStock(producto);

                return [
                    producto.codigo,
                    producto.nombre,
                    producto.stock,
                    producto.stock_minimo,
                    { texto: estado.texto, clase: estado.clase }
                ];
            }),
            "✅ Todos los productos tienen stock suficiente."
        );

    } catch (error) {

        console.error("Error al cargar el stock bajo:", error);

        zona.textContent = "❌ No se pudo cargar el stock.";
    }
}


async function mostrarDashCompras() {

    const zona = document.getElementById("contenidoDashCompras");

    if (!zona) {
        return;
    }

    zona.textContent = "Cargando datos...";

    try {

        const compras = await obtenerComprasDash();
        const mes = soloFechaHoy().substring(0, 7);

        const delMes = compras.filter(function (compra) {
            return String(compra.fecha).substring(0, 7) === mes;
        });

        zona.innerHTML = "";

        crearResumenDash(zona, [
            ["Compras del mes", delMes.length],
            ["Total comprado en el mes", formatoQ(sumarTotales(delMes))]
        ]);

        crearTablaDash(
            zona,
            ["N°", "Fecha", "Proveedor", "Registrada por", "Total"],
            delMes.map(function (compra) {
                return [
                    compra.id_compra,
                    String(compra.fecha).substring(0, 16),
                    compra.proveedor,
                    compra.usuario,
                    formatoQ(compra.total)
                ];
            }),
            "No hay compras registradas este mes."
        );

    } catch (error) {

        console.error("Error al cargar las compras del mes:", error);

        zona.textContent = "❌ No se pudieron cargar las compras.";
    }
}


async function mostrarDashClientes() {

    const zona = document.getElementById("contenidoDashClientes");

    if (!zona) {
        return;
    }

    zona.textContent = "Cargando datos...";

    try {

        const clientes = await obtenerClientes();

        const registrados = clientes.filter(function (cliente) {
            return String(cliente.nombre).toLowerCase() !== "consumidor final";
        });

        zona.innerHTML = "";

        crearResumenDash(zona, [
            ["Clientes registrados", registrados.length]
        ]);

        crearTablaDash(
            zona,
            ["Nombre", "NIT"],
            registrados.map(function (cliente) {
                return [cliente.nombre, cliente.nit || "—"];
            }),
            "Aún no hay clientes registrados. Las ventas sin cliente se guardan como Consumidor Final."
        );

    } catch (error) {

        console.error("Error al cargar los clientes:", error);

        zona.textContent = "❌ No se pudieron cargar los clientes.";
    }
}


// ==========================================
// CLIENTES
// (pegar al final de dashboard.js)
// Usa actualizarNumeroTarjeta() y resumenDashClientes()
// de los módulos anteriores.
// ==========================================

let modoEditarClientes = false;


// Reemplaza la función mostrarOpcionVentas del archivo de Ventas.
// Los botones de Ventas, Clientes y Caja pasan por aquí.
function mostrarOpcionVentas(modulo, opcion) {

    if (modulo === "ventas") {

        if (opcion === "registrar") {
            armarRegistroVenta();
        }

        if (opcion === "consultar") {
            armarConsultaVentas(false);
        }

        if (opcion === "anular") {
            armarConsultaVentas(true);
        }

        return;
    }

    if (modulo === "clientes") {

        mostrarOpcionClientes(opcion);

        return;
    }

    if (modulo === "caja") {

        // El cuadre de caja se conecta aquí cuando exista
        if (typeof mostrarOpcionCaja === "function") {

            mostrarOpcionCaja(opcion);

        } else {

            const contenedor = document.getElementById("contenidoCaja");

            if (contenedor) {
                contenedor.textContent = "Este módulo estará disponible pronto.";
            }
        }
    }
}


function mostrarOpcionClientes(opcion) {

    if (opcion === "ingresar") {
        armarRegistroCliente();
    }

    if (opcion === "consultar") {
        armarConsultaClientes(false);
    }

    if (opcion === "editar") {
        armarConsultaClientes(true);
    }
}


// ==========================================
// REGISTRAR
// ==========================================

function armarRegistroCliente() {

    const contenido = document.getElementById("contenidoClientes");

    if (!contenido) {
        return;
    }

    contenido.innerHTML = `

        <div class="consulta-usuarios">

            <h3>➕ Registrar cliente</h3>

            <div id="zonaFormularioCliente"></div>

        </div>
    `;

    dibujarFormularioCliente(
        document.getElementById("zonaFormularioCliente"),
        null
    );
}


// Dibuja el formulario. Con un cliente, sirve para editarlo.
function dibujarFormularioCliente(zona, cliente) {

    zona.className = "formulario-usuario";

    zona.innerHTML = `

        <h3 id="tituloFormularioCliente"></h3>

        <label for="cliNombre">Nombre completo</label>
        <input type="text" id="cliNombre" maxlength="100">

        <label for="cliNit">NIT (opcional)</label>
        <input type="text" id="cliNit" maxlength="45">

        <label for="cliTelefono">Teléfono (opcional)</label>
        <input type="text" id="cliTelefono" maxlength="45">

        <label for="cliCorreo">Correo electrónico (opcional)</label>
        <input type="email" id="cliCorreo" maxlength="45">

        <label for="cliDireccion">Dirección (opcional)</label>
        <input type="text" id="cliDireccion" maxlength="45">

        <button type="button" id="btnGuardarCliente"></button>

        <button type="button" id="btnCancelarCliente">Cancelar</button>

        <p id="mensajeCliente"></p>
    `;

    document.getElementById("tituloFormularioCliente").textContent = cliente
        ? "✏️ Editando a " + cliente.nombre
        : "";

    document.getElementById("btnGuardarCliente").textContent = cliente
        ? "💾 Guardar cambios"
        : "💾 Guardar cliente";

    if (cliente) {

        document.getElementById("cliNombre").value = cliente.nombre || "";
        document.getElementById("cliNit").value = cliente.nit || "";
        document.getElementById("cliTelefono").value = cliente.telefono || "";
        document.getElementById("cliCorreo").value = cliente.correo || "";
        document.getElementById("cliDireccion").value = cliente.direccion || "";
    }

    // Cancelar solo se ve al editar
    document.getElementById("btnCancelarCliente").style.display =
        cliente ? "inline-block" : "none";

    document
        .getElementById("btnGuardarCliente")
        .addEventListener("click", function () {
            guardarCliente(cliente ? cliente.id_cliente : null);
        });

    document
        .getElementById("btnCancelarCliente")
        .addEventListener("click", function () {

            zona.className = "";
            zona.innerHTML = "";
        });
}


async function guardarCliente(idCliente) {

    const mensaje = document.getElementById("mensajeCliente");

    const nombre = document.getElementById("cliNombre").value.trim();

    if (nombre === "") {
        mensaje.textContent = "El nombre del cliente es obligatorio.";
        return;
    }

    const datos = new FormData();

    datos.append("accion", idCliente ? "editar" : "guardar");

    if (idCliente) {
        datos.append("id_cliente", idCliente);
    }

    datos.append("nombre", nombre);
    datos.append("nit", document.getElementById("cliNit").value.trim());
    datos.append("telefono", document.getElementById("cliTelefono").value.trim());
    datos.append("correo", document.getElementById("cliCorreo").value.trim());
    datos.append("direccion", document.getElementById("cliDireccion").value.trim());

    try {

        const respuesta = await fetch(
            "backend/cliente.php",
            {
                method: "POST",
                body: datos
            }
        );

        const resultado = await respuesta.json();

        mensaje.textContent =
            resultado.mensaje +
            (resultado.detalle ? " " + resultado.detalle : "");

        if (!resultado.success) {
            return;
        }

        if (idCliente) {

            cargarClientes();

        } else {

            document.getElementById("cliNombre").value = "";
            document.getElementById("cliNit").value = "";
            document.getElementById("cliTelefono").value = "";
            document.getElementById("cliCorreo").value = "";
            document.getElementById("cliDireccion").value = "";
        }

        cargarCantidadClientes();
        resumenDashClientes();

    } catch (error) {

        console.error("Error al guardar el cliente:", error);

        mensaje.textContent = "No se pudo conectar con el servidor.";
    }
}


// ==========================================
// CONSULTAR Y EDITAR
// ==========================================

function armarConsultaClientes(editar) {

    const contenido = document.getElementById("contenidoClientes");

    if (!contenido) {
        return;
    }

    modoEditarClientes = editar;

    contenido.innerHTML = `

        <div class="consulta-usuarios">

            <h3 id="tituloClientes"></h3>

            <div class="barra-consulta-usuarios">
                <input
                    type="text"
                    id="buscarCliente"
                    placeholder="Buscar por nombre, NIT o teléfono..."
                >
            </div>

            <div id="listaClientes"></div>

            <div id="zonaFormularioCliente"></div>

        </div>
    `;

    document.getElementById("tituloClientes").textContent = editar
        ? "✏️ Editar cliente"
        : "🔎 Clientes registrados";

    document
        .getElementById("buscarCliente")
        .addEventListener("input", cargarClientes);

    cargarClientes();
}


async function cargarClientes() {

    const zona = document.getElementById("listaClientes");

    if (!zona) {
        return;
    }

    const buscar = document.getElementById("buscarCliente").value.trim();

    try {

        const respuesta = await fetch(
            "backend/cliente.php?accion=consultar&buscar=" +
            encodeURIComponent(buscar)
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            zona.textContent = "❌ " + datos.mensaje;
            return;
        }

        mostrarTablaClientes(datos.clientes);

    } catch (error) {

        console.error("Error al cargar los clientes:", error);

        zona.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


function mostrarTablaClientes(lista) {

    const zona = document.getElementById("listaClientes");

    zona.innerHTML = "";

    if (lista.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = "🔎 No hay clientes registrados.";

        zona.appendChild(vacio);
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "tabla-usuarios";

    const tabla = document.createElement("table");

    const titulos = ["Nombre", "NIT", "Teléfono", "Correo", "Dirección"];

    if (modoEditarClientes) {
        titulos.push("");
    }

    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");

    titulos.forEach(function (titulo) {

        const th = document.createElement("th");
        th.textContent = titulo;
        filaTitulos.appendChild(th);
    });

    thead.appendChild(filaTitulos);
    tabla.appendChild(thead);

    const tbody = document.createElement("tbody");

    lista.forEach(function (cliente) {

        const fila = document.createElement("tr");

        [
            cliente.nombre,
            cliente.nit || "—",
            cliente.telefono || "—",
            cliente.correo || "—",
            cliente.direccion || "—"
        ].forEach(function (valor) {

            const td = document.createElement("td");
            td.textContent = valor;
            fila.appendChild(td);
        });

        if (modoEditarClientes) {

            const tdAccion = document.createElement("td");
            const boton = document.createElement("button");

            boton.type = "button";
            boton.className = "btn-editar-usuario";
            boton.textContent = "✏️ Editar";

            boton.addEventListener("click", function () {

                const zonaFormulario =
                    document.getElementById("zonaFormularioCliente");

                dibujarFormularioCliente(zonaFormulario, cliente);

                zonaFormulario.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest"
                });
            });

            tdAccion.appendChild(boton);
            fila.appendChild(tdAccion);
        }

        tbody.appendChild(fila);
    });

    tabla.appendChild(tbody);
    contenedor.appendChild(tabla);
    zona.appendChild(contenedor);
}


// Número de la tarjeta "Clientes" de la sección Ventas
async function cargarCantidadClientes() {

    // El Técnico no tiene acceso a la administración de clientes
    if (sesion.rol === "Tecnico") {
        return;
    }

    try {

        const respuesta = await fetch(
            "backend/cliente.php?accion=consultar"
        );

        const datos = await respuesta.json();

        if (datos.success) {
            actualizarNumeroTarjeta("cantidadClientes", datos.clientes.length);
        }

    } catch (error) {

        console.error("No se pudo contar los clientes:", error);
    }
}


// ==========================================
// CUADRE DE CAJA (versión simple, sin tabla nueva)
// (pegar al final de dashboard.js)
// Usa formatoQ() y actualizarNumeroTarjeta() que ya existen.
// ==========================================

function hoyISO() {

    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");

    return d.getFullYear() + "-" + mes + "-" + dia;
}


function mostrarOpcionCaja(opcion) {

    if (opcion === "realizar") {
        armarCuadreCaja();
    }

    if (opcion === "historial") {
        armarHistorialCaja();
    }
}


function crearFilaDato(titulo, valor) {

    const p = document.createElement("p");
    const b = document.createElement("strong");

    b.textContent = titulo + ": ";
    p.appendChild(b);
    p.appendChild(document.createTextNode(valor));

    return p;
}


function armarCuadreCaja() {

    const contenido = document.getElementById("contenidoCaja");

    if (!contenido) {
        return;
    }

    contenido.innerHTML = `

        <div class="consulta-usuarios">

            <h3>🧮 Cuadre de caja</h3>

            <div class="barra-consulta-usuarios">
                <label for="cajaFecha">Fecha</label>
                <input type="date" id="cajaFecha">
            </div>

            <div id="cajaResumen"></div>

        </div>
    `;

    const campoFecha = document.getElementById("cajaFecha");

    campoFecha.value = hoyISO();
    campoFecha.max = hoyISO();

    campoFecha.addEventListener("change", cargarResumenCaja);

    cargarResumenCaja();
}


async function cargarResumenCaja() {

    const zona = document.getElementById("cajaResumen");

    if (!zona) {
        return;
    }

    const fecha = document.getElementById("cajaFecha").value;

    if (!fecha) {
        return;
    }

    try {

        const respuesta = await fetch(
            "backend/caja.php?accion=resumen&fecha=" +
            encodeURIComponent(fecha)
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            zona.textContent = "❌ " + datos.mensaje;
            return;
        }

        dibujarResumenCaja(zona, datos);

    } catch (error) {

        console.error("Error al cargar la caja:", error);

        zona.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


function dibujarResumenCaja(zona, datos) {

    const totalSistema = Number(datos.totales.total);

    zona.innerHTML = "";

    zona.appendChild(crearFilaDato(
        "Ventas realizadas", datos.totales.cantidad
    ));

    zona.appendChild(crearFilaDato(
        "Total vendido (sistema)", formatoQ(totalSistema)
    ));

    zona.appendChild(crearFilaDato(
        "Ventas anuladas",
        datos.totales.anuladas + " (" +
        formatoQ(datos.totales.total_anulado) + ", no cuentan en el total)"
    ));

    // Tabla por vendedor
    if (datos.vendedores.length > 0) {

        const contenedor = document.createElement("div");
        contenedor.className = "tabla-usuarios";

        const tabla = document.createElement("table");
        const thead = document.createElement("thead");
        const fila = document.createElement("tr");

        ["Vendedor", "Ventas", "Total"].forEach(function (t) {

            const th = document.createElement("th");
            th.textContent = t;
            fila.appendChild(th);
        });

        thead.appendChild(fila);
        tabla.appendChild(thead);

        const tbody = document.createElement("tbody");

        datos.vendedores.forEach(function (v) {

            const tr = document.createElement("tr");

            [v.vendedor, v.cantidad, formatoQ(v.total)].forEach(function (x) {

                const td = document.createElement("td");
                td.textContent = x;
                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        });

        tabla.appendChild(tbody);
        contenedor.appendChild(tabla);
        zona.appendChild(contenedor);

    } else {

        const vacio = document.createElement("div");
        vacio.className = "sin-resultados";
        vacio.textContent = "🔎 No hay ventas en esta fecha.";
        zona.appendChild(vacio);
    }

    // Comparación con el efectivo contado
    const formulario = document.createElement("div");
    formulario.className = "formulario-usuario";

    const etiqueta = document.createElement("label");
    etiqueta.setAttribute("for", "cajaContado");
    etiqueta.textContent = "Efectivo contado en caja (Q)";

    const campo = document.createElement("input");
    campo.type = "number";
    campo.id = "cajaContado";
    campo.min = "0";
    campo.step = "0.01";

    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = "🧮 Comparar";

    const resultado = document.createElement("p");
    resultado.id = "cajaResultado";

    boton.addEventListener("click", function () {

        const contado = parseFloat(campo.value);

        if (isNaN(contado) || contado < 0) {
            resultado.textContent = "Escribe el efectivo contado.";
            return;
        }

        const diferencia = Math.round((contado - totalSistema) * 100) / 100;

        if (diferencia === 0) {
            resultado.textContent = "✅ La caja cuadra perfectamente.";
        } else if (diferencia > 0) {
            resultado.textContent =
                "⚠️ Sobrante de " + formatoQ(diferencia) + ".";
        } else {
            resultado.textContent =
                "⚠️ Faltante de " + formatoQ(Math.abs(diferencia)) + ".";
        }
    });

    formulario.appendChild(etiqueta);
    formulario.appendChild(campo);
    formulario.appendChild(boton);
    formulario.appendChild(resultado);

    zona.appendChild(formulario);
}


function armarHistorialCaja() {

    const contenido = document.getElementById("contenidoCaja");

    if (!contenido) {
        return;
    }

    contenido.innerHTML = `

        <div class="consulta-usuarios">

            <h3>📋 Ventas por día (últimos 30 días)</h3>

            <div id="cajaHistorial"></div>

        </div>
    `;

    cargarHistorialCaja();
}


async function cargarHistorialCaja() {

    const zona = document.getElementById("cajaHistorial");

    try {

        const respuesta = await fetch("backend/caja.php?accion=historial");
        const datos = await respuesta.json();

        if (!datos.success) {
            zona.textContent = "❌ " + datos.mensaje;
            return;
        }

        if (datos.dias.length === 0) {

            const vacio = document.createElement("div");
            vacio.className = "sin-resultados";
            vacio.textContent = "🔎 No hay ventas en los últimos 30 días.";
            zona.appendChild(vacio);
            return;
        }

        const contenedor = document.createElement("div");
        contenedor.className = "tabla-usuarios";

        const tabla = document.createElement("table");
        const thead = document.createElement("thead");
        const fila = document.createElement("tr");

        ["Día", "Ventas", "Anuladas", "Total"].forEach(function (t) {

            const th = document.createElement("th");
            th.textContent = t;
            fila.appendChild(th);
        });

        thead.appendChild(fila);
        tabla.appendChild(thead);

        const tbody = document.createElement("tbody");

        datos.dias.forEach(function (d) {

            const tr = document.createElement("tr");

            [d.dia, d.cantidad, d.anuladas, formatoQ(d.total)].forEach(function (x) {

                const td = document.createElement("td");
                td.textContent = x;
                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        });

        tabla.appendChild(tbody);
        contenedor.appendChild(tabla);
        zona.appendChild(contenedor);

    } catch (error) {

        console.error("Error al cargar el historial:", error);

        zona.textContent = "❌ No se pudo conectar con el servidor.";
    }
}


// Número de la tarjeta "Cuadre de caja": total vendido hoy
async function cargarCantidadCaja() {

    try {

        const respuesta = await fetch(
            "backend/caja.php?accion=resumen&fecha=" + hoyISO()
        );

        const datos = await respuesta.json();

        if (datos.success) {
            actualizarNumeroTarjeta(
                "cantidadCaja",
                formatoQ(datos.totales.total)
            );
        }

    } catch (error) {

        console.error("No se pudo cargar la caja:", error);
    }
}


// ==========================================
// REGISTRO DE USUARIOS (panel principal)
// Llena el resumen (total, activos, inactivos) y la tabla.
// ==========================================

let registroUsuariosListo = false;


async function cargarRegistroUsuarios() {

    const panel = document.getElementById("registroUsuarios");

    if (!panel) {
        return;
    }

    const numeros = panel.querySelectorAll(".resumen-registro strong");
    const cuerpo = panel.querySelector(".tabla-registro tbody");
    const boton = panel.querySelector(".btn-actualizar-registro");

    if (!cuerpo) {
        return;
    }

    // Una sola vez: botón Actualizar y quitar la columna de fecha
    // (la tabla de usuarios no guarda fecha de registro)
    if (!registroUsuariosListo) {

        registroUsuariosListo = true;

        if (boton) {
            boton.addEventListener("click", cargarRegistroUsuarios);
        }

        const titulos = panel.querySelectorAll(".tabla-registro thead th");

        if (titulos.length === 6) {
            titulos[5].remove();
        }
    }

    function mensajeEnTabla(texto) {

        cuerpo.innerHTML = "";

        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = 5;
        celda.className = "registro-vacio";
        celda.textContent = texto;

        fila.appendChild(celda);
        cuerpo.appendChild(fila);
    }

    mensajeEnTabla("🔄 Cargando usuarios...");

    try {

        const respuesta = await fetch("backend/usuario.php?accion=consultar");
        const datos = await respuesta.json();

        if (!datos.success) {
            mensajeEnTabla("❌ " + datos.mensaje);
            return;
        }

        const usuarios = datos.usuarios;

        const activos = usuarios.filter(function (u) {
            return u.estado === "Activo";
        }).length;

        if (numeros.length >= 3) {
            numeros[0].textContent = usuarios.length;
            numeros[1].textContent = activos;
            numeros[2].textContent = usuarios.length - activos;
        }

        if (usuarios.length === 0) {
            mensajeEnTabla("📋 No hay registros para mostrar.");
            return;
        }

        cuerpo.innerHTML = "";

        usuarios.forEach(function (u) {

            const fila = document.createElement("tr");

            [u.id_usuario, u.nombre, u.usuario, u.rol].forEach(function (valor) {

                const td = document.createElement("td");
                td.textContent = valor;
                fila.appendChild(td);
            });

            const tdEstado = document.createElement("td");
            const marca = document.createElement("span");

            marca.className = "estado-usuario " +
                (u.estado === "Activo" ? "estado-activo" : "estado-inactivo");
            marca.textContent = u.estado;

            tdEstado.appendChild(marca);
            fila.appendChild(tdEstado);

            cuerpo.appendChild(fila);
        });

    } catch (error) {

        console.error("Error al cargar el registro de usuarios:", error);

        mensajeEnTabla("❌ No se pudo conectar con el servidor.");
    }
}