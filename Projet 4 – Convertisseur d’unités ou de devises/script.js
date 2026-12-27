"use strict";

/**
 * Données de conversion :
 * - Pour longueur, masse et devises : chaque unité possède un facteur vers l'unité de référence.
 * - Pour la température : les conversions utilisent des formules spécifiques.
 */
const CONVERSION_DATA = {
    longueur: {
        label: "Longueur",
        units: {
            m: { name: "Mètre (m)", factor: 1 },
            km: { name: "Kilomètre (km)", factor: 1000 },
            cm: { name: "Centimètre (cm)", factor: 0.01 },
            mm: { name: "Millimètre (mm)", factor: 0.001 },
            mi: { name: "Mile (mi)", factor: 1609.344 },
            ft: { name: "Pied (ft)", factor: 0.3048 },
            in: { name: "Pouce (in)", factor: 0.0254 }
        },
        defaults: ["km", "m"]
    },
    masse: {
        label: "Masse",
        units: {
            kg: { name: "Kilogramme (kg)", factor: 1 },
            g: { name: "Gramme (g)", factor: 0.001 },
            mg: { name: "Milligramme (mg)", factor: 0.000001 },
            t: { name: "Tonne (t)", factor: 1000 },
            lb: { name: "Livre (lb)", factor: 0.45359237 },
            oz: { name: "Once (oz)", factor: 0.028349523 }
        },
        defaults: ["kg", "g"]
    },
    temperature: {
        label: "Température",
        units: {
            C: { name: "Celsius (°C)" },
            F: { name: "Fahrenheit (°F)" },
            K: { name: "Kelvin (K)" }
        },
        defaults: ["C", "F"]
    },
    devises: {
        label: "Devises",
        // Taux indicatifs par rapport au dinar tunisien (1 TND = X devise)
        units: {
            TND: { name: "Dinar tunisien (TND)", factor: 1 },
            EUR: { name: "Euro (EUR)", factor: 3.35 },
            USD: { name: "Dollar US (USD)", factor: 3.10 },
            GBP: { name: "Livre sterling (GBP)", factor: 3.92 }
        },
        defaults: ["EUR", "TND"]
    }
};

// Sélection des éléments du DOM
const categoryButtons = document.querySelectorAll(".category-btn");
const inputValue = document.getElementById("input-value");
const fromUnitSelect = document.getElementById("from-unit");
const toUnitSelect = document.getElementById("to-unit");
const swapButton = document.getElementById("swap-button");
const resultValue = document.getElementById("result-value");
const resultFormula = document.getElementById("result-formula");
const errorMessage = document.getElementById("error-message");
const converterForm = document.getElementById("converter-form");

let currentCategory = "longueur";

/**
 * Remplit les menus déroulants selon la catégorie sélectionnée.
 */
function populateUnits(categoryKey) {
    const category = CONVERSION_DATA[categoryKey];
    fromUnitSelect.innerHTML = "";
    toUnitSelect.innerHTML = "";

    Object.entries(category.units).forEach(([code, unit]) => {
        const optionFrom = document.createElement("option");
        optionFrom.value = code;
        optionFrom.textContent = unit.name;
        fromUnitSelect.appendChild(optionFrom);

        const optionTo = document.createElement("option");
        optionTo.value = code;
        optionTo.textContent = unit.name;
        toUnitSelect.appendChild(optionTo);
    });

    const [defaultFrom, defaultTo] = category.defaults;
    fromUnitSelect.value = defaultFrom;
    toUnitSelect.value = defaultTo;
}

/**
 * Convertit une température entre Celsius, Fahrenheit et Kelvin.
 */
function convertTemperature(value, from, to) {
    if (from === to) {
        return value;
    }

    let celsius;
    if (from === "C") {
        celsius = value;
    } else if (from === "F") {
        celsius = (value - 32) * (5 / 9);
    } else {
        celsius = value - 273.15;
    }

    if (to === "C") {
        return celsius;
    }
    if (to === "F") {
        return celsius * (9 / 5) + 32;
    }
    return celsius + 273.15;
}

/**
 * Formate un nombre pour qu'il soit arrondi et lisible en français.
 */
function formatNumber(number) {
    return new Intl.NumberFormat("fr-FR", {
        maximumFractionDigits: 4
    }).format(number);
}

/**
 * Affiche un message d'erreur et réinitialise la sortie.
 */
function showError(message) {
    errorMessage.textContent = message;
    inputValue.classList.add("is-invalid");
    resultValue.textContent = "—";
    resultFormula.textContent = "";
}

/**
 * Efface l'état d'erreur.
 */
function clearError() {
    errorMessage.textContent = "";
    inputValue.classList.remove("is-invalid");
}

/**
 * Effectue le calcul et met à jour l'affichage dynamiquement.
 */
function updateConversion() {
    const rawValue = inputValue.value.trim().replace(",", ".");

    if (rawValue === "") {
        showError("Veuillez saisir une valeur à convertir.");
        return;
    }

    const numericValue = Number(rawValue);
    if (!Number.isFinite(numericValue)) {
        showError("Veuillez saisir un nombre valide (ex : 12.5 ou 12,5).");
        return;
    }

    const from = fromUnitSelect.value;
    const to = toUnitSelect.value;
    const category = CONVERSION_DATA[currentCategory];

    let converted;
    if (currentCategory === "temperature") {
        converted = convertTemperature(numericValue, from, to);
    } else {
        const valueInBase = numericValue * category.units[from].factor;
        converted = valueInBase / category.units[to].factor;
    }

    clearError();
    resultValue.textContent = `${formatNumber(converted)} ${to}`;
    resultFormula.textContent = `${formatNumber(numericValue)} ${from} = ${formatNumber(converted)} ${to}`;
}

/**
 * Change la catégorie active et met à jour les unités.
 */
function handleCategoryChange(event) {
    const selectedButton = event.currentTarget;
    currentCategory = selectedButton.dataset.category;

    categoryButtons.forEach((button) => {
        const isActive = button === selectedButton;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-selected", String(isActive));
    });

    populateUnits(currentCategory);
    if (inputValue.value.trim() !== "") {
        updateConversion();
    } else {
        clearError();
        resultValue.textContent = "—";
        resultFormula.textContent = "";
    }
}

/**
 * Inverse les unités de départ et d'arrivée.
 */
function swapUnits() {
    const temp = fromUnitSelect.value;
    fromUnitSelect.value = toUnitSelect.value;
    toUnitSelect.value = temp;
    updateConversion();
}

// Écouteurs d'événements
categoryButtons.forEach((button) => {
    button.addEventListener("click", handleCategoryChange);
});

inputValue.addEventListener("input", updateConversion);
fromUnitSelect.addEventListener("change", updateConversion);
toUnitSelect.addEventListener("change", updateConversion);
swapButton.addEventListener("click", swapUnits);

converterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updateConversion();
});

// Initialisation
populateUnits(currentCategory);