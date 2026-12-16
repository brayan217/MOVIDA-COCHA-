// Muro comunitario - Cristopher Taboada Via

$(document).ready(function () {

  // Cargar los locales
  let locales = leerDatos(CLAVE_LOCALES, []);

  for (let i = 0; i < locales.length; i++) {
    let local = locales[i];

    $("#localResena").append(
      $("<option>").val(local.id).text(local.nombre)
    );
  }

  // Contador de caracteres
  $("#comentarioResena").on("input", function () {
    let cantidad = $(this).val().length;
    $("#contadorCaracteres").text(cantidad + " / 300 caracteres");
  });

  // Seleccionar calificacion
  let calificacion = 0;

  $("#estrellasResena span").on("click", function () {
    calificacion = Number($(this).data("valor"));

    $("#estrellasResena span").removeClass("seleccionada");

    for (let i = 0; i < calificacion; i++) {
      $("#estrellasResena span").eq(i).addClass("seleccionada");
    }

    $("#textoCalificacion").text(calificacion + " de 5 estrellas");
  });

  // Mostrar resenas guardadas
  function mostrarResenas() {

    let resenas = leerDatos(CLAVE_RESENAS, []);

    $("#listaResenas").empty();

    for (let i = 0; i < resenas.length; i++) {

      let resena = resenas[i];
      let tarjeta = $("<div>").addClass("tarjeta");

      tarjeta.append($("<h3>").text(resena.nombre));
      tarjeta.append($("<p>").text(resena.local));

      // Mostrar estrellas
      if (resena.calificacion) {
        let estrellas = "";

        for (let j = 0; j < resena.calificacion; j++) {
          estrellas += "★";
        }

        tarjeta.append(
          $("<p>").text(estrellas).addClass("estrellasPublicadas")
        );
      }

      tarjeta.append($("<p>").text(resena.comentario));
      tarjeta.append($("<p>").text(resena.fecha));

      $("#listaResenas").prepend(tarjeta);
    }
  }

  mostrarResenas();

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

    if (comentario.length > 300) {
      mostrarMensaje("El comentario supera los 300 caracteres");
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
      fecha: new Date().toLocaleString()
    };

    // Guardar resena
    let resenas = leerDatos(CLAVE_RESENAS, []);
    resenas.push(resena);

    guardarDatos(CLAVE_RESENAS, resenas);

    mostrarResenas();

    // Limpiar formulario
    $("#formResena")[0].reset();
    $("#contadorCaracteres").text("0 / 300 caracteres");

    calificacion = 0;

    $("#estrellasResena span").removeClass("seleccionada");
    $("#textoCalificacion").text("Selecciona una calificación");

    mostrarMensaje("Reseña publicada correctamente");

  });

});