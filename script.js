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
// 2. FUNCIONES SIMPLES PARA GUARDAR Y LEER EN LOCALSTORAGE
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
      { id: 1, nombre: "Sónar Club", tipo: "Discoteca", zona: "Centro", cover: 70 },
      { id: 2, nombre: "La Muela del Diablo", tipo: "Pub", zona: "Cala Cala", cover: 40 },
      { id: 3, nombre: "Cielo Roto Rooftop", tipo: "Bar", zona: "Recoleta", cover: 50 },
      { id: 4, nombre: "Karaoke Tanque", tipo: "Karaoke", zona: "Zona Norte", cover: 30 }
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

  // Mostrar el usuario activo en la cabecera (si existe sesión guardada)
  function actualizarCabeceraUsuario() {
    let sesion = leerDatos(CLAVE_SESION, null);
    if (sesion !== null) {
      $("#infoUsuarioHeader").text("Hola, " + sesion.nombre);
    } else {
      $("#infoUsuarioHeader").text("Invitado");
    }
  }
  actualizarCabeceraUsuario();

  // ===================================================================
  // ESPACIO DE TRABAJO 1: BRAYAN FLORE (Autenticación y Cuenta)
  // ===================================================================
  // Aquí se agregan las funciones de registro, login y perfil usando CLAVE_USUARIOS y CLAVE_SESION.

    actualizarCabeceraUsuario = function () {
    let sesion = leerDatos(CLAVE_SESION, null);
    if (sesion !== null) {
      $("#infoUsuarioHeader").html("Hola, " + sesion.nombre + " <button id='btnCerrarSesion' class='boton'>Cerrar sesión</button>");
    } else {
      $("#infoUsuarioHeader").text("Invitado");
    }
  };
  actualizarCabeceraUsuario();

  function ingresarUsuario() {
    let correo = $("#loginCorreo").val();
    let clave = $("#loginClave").val();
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

  $("#btnIngresar").on("click", ingresarUsuario);

  $(document).on("click", "#btnCerrarSesion", function () {
    localStorage.removeItem(CLAVE_SESION);
    actualizarCabeceraUsuario();
    mostrarMensaje("Sesión cerrada");
  });


  // ===================================================================
  // ESPACIO DE TRABAJO 2: NESTOR MARAZA (Inicio y Directorio de Locales)
  // ===================================================================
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


  // ===================================================================
  // ESPACIO DE TRABAJO 3: BRAYAN MAMANI (Eventos y Reservas con Código)
  // ===================================================================
  function mostrarEventosBase() {
    let eventos = leerDatos(CLAVE_EVENTOS, []);
    $("#listaEventos").empty();

    for (let i = 0; i < eventos.length; i++) {
      let evento = eventos[i];
      let tarjeta = `
        <div class="tarjeta">
          <h3>${evento.titulo}</h3>
          <p>Local: ${evento.local}</p>
          <p>${evento.fecha} · Bs ${evento.precio}</p>
        </div>
      `;
      $("#listaEventos").append(tarjeta);
    }
  }
  mostrarEventosBase();


  // ===================================================================
  // ESPACIO DE TRABAJO 4: CRISTOPHER TABOADA VIA (Muro y Fotos Base64)
  // ===================================================================
  // Aquí se agregan las funciones de publicar reseña, estrellas, likes y leerImagenBase64().

});
