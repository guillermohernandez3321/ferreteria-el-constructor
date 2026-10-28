
// ==========================================
// MOSTRAR / OCULTAR CONTRASEÑA
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const boton = document.getElementById("toggle-clave");
    const campo = document.getElementById("clave");

    if (!boton || !campo) {
        console.error("No se encontró el botón o el campo de contraseña.");
        return;
    }

    boton.addEventListener("click", function () {

        if (campo.type === "password") {

            campo.type = "text";
            boton.textContent = "🙈";

            boton.setAttribute(
                "aria-label",
                "Ocultar contraseña"
            );

        } else {

            campo.type = "password";
            boton.textContent = "👁️";

            boton.setAttribute(
                "aria-label",
                "Mostrar contraseña"
            );
        }
    });
});


// ==========================================
// INICIAR SESIÓN
// ==========================================

async function iniciarSesion() {

    const usuarioIngresado =
        document.getElementById("usuario").value.trim();

    const claveIngresada =
        document.getElementById("clave").value;

    const mensaje =
        document.getElementById("mensaje");


    // ==========================================
    // VERIFICAR CAMPOS VACÍOS
    // ==========================================

    if (
        usuarioIngresado === "" ||
        claveIngresada === ""
    ) {

        mensaje.textContent =
            "Por favor completa ambos campos.";

        return;
    }


    // ==========================================
    // ENVIAR DATOS A PHP
    // ==========================================

    try {

        const respuesta = await fetch(
            "backend/login.php",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    usuario: usuarioIngresado,
                    clave: claveIngresada
                })
            }
        );


        // ==========================================
        // RESPUESTA DEL SERVIDOR
        // ==========================================

        const resultado =
            await respuesta.json();


        // ==========================================
        // LOGIN INCORRECTO
        // ==========================================

        if (!resultado.exito) {

            mensaje.textContent =
                resultado.mensaje;

            return;
        }


        // ==========================================
        // GUARDAR SESIÓN
        // ==========================================

        localStorage.setItem(
            "sesionActiva",

            JSON.stringify({

                id_usuario:
                    resultado.usuario.id_usuario,

                nombre:
                    resultado.usuario.nombre,

                usuario:
                    resultado.usuario.usuario,

                rol:
                    resultado.usuario.rol,

                estado:
                    resultado.usuario.estado
            })
        );


        // ==========================================
        // MOSTRAR PANTALLA DE CARGA
        // ==========================================

        const pantallaCarga =
            document.getElementById("pantallaCarga");

        if (pantallaCarga) {

            pantallaCarga.classList.remove("oculto");

            const titulo =
                pantallaCarga.querySelector("h2");

            const texto =
                pantallaCarga.querySelector("p");


            if (titulo) {

                titulo.textContent =
                    "Iniciando sesión...";
            }


            if (texto) {

                texto.textContent =
                    "Bienvenido al sistema";
            }
        }


        // ==========================================
        // IR AL DASHBOARD
        // ==========================================

        setTimeout(function () {

            window.location.href =
                "dashboard.html";

        }, 1000);

    } catch (error) {

        console.error("Error:", error);

        mensaje.textContent =
            "No se pudo conectar con el servidor.";
    }
}


 