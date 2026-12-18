# Latitude

[Ouvrir le jeu](https://vin100zz.github.io/richesses/)

Jeu de marché en solo contre Maya ou à deux sur le même appareil. Pendant dix manches, achetez des titres ou passez votre tour. Les revenus sont versés après le tour du second joueur. Le patrimoine le plus élevé remporte la partie.

En solo, Maya lance les dés, compare les titres accessibles et estime leur gain sur les manches restantes. Elle passe si aucun achat n’est rentable. Son choix s’affiche sur la carte. Tout fonctionne hors ligne.

## Le plateau

Le joueur turquoise commence au Brésil et le joueur corail au Canada. La carte relie douze étapes. Faites-la glisser pour explorer le parcours et utilisez la boussole pour retrouver votre pion.

1. Lancez les deux dés. Le pion avance du nombre de cases indiqué par leur somme. Le trajet entier reste visible sur la carte du monde.
2. À l’arrivée, consultez la remise puis ouvrez le marché. Le Brésil, le Chili, le Canada et l’Indonésie offrent 200 $ de réduction sur leur ressource. Sur les autres cases, la remise vaut pour un titre au choix (escale 80 $, marché 100 $, banque 120 $, bonus 150 $, festival 180 $).
3. Achetez un titre ou passez. La remise expire à la fin du tour. Chaque achat augmente le prix du titre de 160 $ pour tous les joueurs. Les revenus augmentent avec le nombre de titres identiques détenus.
4. À deux, passez l’appareil au joueur suivant. Après dix manches, le jeu additionne le solde de chaque joueur et la valeur initiale de ses titres.

Le résultat est enregistré dès le lancer. Une interruption pendant le trajet ramène sur la carte à la case d’arrivée, avec la même offre. Le bouton « Passer l’animation » et le réglage de réduction des animations de l’appareil permettent de raccourcir les déplacements.

## Installation et jeu hors ligne

Ouvrez le site avec une connexion et attendez la mention « Disponible hors ligne » dans le menu. Vous pouvez ensuite ajouter le jeu à l’écran d’accueil depuis le menu du navigateur. Les parties sont enregistrées dans le navigateur, sur cet appareil et pour cette adresse. Effacer les données du site supprime la sauvegarde.

## Développement

Avec Node.js, lancez `node serveur.cjs` puis ouvrez [le serveur local](http://127.0.0.1:4188/). Le jeu fonctionne sans dépendances externes.

Pour tester avec Chrome installé, exécutez `npm install --no-save --package-lock=false playwright`, puis `node test.cjs`. Le test ouvre un profil temporaire. Pour tester une publication, passez son URL complète en argument, avec la barre oblique finale.

GitHub Pages sert la racine de la branche `main`. Incrémentez la version du cache dans `sw.js` lors de chaque mise à jour et ajoutez les nouveaux fichiers à la liste des ressources hors ligne.
