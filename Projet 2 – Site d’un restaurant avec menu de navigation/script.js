// Menu mobile : ouverture et fermeture avec le bouton hamburger.
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");

menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";

    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Ouvrir le menu" : "Fermer le menu");
    navigation.classList.toggle("is-open", !isExpanded);
});

// Fermer le menu après le choix d'une rubrique.
navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navigation.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Ouvrir le menu");
    });
});

// Empêcher la sélection d'une date passée.
const dateInput = document.querySelector("#date");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

dateInput.min = localToday;

// Validation du formulaire de réservation.
const reservationForm = document.querySelector("#reservation-form");
const nameInput = document.querySelector("#name");
const guestsInput = document.querySelector("#guests");
const feedback = document.querySelector("#form-feedback");

function showFieldError(input, errorId, message) {
    const errorElement = document.querySelector(`#${errorId}`);

    errorElement.textContent = message;
    input.classList.toggle("invalid", Boolean(message));
    input.classList.toggle("valid", !message && input.value.trim() !== "");
    input.setAttribute("aria-invalid", String(Boolean(message)));
}

reservationForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const selectedDate = dateInput.value;
    const guestCount = Number(guestsInput.value);
    let isFormValid = true;

    if (name.length < 2) {
        showFieldError(nameInput, "name-error", "Veuillez saisir un nom (2 caractères minimum).");
        isFormValid = false;
    } else {
        showFieldError(nameInput, "name-error", "");
    }

    if (!selectedDate || selectedDate < localToday) {
        showFieldError(dateInput, "date-error", "Veuillez choisir une date valide.");
        isFormValid = false;
    } else {
        showFieldError(dateInput, "date-error", "");
    }

    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 8) {
        showFieldError(guestsInput, "guests-error", "Choisissez entre 1 et 8 personnes.");
        isFormValid = false;
    } else {
        showFieldError(guestsInput, "guests-error", "");
    }

    if (isFormValid) {
        feedback.textContent = `Merci ${name} ! Votre demande pour ${guestCount} personne(s) le ${selectedDate} est prête.`;
        feedback.className = "form-feedback success";
        reservationForm.reset();
        dateInput.min = localToday;
        [nameInput, dateInput, guestsInput].forEach((input) => {
            input.classList.remove("valid", "invalid");
            input.removeAttribute("aria-invalid");
        });
    } else {
        feedback.textContent = "Veuillez corriger les champs indiqués.";
        feedback.className = "form-feedback error";
    }
});
