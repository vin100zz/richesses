# Latitude

[Jouer sur GitHub Pages](https://vin100zz.github.io/richesses/)

Jeu économique jouable hors ligne, en solo contre Maya ou de deux à six sur le même appareil. Le plateau compte 44 étapes, dont 28 pays ou régions. Six titres uniques représentent chacune des 24 ressources.

## Commencer

Choisissez les joueurs et le format. Tous les pions partent du Canada. Lancez les dés, consultez la case d’arrivée et validez votre décision pour passer la main. Le bouton de la boussole recentre le plateau. Touchez une étape pour consulter son marché, même en dehors de votre tour.

- **Express** départage les joueurs au patrimoine après dix manches.
- **Classique** se termine quand il ne reste qu’un joueur ou une équipe.
- **Chrono** donne 30 minutes pour maximiser le patrimoine. Le temps continue de s’écouler si vous fermez la fenêtre. Un lancer en cours peut être terminé.
- **Conquête** compare les nombres de titres dans la région choisie après dix manches, puis le patrimoine en cas d’égalité.

Le patrimoine correspond au solde et aux prix d’achat initiaux des titres. Les liquidités initiales varient de 100 M€ à deux à 33 M€ à six. Les chiffres sont des valeurs de jeu et ne mesurent pas la production actuelle.

## Produire et négocier

- Dans une zone, touchez un titre pour consulter ses détails ou utilisez + pour le sélectionner. Achetez jusqu’à six titres libres. Les titres détenus sortent du marché.
- Le médaillon de l’étape désigne la ressource qui déclenche les redevances. La banque les règle automatiquement à chaque adversaire détenant au moins 30 %. Le panier réserve les sommes dues. Les paliers suivants sont 50 %, 70 % et 90 %. Un monopole total correspond aux six titres, même si les parts totalisent moins de 100 %.
- Un double coûte autant de millions d’euros que le chiffre sur un dé. La prime rapporte 500 000 € par point. La douane fait perdre un tour. Les 14 cartes Actualité sont mélangées en début de partie et reviennent en bas de pioche après tirage.
- Les cases Choix permettent de compléter des productions déjà détenues. Le choix continental exclut les États-Unis, la Russie, l’Inde et la Chine. Le choix mondial demande un tour de carte complet.
- Dans Cartes, avant le lancer, vendez à la banque à moitié prix ou négociez une production entière avec un partenaire local. Dès trois participants encore en lice, deux joueurs peuvent unir leurs avoirs et leurs tours en payant chacun la moitié de la valeur de leurs propres titres. Les décisions se prennent ensuite sur un pion commun.
- À trois ou plus, les enchères deviennent obligatoires après un tour de carte. Le dé rouge fixe le nombre de titres à céder, dans la limite des titres détenus. Les groupes de quatre ou plus sont indivisibles. Le lot part à moitié prix. Les acheteurs se partagent l’appareil pour enchérir par pas de 100 000 €. Chaque offre relance le délai de dix secondes. Sans offre, la banque reprend le lot.
- Un Joker coûte 3 M€, dispense d’une vente forcée et retourne dans la réserve de 13 exemplaires. À deux, enchères et Jokers sont neutralisés.
- Une dette impossible à régler provoque la faillite. Les titres redeviennent disponibles et la banque couvre les redevances dues.

## Données et choix de conception

Les producteurs, parts et prix dans titres.js se fondent sur les tableaux de la [notice Lansay 75045, pages 14 et 15](https://lansay.fr/sites/default/files/2021-10/75045_NOTICE%20%281%29_0.pdf). Le modèle de blé vient de la page 7. Les 23 autres barèmes sont des estimations pour Latitude. Les événements, le parcours, les illustrations et les ajustements numériques sont propres à cette version. Latitude est un projet indépendant.

## Installation et sauvegardes

Ouvrez le site en ligne et attendez la mention « Disponible hors ligne ». Utilisez ensuite le menu du navigateur pour installer le jeu. Pour une mise à jour, fermez les onglets et la PWA après une première visite en ligne puis rouvrez le jeu.

Le site enregistre localement le lancer, les opérations validées et les offres d’enchères. Le panier avant validation est temporaire. Une nouvelle partie remplace la sauvegarde V2 de ce navigateur. La clé V1 reste intacte, sans migration vers la nouvelle économie.

## Développement

- Lancer le serveur avec `node serveur.cjs` puis ouvrir [le jeu local](http://127.0.0.1:4188/).
- Tester les règles avec `node moteur.test.cjs`.
- Pour les tests navigateur, installer Chrome et exécuter `npm install --no-save --package-lock=false playwright`, puis `node test.cjs`. Un profil isolé est utilisé. Pour tester la publication, passer l’URL complète avec la barre finale en argument.

GitHub Pages sert la racine de main. À chaque mise à jour, changer la version du cache dans sw.js et enregistrer les nouveaux fichiers dans le cache et le serveur local.
