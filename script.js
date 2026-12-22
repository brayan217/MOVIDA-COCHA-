// =====================================================================
// MOVIDA COCHA — PLANTILLA BASE (ESQUELETO DEL PROYECTO)
// Todas las variables y funciones están en español y son muy sencillas.
// =====================================================================

// ---------------------------------------------------------------------
// 1. CLAVES ESTÁNDAR DE LOCALSTORAGE (ACUERDO DE LOS 4 INTEGRANTES)
// ---------------------------------------------------------------------
const CLAVE_USUARIOS = "mc_usuarios";
const CLAVE_SESION   = "mc_sesion";
const CLAVE_LOCALES  = "mc_locales";
const CLAVE_EVENTOS  = "mc_eventos";
const CLAVE_RESERVAS = "mc_reservas";
const CLAVE_RESENAS  = "mc_resenas";

// ---------------------------------------------------------------------
// 2. FUNCIONES PARA GUARDAR Y LEER EN LOCALSTORAGE
// ---------------------------------------------------------------------
function guardarDatos(clave, datos) {
  let textoJson = JSON.stringify(datos);
  localStorage.setItem(clave, textoJson);
}

function leerDatos(clave, valorPorDefecto) {
  let textoGuardado = localStorage.getItem(clave);
  if (textoGuardado === null) {
    return valorPorDefecto;
  }
  return JSON.parse(textoGuardado);
}

// Función simple para convertir una imagen a texto Base64 (para guardar en localStorage)
function leerImagenBase64(archivo, alTerminar) {
  let lector = new FileReader();
  lector.onload = function () {
    alTerminar(lector.result);
  };
  lector.readAsDataURL(archivo);
}

// Notificación simple animada con jQuery
function mostrarMensaje(texto) {
  $("#mensajeFlotante")
    .stop(true, true)
    .text(texto)
    .fadeIn(250)
    .delay(2500)
    .fadeOut(350);
}

// ---------------------------------------------------------------------
// 3. DATOS INICIALES DE EJEMPLO (SE CARGAN SOLO LA PRIMERA VEZ)
// ---------------------------------------------------------------------
function cargarDatosIniciales() {
  let usuarios = leerDatos(CLAVE_USUARIOS, []);
  if (usuarios.length === 0) {
    usuarios = [
      { nombre: "Valeria Rojas", correo: "valeria@demo.bo", clave: "123456" }
    ];
    guardarDatos(CLAVE_USUARIOS, usuarios);
  }

  let locales = leerDatos(CLAVE_LOCALES, []);
  if (locales.length === 0) {
    locales = [
      { id: 1, nombre: "Sónar Club", tipo: "Discoteca", zona: "Centro", direccion: "Av. Ayacucho #245", cover: 70, rating: 4.7, abre: 23, cierra: 7, oferta: "2x1 hasta la 01:00" },
      { id: 2, nombre: "La Muela del Diablo", tipo: "Pub", zona: "Cala Cala", direccion: "Calle San Martín #112", cover: 40, rating: 3.5, abre: 18, cierra: 5, oferta: "Happy hour 20:00 a 22:00" },
      { id: 3, nombre: "Cielo Roto Rooftop", tipo: "Bar", zona: "Recoleta", direccion: "Av. Arenales #333", cover: 50, rating: 4.2, abre: 12, cierra: 2, oferta: "Desayunos de fin de semana" },
      { id: 4, nombre: "Karaoke Tanque", tipo: "Karaoke", zona: "Zona Norte", direccion: "Av. Universitaria #555", cover: 30, rating: 4.0, abre: 20, cierra: 6, oferta: "Karaoke ilimitado los domingos" },
      { id: 5, nombre: "Bar El Local", tipo: "Bar", zona: "Centro", direccion: "Calle Ballivián #89", cover: 60, rating: 4.5, abre: 11, cierra: 3, oferta: "1x1 happy hour" },
      { id: 6, nombre: "Queru Queru", tipo: "Discoteca", zona: "Zona Norte", direccion: "Av. Kanata #222", cover: 75, rating: 4.3, abre: 22, cierra: 6, oferta: "Bebidas a mitad de precio antes de la 1:00" }
    ];
    guardarDatos(CLAVE_LOCALES, locales);
  }

  let eventos = leerDatos(CLAVE_EVENTOS, []);
  if (eventos.length === 0) {
    eventos = [
      { id: 1, titulo: "Tech House All Night", local: "Sónar Club", fecha: "Viernes 23:00", precio: 70 },
      { id: 2, titulo: "Noche de Rock en Vivo", local: "La Muela del Diablo", fecha: "Jueves 20:00", precio: 40 }
    ];
    guardarDatos(CLAVE_EVENTOS, eventos);
  }
}

// ---------------------------------------------------------------------
// 4. INICIO DE LA APLICACIÓN CON JQUERY
// ---------------------------------------------------------------------
$(document).ready(function () {

  // Cargar datos iniciales si localStorage está vacío
  cargarDatosIniciales();

  // Cambiar entre secciones al hacer clic en los botones del menú
  $(".btnMenu").on("click", function () {
    let idSeccion = $(this).data("seccion");

    $(".btnMenu").removeClass("activo");
    $(this).addClass("activo");

    $(".seccion").hide();
    $("#" + idSeccion).fadeIn(200);
  });

 

  // ===================================================================
  // ESPACIO DE TRABAJO 1: BRAYAN FLORE (Autenticación y Cuenta)
  // ===================================================================
  // Aquí se agregan las funciones de registro, login y perfil usando CLAVE_USUARIOS y CLAVE_SESION.

    function actualizarCabeceraUsuario() {
    let sesion = leerDatos(CLAVE_SESION, null);
    if (sesion !== null) {
      $("#infoUsuarioHeader").html("Hola, " + sesion.nombre + " <button id='btnCerrarSesion' class='boton'>Cerrar sesión</button>");
    } else {
      $("#infoUsuarioHeader").text("Invitado");
    }
  }
  actualizarCabeceraUsuario();

  function registrarUsuario() {
    let nombre = $("#regNombre").val().trim();
    let correo = $("#regCorreo").val().trim().toLowerCase();
    let clave = $("#regClave").val().trim();

    if (nombre === "" || correo === "" || clave === "") {
      mostrarMensaje("Completa todos los campos");
      return;
    }

    if (clave.length < 6) {
      mostrarMensaje("La contraseña debe tener mínimo 6 caracteres");
      return;
    }

    let usuarios = leerDatos(CLAVE_USUARIOS, []);
    for (let i = 0; i < usuarios.length; i++) {
      if (usuarios[i].correo === correo) {
        mostrarMensaje("Ese correo ya está registrado");
        return;
      }
    }

    usuarios.push({ nombre: nombre, correo: correo, clave: clave });
    guardarDatos(CLAVE_USUARIOS, usuarios);

    $("#regNombre").val("");
    $("#regCorreo").val("");
    $("#regClave").val("");
    mostrarMensaje("Cuenta creada. Ahora puedes ingresar");
  }

  function ingresarUsuario() {
    let correo = $("#loginCorreo").val().trim().toLowerCase();
    let clave = $("#loginClave").val().trim();
    let usuarios = leerDatos(CLAVE_USUARIOS, []);

    for (let i = 0; i < usuarios.length; i++) {
      if (usuarios[i].correo === correo && usuarios[i].clave === clave) {
        guardarDatos(CLAVE_SESION, usuarios[i]);
        actualizarCabeceraUsuario();
        mostrarMensaje("Bienvenido " + usuarios[i].nombre);
        $("#loginCorreo").val("");
        $("#loginClave").val("");
        return;
      }
    }

    mostrarMensaje("Correo o contraseña incorrectos");
  }

  $("#btnRegistrar").on("click", registrarUsuario);
  $("#btnIngresar").on("click", ingresarUsuario);

  $(document).on("click", "#btnCerrarSesion", function () {
    localStorage.removeItem(CLAVE_SESION);
    actualizarCabeceraUsuario();
    mostrarMensaje("Sesión cerrada");
  });


  // ===================================================================
  // ESPACIO DE TRABAJO 2: NESTOR MARAZA (Inicio y Directorio de Locales)
  // ===================================================================
  let tipoSeleccionado = "Todos";

  function estaAbiertoAhora(abre, cierra) {
    let horaActual = new Date().getHours();
    if (abre < cierra) {
      return horaActual >= abre && horaActual < cierra;
    } else {
      // Cierra de madrugada (ej. abre 23, cierra 5)
      return horaActual >= abre || horaActual < cierra;
    }
  }

  function mostrarLocalesBase() {
    let locales = leerDatos(CLAVE_LOCALES, []);
    $("#listaLocales").empty();

    for (let i = 0; i < locales.length; i++) {
      let local = locales[i];
      let tarjeta = `
        <div class="tarjeta local">
          <h3>${local.nombre}</h3>
          <p>${local.tipo} · Zona: ${local.zona}</p>
          <p>Cover: Bs ${local.cover}</p>
        </div>
      `;
      $("#listaLocales").append(tarjeta);
    }

    $("#contadorLocales").text("Locales encontrados: " + locales.length);
  }
  mostrarLocalesBase();

  // Función para filtrar locales mientras se escribe
  function filtrarLocales() {
    let textoBuscado = $("#buscarLocal").val().trim().toLowerCase();
    let locales = leerDatos(CLAVE_LOCALES, []);
    let resultado = [];
    for (let i = 0; i < locales.length; i++) {
      let local = locales[i];
      // Filtrar por tipo de chip
      if (tipoSeleccionado !== "Todos" && local.tipo !== tipoSeleccionado) {
        continue;
      }
      let nombre = (local.nombre + " " + local.tipo + " " + local.zona).toLowerCase();
      if (nombre.indexOf(textoBuscado) !== -1) {
        resultado.push(local);
      }
    }
    dibujarLocales(resultado);
  }

  // Función para dibujar la lista de locales
  function dibujarLocales(lista) {
    $("#listaLocales").empty();
    $("#contadorLocales").text("Locales encontrados: " + lista.length);
    if (lista.length === 0) {
      $("#sinLocales").show();
      return;
    }
    $("#sinLocales").hide();
    for (let i = 0; i < lista.length; i++) {
      let local = lista[i];
      let estado = estaAbiertoAhora(local.abre, local.cierra) ? "Abierto ahora" : "Cerrado";
      let tarjeta = `
        <div class="tarjeta local">
          <h3>${local.nombre}</h3>
          <p>${local.tipo} · Zona: ${local.zona}</p>
          <p>Cover: Bs ${local.cover} - ${estado}</p>
        </div>
      `;
      $("#listaLocales").append(tarjeta);
    }
  }

  // Conectar evento de filtrado en tiempo real
  $("#buscarLocal").on("keyup", filtrarLocales);

  // Conectar buscador rápido del Inicio
  $("#btnBuscarRapido").on("click", function () {
    let texto = $("#buscarRapido").val().trim();
    $("#buscarLocal").val(texto);
    $(".seccion").hide();
    $("#seccionLocales").fadeIn(200);
    $(".btnMenu").removeClass("activo");
    $("button[data-seccion='seccionLocales']").addClass("activo");
    filtrarLocales();
  });

  // Conectar chips de categoría
  $(".chipTipo").on("click", function () {
    $(".chipTipo").removeClass("activo");
    $(this).addClass("activo");
    tipoSeleccionado = $(this).data("tipo");
    filtrarLocales();
  });

  // ===================================================================
  // ESPACIO DE TRABAJO 3: BRAYAN MAMANI (Eventos y Reservas con Código)
  // ===================================================================
  


  // ===================================================================
  // ESPACIO DE TRABAJO 4: CRISTOPHER TABOADA VIA (Muro y Fotos Base64)
  // ===================================================================
  // Aquí se agregan las funciones de publicar reseña, estrellas, likes y leerImagenBase64();

});
