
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
  $("#comentarioResena").on("keyup input", function () {
    let cantidad = $(this).val().length;
    $("#contadorCaracteres").text(cantidad + " / 300 caracteres");
  });

  // Publicar reseña
  $("#formResena").on("submit", function (e) {
    e.preventDefault();

    let idLocal = $("#localResena").val();
    let local = $("#localResena option:selected").text();
    let comentario = $("#comentarioResena").val().trim();

    if (idLocal === "" || comentario === "") {
      mostrarMensaje("Completa todos los campos");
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
      fecha: new Date().toLocaleString()
    };

    let resenas = leerDatos(CLAVE_RESENAS, []);
    resenas.push(resena);
    guardarDatos(CLAVE_RESENAS, resenas);

    // Mostrar la nueva reseña
    let tarjeta = $("<div>").addClass("tarjeta");

    tarjeta.append($("<h3>").text(resena.nombre));
    tarjeta.append($("<p>").text(resena.local));
    tarjeta.append($("<p>").text(resena.comentario));
    tarjeta.append($("<p>").text(resena.fecha));

    $("#listaResenas").prepend(tarjeta);

    // Limpiar formulario
    $("#formResena")[0].reset();
    $("#contadorCaracteres").text("0 / 300 caracteres");

    mostrarMensaje("Reseña publicada correctamente");
  });

});
