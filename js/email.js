
document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("emailForm");

  if (!form) return;

  const notice = document.getElementById("emailNotice");
  const message = document.getElementById("mensaje");
  const counter = document.getElementById("messageCounter");
  const submitButton = form.querySelector(".email-submit");

  const fields = [
    "nombre",
    "apellido",
    "correo",
    "asunto",
    "mensaje"
  ];

  let attemptedSubmit = false;


  // Validar cada campo
  function validateField(field) {

    const input = document.getElementById(field);
    const error = input.closest(".email-field").querySelector(".field-error");

    const value = input.value.trim();

    let message = "";

    if (!value) {
      message = "Este campo es obligatorio.";
    }

    else if (field === "nombre" || field === "apellido") {
      if (value.length < 2) {
        message = "Escribe al menos 2 caracteres.";
      }
      else if (!/^[\p{L}\p{M}\s'-]+$/u.test(value)) {
        message = "Utiliza únicamente letras.";
      }
    }

    else if (field === "correo") {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!emailPattern.test(value)) {
        message = "Escribe un correo electrónico válido.";
      }
    }

    else if (field === "asunto") {
      if (value.length < 3) {
        message = "El asunto debe tener al menos 3 caracteres.";
      }
    }

    else if (field === "mensaje") {
      if (value.length < 10) {
        message = "El mensaje debe tener al menos 10 caracteres.";
      }
    }

    input.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");

    error.textContent = message;

    return !message;
  }


  // Limpiar mensajes
  function clearNotice() {
    notice.textContent = "";
    notice.className = "email-form-notice";
  }


  // Validación progresiva
  fields.forEach((field) => {

    const input = document.getElementById(field);

    input.addEventListener("blur", () => {
      if (attemptedSubmit || input.value.trim()) {
        validateField(field);
      }
    });

    input.addEventListener("input", () => {

      if (field === "mensaje") {
        counter.textContent = `${input.value.length} / 1500`;
      }

      if (attemptedSubmit) {
        validateField(field);
      }

      clearNotice();

    });

  });


  // Envío del formulario
  form.addEventListener("submit", (event) => {

    event.preventDefault();

    attemptedSubmit = true;

    const honeypot = document.getElementById("website");

    if (honeypot.value.trim()) return;

    let isValid = true;

    fields.forEach((field) => {
      if (!validateField(field)) {
        isValid = false;
      }
    });

    if (!isValid) {

      const firstInvalid = form.querySelector(".invalid");

      if (firstInvalid) {
        firstInvalid.focus();
      }

      notice.textContent = "Revisa los campos señalados antes de continuar.";
      notice.className = "email-form-notice visible error";

      return;
    }

    notice.textContent =
      "El formulario está validado. La conexión para enviar mensajes se habilitará cuando configuremos el backend.";

    notice.className = "email-form-notice visible info";

  });

});
