# Latitude

[Ouvrir le jeu](https://vin100zz.github.io/richesses/)

Jeu de marché pour deux personnes sur le même appareil. Pendant dix manches, achetez des titres ou passez votre tour. Les revenus sont versés après le tour du second joueur. Le patrimoine le plus élevé remporte la partie.

## Installation et jeu hors ligne

Ouvrez le site avec une connexion et attendez la mention « Disponible hors ligne » dans le menu. Vous pouvez ensuite ajouter le jeu à l’écran d’accueil depuis le menu du navigateur. Les parties sont enregistrées dans le navigateur, sur cet appareil et pour cette adresse. Effacer les données du site supprime la sauvegarde.

## Développement

Avec Node.js, lancez `node serveur.cjs` puis ouvrez [le serveur local](http://127.0.0.1:4188/). Le jeu fonctionne sans dépendances externes.

Pour tester avec Chrome installé, exécutez `npm install --no-save --package-lock=false playwright`, puis `node test.cjs`. Le test ouvre un profil temporaire. Pour tester une publication, passez son URL complète en argument, avec la barre oblique finale.

GitHub Pages sert la racine de la branche `main`. Incrémentez la version du cache dans `sw.js` lors de chaque mise à jour et ajoutez les nouveaux fichiers à la liste des ressources hors ligne.
