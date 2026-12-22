// =====================================================================
// CREAR MI LOCAL - CRUD PARA DUEÑOS (archivo nuevo)
// Permite al dueño crear, ver, editar y eliminar sus propios locales.
// El local creado aparece en la pestaña Locales y en el selector de
// locales del formulario "Publicar mi evento".
// No modifica script.js ni eventos-reservas.js.
// =====================================================================

$(document).ready(function () {

  // Foto actual del local (Base64) mientras se crea o edita
  let fotoActual = "";

  // Achica la imagen y la convierte a Base64 para guardarla
  function comprimirImagenLocal(archivo, alTerminar) {
    let lector = new FileReader();

    lector.onload = function (ev) {
      let imagen = new Image();

      imagen.onload = function () {
        let maximo = 800;
        let ancho = imagen.width;
        let alto = imagen.height;

        if (ancho > alto && ancho > maximo) {
          alto = Math.round(alto * maximo / ancho);
          ancho = maximo;
        } else if (alto >= ancho && alto > maximo) {
          ancho = Math.round(ancho * maximo / alto);
          alto = maximo;
        }

        let lienzo = document.createElement("canvas");
        lienzo.width = ancho;
        lienzo.height = alto;
        lienzo.getContext("2d").drawImage(imagen, 0, 0, ancho, alto);
        alTerminar(lienzo.toDataURL("image/jpeg", 0.75));
      };

      imagen.src = ev.target.result;
    };

    lector.readAsDataURL(archivo);
  }

  // Convierte texto a HTML seguro para mostrarlo en las tarjetas
  function escaparTexto(texto) {
    return String(texto === undefined || texto === null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Sesión activa
  function sesionActual() {
    return leerDatos(CLAVE_SESION, null);
  }

  // Revisa si la sesión es de dueño
  function esDuenoActual() {
    if (typeof esDueno === "function") return esDueno();
    let sesion = sesionActual();
    return sesion !== null && sesion.rol === "dueno";
  }

  // Muestra la sección solo a los dueños
  function actualizarVistaLocal() {
    if (esDuenoActual()) {
      $("#cajaCrearLocal").removeClass("oculto");
      pintarMisLocales();
    } else {
      $("#cajaCrearLocal").addClass("oculto");
    }
  }

  // Dibuja la lista de locales del dueño (leer)
  function pintarMisLocales() {
    let sesion = sesionActual();
    let contenedor = $("#misLocales");
    if (sesion === null) {
      contenedor.empty();
      return;
    }

    let locales = leerDatos(CLAVE_LOCALES, []);
    let mios = [];
    for (let i = 0; i < locales.length; i++) {
      if (locales[i].correoDueno === sesion.correo) {
        mios.push(locales[i]);
      }
    }

    if (mios.length === 0) {
      contenedor.html('<p class="vacio">Aún no creaste ningún local.</p>');
      return;
    }

    let html = "";
    for (let i = 0; i < mios.length; i++) {
      let local = mios[i];
      html +=
        '<div class="tarjeta local">' +
          '<h3>' + escaparTexto(local.nombre) + '</h3>' +
          '<p>' + escaparTexto(local.tipo) + ' · Zona: ' + escaparTexto(local.zona) + '</p>' +
          '<p>Cover: Bs ' + escaparTexto(local.cover) + '</p>' +
          '<button type="button" class="boton btnEditarLocal" data-id="' + escaparTexto(local.id) + '">Editar</button>' +
          '<button type="button" class="boton btnEliminarLocal" data-id="' + escaparTexto(local.id) + '">Eliminar</button>' +
        '</div>';
    }
    contenedor.html(html);
  }

  // Vuelve a llenar los selectores de locales (eventos y reservas de mesa)
  function actualizarSelectsDeLocales() {
    let locales = leerDatos(CLAVE_LOCALES, []);
    let html = '<option value="">Selecciona</option>';

    for (let i = 0; i < locales.length; i++) {
      let nombre = escaparTexto(locales[i].nombre);
      html += '<option value="' + nombre + '">' + nombre + '</option>';
    }

    $("#eventoLocal, #mesaLocal").each(function () {
      let select = $(this);
      let valorActual = select.val();
      select.html(html);

      // Mantener la selección anterior si ese local todavía existe
      let existe = false;
      select.find("option").each(function () {
        if (this.value === valorActual) existe = true;
      });
      if (existe) select.val(valorActual);
    });
  }

  // Vuelve a dibujar la pestaña Locales con los filtros actuales
  function redibujarLocales() {
    let chipActivo = $(".chipTipo.activo");
    if (chipActivo.length > 0) {
      chipActivo.trigger("click");
    } else {
      $(".chipTipo[data-tipo='Todos']").trigger("click");
    }
  }

  function actualizarListasDeLocales() {
    pintarMisLocales();
    actualizarSelectsDeLocales();
    redibujarLocales();
  }

  // Dejar el formulario listo para crear otra vez
  function limpiarFormularioLocal() {
    document.getElementById("formLocal").reset();
    fotoActual = "";
    $("#vistaPreviaLocal").hide().attr("src", "");
    $("#localEditandoId").val("");
    $("#tituloFormLocal").text("Crear mi local");
    $("#btnGuardarLocal").text("Crear local");
    $("#btnCancelarEdicionLocal").addClass("oculto");
    $("#localError").text("");
  }

  // Elegir imagen del local y mostrar vista previa
  $("#localFoto").on("change", function () {
    let archivo = this.files[0];
    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      $("#localError").text("La imagen debe ser un archivo de imagen.");
      $(this).val("");
      return;
    }

    comprimirImagenLocal(archivo, function (base64) {
      fotoActual = base64;
      $("#vistaPreviaLocal").attr("src", base64).show();
      $("#localError").text("");
    });
  });

  // Crear o actualizar local (guardar)
  $("#formLocal").on("submit", function (e) {
    e.preventDefault();

    if (!esDuenoActual()) {
      $("#localError").text("Solo los dueños pueden crear locales.");
      return;
    }

    let sesion = sesionActual();
    let idEditando = $("#localEditandoId").val();
    let nombre = $("#localNombre").val().trim();
    let tipo = $("#localTipo").val();
    let zona = $("#localZona").val();
    let direccion = $("#localDireccion").val().trim();
    let cover = Number($("#localCover").val());
    let rating = Number($("#localRating").val());
    let abre = Number($("#localAbre").val());
    let cierra = Number($("#localCierra").val());
    let oferta = $("#localOferta").val().trim();

    if (nombre.length < 2) {
      $("#localError").text("Escribe un nombre de al menos 2 letras.");
      return;
    }
    if (direccion === "") {
      $("#localError").text("Escribe la dirección del local.");
      return;
    }
    if (isNaN(cover) || cover < 0) {
      $("#localError").text("El cover debe ser un número mayor o igual a 0.");
      return;
    }
    if (isNaN(rating) || rating < 0 || rating > 5) {
      $("#localError").text("La calificación debe estar entre 0 y 5.");
      return;
    }
    if (isNaN(abre) || abre < 0 || abre > 23 || isNaN(cierra) || cierra < 0 || cierra > 23) {
      $("#localError").text("Las horas de apertura y cierre deben estar entre 0 y 23.");
      return;
    }

    let locales = leerDatos(CLAVE_LOCALES, []);

    // No permitir dos locales con el mismo nombre
    for (let i = 0; i < locales.length; i++) {
      if (String(locales[i].id) !== String(idEditando) &&
          String(locales[i].nombre).toLowerCase() === nombre.toLowerCase()) {
        $("#localError").text("Ya existe un local con ese nombre.");
        return;
      }
    }

    $("#localError").text("");

    // Editar local existente (solo si es del dueño)
    if (idEditando !== "") {
      let encontrado = false;
      for (let i = 0; i < locales.length; i++) {
        if (String(locales[i].id) === String(idEditando) &&
            locales[i].correoDueno === sesion.correo) {
          locales[i].nombre = nombre;
          locales[i].tipo = tipo;
          locales[i].zona = zona;
          locales[i].direccion = direccion;
          locales[i].cover = cover;
          locales[i].rating = rating;
          locales[i].abre = abre;
          locales[i].cierra = cierra;
          locales[i].oferta = oferta;
          locales[i].foto = fotoActual;
          encontrado = true;
          break;
        }
      }

      if (!encontrado) {
        $("#localError").text("No se encontró el local para editar.");
        return;
      }

      guardarDatos(CLAVE_LOCALES, locales);
      limpiarFormularioLocal();
      actualizarListasDeLocales();
      mostrarMensaje("Local actualizado correctamente");
      return;
    }

    // Crear local nuevo
    let nuevoLocal = {
      id: Date.now(),
      nombre: nombre,
      tipo: tipo,
      zona: zona,
      direccion: direccion,
      cover: cover,
      rating: rating,
      abre: abre,
      cierra: cierra,
      oferta: oferta,
      foto: fotoActual,
      correoDueno: sesion.correo,
      nombreDueno: sesion.nombre
    };

    locales.push(nuevoLocal);
    guardarDatos(CLAVE_LOCALES, locales);

    limpiarFormularioLocal();
    actualizarListasDeLocales();

    // Dejar el local nuevo seleccionado en "Publicar mi evento"
    $("#eventoLocal").val(nombre);

    mostrarMensaje("Local creado correctamente. Ya aparece en Locales.");
  });

  // Cargar datos del local en el formulario para editarlo
  $(document).on("click", ".btnEditarLocal", function () {
    if (!esDuenoActual()) return;

    let id = $(this).data("id");
    let sesion = sesionActual();
    let locales = leerDatos(CLAVE_LOCALES, []);
    let local = null;

    for (let i = 0; i < locales.length; i++) {
      if (String(locales[i].id) === String(id) &&
          locales[i].correoDueno === sesion.correo) {
        local = locales[i];
        break;
      }
    }
    if (local === null) return;

    $("#localEditandoId").val(local.id);
    $("#localNombre").val(local.nombre);
    $("#localTipo").val(local.tipo);
    $("#localZona").val(local.zona);
    $("#localDireccion").val(local.direccion);
    $("#localCover").val(local.cover);
    $("#localRating").val(local.rating);
    $("#localAbre").val(local.abre);
    $("#localCierra").val(local.cierra);
    $("#localOferta").val(local.oferta || "");
    fotoActual = local.foto || "";
    if (fotoActual !== "") {
      $("#vistaPreviaLocal").attr("src", fotoActual).show();
    } else {
      $("#vistaPreviaLocal").hide().attr("src", "");
    }
    $("#localError").text("");
    $("#tituloFormLocal").text("Editar mi local");
    $("#btnGuardarLocal").text("Guardar cambios");
    $("#btnCancelarEdicionLocal").removeClass("oculto");

    document.getElementById("cajaCrearLocal").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Cancelar edición
  $("#btnCancelarEdicionLocal").on("click", function () {
    limpiarFormularioLocal();
  });

  // Eliminar local (solo si es del dueño)
  $(document).on("click", ".btnEliminarLocal", function () {
    if (!esDuenoActual()) return;

    let id = $(this).data("id");
    let sesion = sesionActual();
    if (!window.confirm("¿Eliminar este local?")) return;

    let locales = leerDatos(CLAVE_LOCALES, []);
    let restantes = [];

    for (let i = 0; i < locales.length; i++) {
      let esMio = String(locales[i].id) === String(id) &&
                  locales[i].correoDueno === sesion.correo;
      if (!esMio) {
        restantes.push(locales[i]);
      }
    }

    guardarDatos(CLAVE_LOCALES, restantes);
    limpiarFormularioLocal();
    actualizarListasDeLocales();
    mostrarMensaje("Local eliminado");
  });

  // Aplicar al cargar y al cambiar de sección o de sesión
  actualizarVistaLocal();

  $(".btnMenu").on("click", actualizarVistaLocal);

  $(document).on("click", "#btnIngresar", function () {
    setTimeout(actualizarVistaLocal, 150);
  });

  $(document).on("click", "#btnCerrarSesion", function () {
    setTimeout(actualizarVistaLocal, 150);
  });

  $(document).on("click", "#btnRegistrarCodigo", function () {
    setTimeout(actualizarVistaLocal, 150);
  });

});
