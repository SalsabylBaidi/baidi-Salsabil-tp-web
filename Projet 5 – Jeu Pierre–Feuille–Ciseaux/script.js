document.addEventListener("DOMContentLoaded", () => {
    const CHOIX = ["pierre", "feuille", "ciseaux"];
    const SCORE_VICTOIRE = 5;

    let scoreJoueur = 0;
    let scoreOrdinateur = 0;
    let numeroManche = 0;
    let partieTerminee = false;

    const elScoreJoueur = document.getElementById("score-joueur");
    const elScoreOrdi = document.getElementById("score-ordinateur");
    const elImgJoueur = document.getElementById("img-choix-joueur");
    const elImgOrdi = document.getElementById("img-choix-ordi");
    const elLabelJoueur = document.getElementById("label-choix-joueur");
    const elLabelOrdi = document.getElementById("label-choix-ordi");
    const elResultat = document.getElementById("message-resultat");
    const elHistorique = document.getElementById("liste-historique");
    const boutonsChoix = document.querySelectorAll(".btn-choix");
    const btnReinitialiser = document.getElementById("btn-reinitialiser");

    // Première lettre en majuscule pour l'affichage
    const majuscule = (mot) => mot.charAt(0).toUpperCase() + mot.slice(1);

    // Détermine le résultat d'une manche
    const determinerResultat = (joueur, ordi) => {
        if (joueur === ordi) {
            return "egalite";
        }
        const victoire =
            (joueur === "pierre" && ordi === "ciseaux") ||
            (joueur === "feuille" && ordi === "pierre") ||
            (joueur === "ciseaux" && ordi === "feuille");
        return victoire ? "gagne" : "perdu";
    };

    // Relance l'animation CSS sur les images du duel
    const animerDuel = () => {
        elImgJoueur.classList.remove("anime-manche");
        elImgOrdi.classList.remove("anime-manche");
        // Forcer le recalcul de style pour rejouer l'animation
        void elImgJoueur.offsetWidth;
        elImgJoueur.classList.add("anime-manche");
        elImgOrdi.classList.add("anime-manche");
    };

    // Ajoute une ligne en haut de l'historique
    const ajouterHistorique = (manche, joueur, ordi, resultat) => {
        const messageVide = elHistorique.querySelector(".historique-vide");
        if (messageVide) {
            messageVide.remove();
        }

        const libelleResultat = {
            gagne: "Gagné",
            perdu: "Perdu",
            egalite: "Égalité"
        };

        const elementLi = document.createElement("li");
        elementLi.classList.add(resultat);
        elementLi.textContent = `Manche ${manche} : ${majuscule(joueur)} vs ${majuscule(ordi)} — ${libelleResultat[resultat]}`;
        elHistorique.prepend(elementLi);
    };

    // Gère une manche quand le joueur clique sur un bouton
    const jouerManche = (choixJoueur) => {
        if (partieTerminee) {
            return;
        }

        const indexAleatoire = Math.floor(Math.random() * CHOIX.length);
        const choixOrdi = CHOIX[indexAleatoire];
        const resultat = determinerResultat(choixJoueur, choixOrdi);
        numeroManche += 1;

        // Mise à jour des images et des textes alternatifs
        elImgJoueur.src = `images/${choixJoueur}.png`;
        elImgJoueur.alt = `Choix du joueur : ${majuscule(choixJoueur)}`;
        elLabelJoueur.textContent = `Vous : ${majuscule(choixJoueur)}`;

        elImgOrdi.src = `images/${choixOrdi}.png`;
        elImgOrdi.alt = `Choix de l'ordinateur : ${majuscule(choixOrdi)}`;
        elLabelOrdi.textContent = `Ordi : ${majuscule(choixOrdi)}`;

        animerDuel();

        // Mise à jour des scores et du message
        elResultat.classList.remove("gagne", "perdu", "egalite");
        elResultat.classList.add(resultat);

        if (resultat === "gagne") {
            scoreJoueur += 1;
            elResultat.textContent = `Gagné ! ${majuscule(choixJoueur)} bat ${majuscule(choixOrdi)}.`;
        } else if (resultat === "perdu") {
            scoreOrdinateur += 1;
            elResultat.textContent = `Perdu ! ${majuscule(ordiFormat(choixOrdi))} bat ${majuscule(choixJoueur)}.`;
        } else {
            elResultat.textContent = `Égalité ! Vous avez tous les deux choisi ${majuscule(choixJoueur)}.`;
        }

        elScoreJoueur.textContent = String(scoreJoueur);
        elScoreOrdi.textContent = String(scoreOrdinateur);
        ajouterHistorique(numeroManche, choixJoueur, choixOrdi, resultat);

        // Vérifier si quelqu'un a atteint 5 points
        if (scoreJoueur >= SCORE_VICTOIRE || scoreOrdinateur >= SCORE_VICTOIRE) {
            partieTerminee = true;
            boutonsChoix.forEach((btn) => {
                btn.disabled = true;
            });

            if (scoreJoueur >= SCORE_VICTOIRE) {
                elResultat.textContent = `Victoire finale ! Vous avez gagné la partie (${scoreJoueur} - ${scoreOrdinateur}).`;
            } else {
                elResultat.textContent = `Défaite finale ! L'ordinateur remporte la partie (${scoreOrdinateur} - ${scoreJoueur}).`;
            }
        }
    };

    const ordiFormat = (mot) => mot;

    // Réinitialise complètement la partie
    const reinitialiserPartie = () => {
        scoreJoueur = 0;
        scoreOrdinateur = 0;
        numeroManche = 0;
        partieTerminee = false;

        elScoreJoueur.textContent = "0";
        elScoreOrdi.textContent = "0";
        elImgJoueur.src = "images/pierre.svg";
        elImgJoueur.alt = "En attente du choix du joueur";
        elLabelJoueur.textContent = "Votre choix";

        elImgOrdi.src = "images/pierre.svg";
        elImgOrdi.alt = "En attente du choix de l'ordinateur";
        elLabelOrdi.textContent = "Ordinateur";

        elResultat.classList.remove("gagne", "perdu", "egalite");
        elResultat.textContent = "Choisissez une arme pour commencer !";

        boutonsChoix.forEach((btn) => {
            btn.disabled = false;
        });

        elHistorique.innerHTML = '<li class="historique-vide">Aucune manche jouée pour le moment.</li>';
    };

    // Écouteurs d'événements
    boutonsChoix.forEach((bouton) => {
        bouton.addEventListener("click", () => {
            const choix = bouton.getAttribute("data-choix");
            jouerManche(choix);
        });
    });

    btnReinitialiser.addEventListener("click", reinitialiserPartie);
});