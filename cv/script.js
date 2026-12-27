document.addEventListener("DOMContentLoaded", () => {
    /* 1. Mode sombre / clair avec mémorisation (localStorage) */
    const btnTheme = document.getElementById("btn-theme");
    const themeEnregistre = localStorage.getItem("theme");

    if (themeEnregistre === "sombre") {
        document.body.classList.add("mode-sombre");
        btnTheme.textContent = "Mode clair";
    }

    btnTheme.addEventListener("click", () => {
        const estSombre = document.body.classList.toggle("mode-sombre");
        btnTheme.textContent = estSombre ? "Mode clair" : "Mode sombre";
        localStorage.setItem("theme", estSombre ? "sombre" : "clair");
    });

    /* 2. Menu mobile (responsive) */
    const btnMenuMobile = document.getElementById("btn-menu-mobile");
    const menuListe = document.getElementById("menu-liste");

    btnMenuMobile.addEventListener("click", () => {
        const estOuvert = menuListe.classList.toggle("ouvert");
        btnMenuMobile.setAttribute("aria-expanded", String(estOuvert));
    });

    menuListe.querySelectorAll("a").forEach((lien) => {
        lien.addEventListener("click", () => {
            menuListe.classList.remove("ouvert");
            btnMenuMobile.setAttribute("aria-expanded", "false");
        });
    });

    /* 3. Bouton « Retour en haut » */
    const btnRetourHaut = document.getElementById("btn-retour-haut");

    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) {
            btnRetourHaut.classList.add("visible");
        } else {
            btnRetourHaut.classList.remove("visible");
        }
    });

    btnRetourHaut.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /* 4. Animation des barres de compétences à l'apparition */
    const barresCompetences = document.querySelectorAll(".barre-remplissage");
    const sectionCompetences = document.getElementById("competences");

    const animerBarres = () => {
        barresCompetences.forEach((barre) => {
            const niveau = barre.getAttribute("data-niveau");
            barre.style.width = `${niveau}%`;
        });
    };

    if ("IntersectionObserver" in window && sectionCompetences) {
        const observateur = new IntersectionObserver(
            (entrees, obs) => {
                entrees.forEach((entree) => {
                    if (entree.isIntersecting) {
                        animerBarres();
                        obs.unobserve(entree.target);
                    }
                });
            },
            { threshold: 0.25 }
        );
        observateur.observe(sectionCompetences);
    } else {
        animerBarres();
    }

    /* 5. Validation du formulaire de contact côté client */
    const formulaire = document.getElementById("formulaire-contact");
    const champNom = document.getElementById("nom");
    const champEmail = document.getElementById("email");
    const champSujet = document.getElementById("sujet");
    const champMessage = document.getElementById("message");
    const messageStatut = document.getElementById("message-statut");

    const afficherErreur = (champ, idErreur, texte) => {
        const elementErreur = document.getElementById(idErreur);
        elementErreur.textContent = texte;
        champ.classList.toggle("champ-invalide", Boolean(texte));
        champ.setAttribute("aria-invalid", texte ? "true" : "false");
    };

    formulaire.addEventListener("submit", (event) => {
        event.preventDefault();
        messageStatut.textContent = "";
        messageStatut.classList.remove("succes");

        let formulaireValide = true;

        // Validation du nom
        if (champNom.value.trim().length < 2) {
            afficherErreur(champNom, "erreur-nom", "Veuillez saisir au moins 2 caractères.");
            formulaireValide = false;
        } else {
            afficherErreur(champNom, "erreur-nom", "");
        }

        // Validation de l'e-mail
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(champEmail.value.trim())) {
            afficherErreur(champEmail, "erreur-email", "Veuillez saisir une adresse e-mail valide.");
            formulaireValide = false;
        } else {
            afficherErreur(champEmail, "erreur-email", "");
        }

        // Validation du sujet
        if (champSujet.value.trim().length < 3) {
            afficherErreur(champSujet, "erreur-sujet", "Veuillez préciser un sujet (min. 3 caractères).");
            formulaireValide = false;
        } else {
            afficherErreur(champSujet, "erreur-sujet", "");
        }

        // Validation du message
        if (champMessage.value.trim().length < 10) {
            afficherErreur(champMessage, "erreur-message", "Votre message doit contenir au moins 10 caractères.");
            formulaireValide = false;
        } else {
            afficherErreur(champMessage, "erreur-message", "");
        }

        if (formulaireValide) {
            messageStatut.textContent = "Merci ! Votre message a bien été envoyé (simulation).";
            messageStatut.classList.add("succes");
            formulaire.reset();
        }
    });
});