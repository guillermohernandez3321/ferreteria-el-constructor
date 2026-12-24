# Ferretería El Constructor

Sistema web para administrar una ferretería: inventario, compras, ventas, clientes, cuadre de caja, usuarios y reportes.

Lo desarrollé como proyecto final individual del curso de Algoritmos de Ingeniería en Sistemas (Universidad Mariano Gálvez, Guatemala). Lo sigo mejorando como parte de mi portafolio.

## Funciones principales

- **Dashboard:** resumen de ventas, stock, compras y clientes.
- **Inventario:** productos, proveedores, compras y consulta de stock.
- **Ventas:** registro, consulta, comprobante y anulación. Al anular una venta, los productos regresan al stock.
- **Clientes:** registro, consulta y edición.
- **Caja:** resumen de ventas por día e historial.
- **Reportes:** ventas, compras e inventario en PDF y Excel.
- **Usuarios:** registro, consulta y edición, con tres roles.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Interfaz | HTML, CSS y JavaScript |
| Servidor | PHP con `mysqli` |
| Base de datos | MySQL 8 |
| Reportes | jsPDF, jsPDF-AutoTable y SheetJS |
| Entorno local | XAMPP |

## Permisos por rol

Opciones que ve cada rol en el panel. Además, el servidor revisa la sesión y el rol en cada módulo.

| Módulo | Administrador | Técnico | Operativo |
|---|:---:|:---:|:---:|
| Usuarios | ✅ | ❌ | ❌ |
| Inventario (productos, proveedores, compras y stock) | ✅ | ✅ | ❌ |
| Registrar y consultar ventas | ✅ | ❌ | ✅ |
| Anular ventas | ✅ | ❌ | ❌ |
| Clientes | ✅ | ❌ | ✅ |
| Caja | ✅ | ❌ | Solo sus ventas |
| Reportes | ✅ | ✅ | ❌ |

## Cómo funciona

El JavaScript envía las peticiones con `fetch` a los archivos PHP de `backend/`. PHP revisa la sesión y el rol, consulta MySQL y responde en formato JSON.

- Las contraseñas se guardan cifradas con `password_hash`.
- Las consultas con datos del usuario son consultas preparadas.
- Las compras, las ventas y las anulaciones usan transacciones: se guarda todo o no se guarda nada.

## Estructura

```text
├── login.html            Inicio de sesión
├── dashboard.html        Panel principal
├── producto.html         Productos
├── backend/              Archivos PHP (uno por módulo)
├── js/                   Lógica de la interfaz
│   └── lib/              Librerías para PDF y Excel
├── css/                  Estilos
└── img/                  Imágenes
```

## Instalación local

> **Nota:** el archivo de la base de datos todavía no está publicado. Se agregará una versión con datos de demostración; sin ella, el sistema no se puede ejecutar completo.

1. Instala [XAMPP](https://www.apachefriends.org/) y clona este repositorio dentro de `htdocs`:

   ```bash
   git clone https://github.com/guillermohernandez3321/ferreteria-el-constructor.git
   ```

2. Copia `backend/conexion.example.php` con el nombre `backend/conexion.php` y escribe en él tu contraseña de MySQL.
3. Crea en MySQL la base de datos `gestion_ferreteria`.
4. Enciende Apache y MySQL en XAMPP.
5. Abre `http://localhost/ferreteria-el-constructor/login.html`.

## Autor

**Edwar Guillermo Hernández Pérez**
Estudiante de Ingeniería en Sistemas · [GitHub](https://github.com/guillermohernandez3321)
