// Muro comunitario - Cristopher Taboada Via

$(document).ready(function () {
  // Icono SVG de estrella
  const ICONO_ESTRELLA = `
  <svg class="icono" viewBox="0 0 20 20"
    fill="currentColor" aria-hidden="true">
    <path d="M10 1.6l2.47 5.26 5.78.72-4.26 3.97 1.13 5.72L10 14.5l-5.12 2.77 1.13-5.72L1.75 7.58l5.78-.72L10 1.6z"></path>
  </svg>
`;
  // Icono de corazon
  const ICONO_CORAZON = `
  <svg class="icono" viewBox="0 0 24 24"
    fill="none" stroke="currentColor"
    stroke-width="1.8" aria-hidden="true">
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.9 8.5 8.8-8.5a5.5 5.5 0 0 0 0-7.8z"></path>
  </svg>
`;

  // Icono de papelera
  const ICONO_PAPELERA = `
  <svg class="icono" viewBox="0 0 24 24"
    fill="none" stroke="currentColor"
    stroke-width="1.8" aria-hidden="true">
    <path d="M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7M14 10v7"></path>
  </svg>
`;

  // Icono de ubicacion
  const ICONO_UBICACION = `
  <svg class="icono" viewBox="0 0 24 24"
    fill="none" stroke="currentColor"
    stroke-width="1.8" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
`;

  // Cargar los locales
  let locales = leerDatos(CLAVE_LOCALES, []);

  for (let i = 0; i < locales.length; i++) {
    let local = locales[i];

    $("#localResena").append(
      $("<option>").val(local.id).text(local.nombre)
    );
    $("#filtroMuroLocal").append(
      $("<option>").val(local.id).text(local.nombre)
    );
  }

  // Contador de caracteres
  $("#comentarioResena").on("input", function () {
    let cantidad = $(this).val().length;
    $("#contadorCaracteres").text(cantidad + " / 420 caracteres");
  });
  // Seleccionar calificacion
  let calificacion = 0;

  $("#estrellasResena .btnEstrella").html(ICONO_ESTRELLA);
  $("#estrellasResena svg").addClass("iconoGrande");
  $("#estrellasResena .btnEstrella").on("click", function () {

    calificacion = Number($(this).data("valor"));

    $("#estrellasResena .btnEstrella").removeClass("estrellaActiva");

    for (let i = 0; i < calificacion; i++) {
      $("#estrellasResena .btnEstrella").eq(i).addClass("estrellaActiva");
    }

    $("#textoCalificacion").text(calificacion + " de 5 estrellas");

  });

  // Fotografia seleccionada
  let fotoActualBase64 = null;
  let fotoProcesando = false;

  // Validar fotografia y mostrar vista previa
  $("#fotoResena").on("change", function () {

    let campo = this;
    let archivo = campo.files[0];

    fotoActualBase64 = null;
    fotoProcesando = false;

    $("#vistaPreviaFoto").hide().removeAttr("src");
    $("#btnPublicarResena").prop("disabled", false);

    if (!archivo) {
      return;
    }

    if (!archivo.type.startsWith("image/")) {
      mostrarMensaje("Selecciona un archivo de imagen");
      $(this).val("");
      return;
    }

    fotoProcesando = true;
    $("#btnPublicarResena").prop("disabled", true);

    comprimirImagen(archivo, function (base64) {

      if (campo.files[0] !== archivo) {
        return;
      }

      fotoProcesando = false;
      $("#btnPublicarResena").prop("disabled", false);

      if (!base64) {
        mostrarMensaje("No se pudo procesar la imagen");
        campo.value = "";
        return;
      }

      fotoActualBase64 = base64;

      $("#vistaPreviaFoto").attr("src", base64).show();

    });

  });

  // Comprimir fotografia mediante Canvas
  function comprimirImagen(archivo, alTerminar) {

    let lector = new FileReader();

    lector.onload = function (e) {

      let imagen = new Image();

      imagen.onload = function () {

        let canvas = document.createElement("canvas");
        let contexto = canvas.getContext("2d");

        let ancho = imagen.width;
        let alto = imagen.height;
        let maximo = 600;

        // Reducir dimensiones proporcionalmente
        if (ancho > maximo || alto > maximo) {

          let escala = maximo / Math.max(ancho, alto);

          ancho = Math.max(1, Math.round(ancho * escala));
          alto = Math.max(1, Math.round(alto * escala));
        }

        canvas.width = ancho;
        canvas.height = alto;

        // Dibujar la imagen reducida
        contexto.drawImage(imagen, 0, 0, ancho, alto);

        // Convertir imagen a Base64
        let base64 = canvas.toDataURL("image/jpeg", 0.7);

        alTerminar(base64);
      };

      imagen.onerror = function () {
        alTerminar(null);
      };

      imagen.src = e.target.result;
    };

    lector.onerror = function () {
      alTerminar(null);
    };

    lector.readAsDataURL(archivo);
  }

  // Mostrar resenas guardadas
  function mostrarResenas() {

    let resenas = leerDatos(CLAVE_RESENAS, []);
    let filtro = $("#filtroMuroLocal").val();
    let sesion = leerDatos(CLAVE_SESION, null);

    $("#listaResenas").empty();

    for (let i = 0; i < resenas.length; i++) {

      let resena = resenas[i];

      // Filtrar por local
      if (filtro !== "" && Number(filtro) !== resena.idLocal) {
        continue;
      }
      let tarjeta = $("<div>").addClass("tarjeta");

      tarjeta.append($("<h3>").text(resena.nombre));
      tarjeta.append(
        $("<p>")
          .append(ICONO_UBICACION)
          .append($("<span>").text(" " + resena.local))
      );

      // Mostrar estrellas
      if (resena.calificacion) {

        let estrellas = "";

        for (let j = 0; j < resena.calificacion; j++) {
          estrellas += ICONO_ESTRELLA;
        }

        tarjeta.append(
          $("<p>").html(estrellas).addClass("estrellasPublicadas")
        );
      }

      tarjeta.append($("<p>").text(resena.comentario));

      // Mostrar fotografia de la resena
      if (resena.foto) {

        tarjeta.append(
          $("<img>")
            .attr("src", resena.foto)
            .attr("alt", "Fotografía de la reseña")
            .addClass("fotoPublicada")
        );
      }

      tarjeta.append($("<p>").text(resena.fecha));
      // Boton de me gusta
      let botonLike = $("<button>")
        .attr("type", "button")
        .addClass("boton btnLikeResena")
        .data("id", resena.id)
        .append(ICONO_CORAZON)
        .append($("<span>").text(" Me gusta (" + (resena.likes || 0) + ")"));

      botonLike.toggleClass("likeActivo", resena.meGusta === true);

      tarjeta.append(botonLike);

      // Eliminar solamente las resenas propias
      if (sesion && sesion.correo && resena.correo === sesion.correo) {

        let botonEliminar = $("<button>")
          .attr("type", "button")
          .addClass("boton btnEliminarResena")
          .data("id", resena.id)
          .append(ICONO_PAPELERA)
          .append(" Eliminar");
        tarjeta.append(botonEliminar);
      }

      $("#listaResenas").prepend(tarjeta);
    }
  }

  mostrarResenas();

  // Actualizar muro al entrar a la seccion
  $(".btnMenu[data-seccion='seccionMuro']").on("click", function () {
    mostrarResenas();
  });

  // Cambiar filtro de resenas
  $("#filtroMuroLocal").on("change", function () {
    mostrarResenas();
  });

  // Dar o quitar me gusta
  $("#listaResenas").on("click", ".btnLikeResena", function () {

    let id = $(this).data("id");
    let resenas = leerDatos(CLAVE_RESENAS, []);

    for (let i = 0; i < resenas.length; i++) {

      if (resenas[i].id === id) {

        if (resenas[i].meGusta) {
          resenas[i].likes = Math.max(0, (resenas[i].likes || 0) - 1);
          resenas[i].meGusta = false;
        } else {
          resenas[i].likes = (resenas[i].likes || 0) + 1;
          resenas[i].meGusta = true;
        }

        break;
      }
    }

    guardarDatos(CLAVE_RESENAS, resenas);
    mostrarResenas();

  });

  // Eliminar resena
  $("#listaResenas").on("click", ".btnEliminarResena", function () {

    let id = $(this).data("id");
    let tarjeta = $(this).closest(".tarjeta");
    let sesion = leerDatos(CLAVE_SESION, null);
    let resenas = leerDatos(CLAVE_RESENAS, []);

    for (let i = 0; i < resenas.length; i++) {

      if (resenas[i].id === id) {

        // Verificar que la resena pertenezca al usuario
        if (!sesion || !sesion.correo || resenas[i].correo !== sesion.correo) {
          mostrarMensaje("No puedes eliminar esta reseña");
          return;
        }

        if (confirm("¿Deseas eliminar esta reseña?")) {

          resenas.splice(i, 1);
          guardarDatos(CLAVE_RESENAS, resenas);

          tarjeta.slideUp(300, function () {
            mostrarResenas();
          });

          mostrarMensaje("Reseña eliminada correctamente");
        }

        break;
      }
    }

  });

  // Publicar resena
  $("#formResena").on("submit", function (e) {

    e.preventDefault();

    let idLocal = $("#localResena").val();
    let local = $("#localResena option:selected").text();
    let comentario = $("#comentarioResena").val().trim();

    if (idLocal === "" || comentario === "" || calificacion === 0) {
      mostrarMensaje("Completa todos los campos");
      return;
    }

    if (comentario.length < 5) {
      mostrarMensaje("Escribe al menos 5 caracteres");
      return;
    }

    if (comentario.length > 420) {
      mostrarMensaje("El comentario supera los 420 caracteres");
      return;
    }

    if (fotoProcesando) {
      mostrarMensaje("Espera a que se procese la fotografia");
      return;
    }

    let sesion = leerDatos(CLAVE_SESION, null);

    let resena = {
      id: Date.now(),
      idLocal: Number(idLocal),
      local: local,
      nombre: sesion ? sesion.nombre : "Invitado",
      correo: sesion ? sesion.correo : null,
      comentario: comentario,
      calificacion: calificacion,
      foto: fotoActualBase64,
      likes: 0,
      meGusta: false,
      fecha: new Date().toLocaleString()
    };

    // Guardar resena
    let resenas = leerDatos(CLAVE_RESENAS, []);
    resenas.push(resena);

    try {
      guardarDatos(CLAVE_RESENAS, resenas);
    } catch (error) {
      mostrarMensaje("No hay espacio para guardar la reseña");
      return;
    }

    mostrarResenas();

    // Limpiar formulario
    $("#formResena")[0].reset();
    $("#contadorCaracteres").text("0 / 420 caracteres");

    calificacion = 0;
    fotoActualBase64 = null;

    $("#vistaPreviaFoto").hide().removeAttr("src");
    $("#estrellasResena .btnEstrella").removeClass("estrellaActiva");
    $("#textoCalificacion").text("Selecciona una calificación");

    mostrarMensaje("Reseña publicada correctamente");

  });

});