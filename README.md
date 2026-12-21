# Latitude

[Jouer sur GitHub Pages](https://vin100zz.github.io/richesses/)

Jeu économique jouable hors ligne, en solo contre un à cinq adversaires IA ou de deux à six sur le même appareil. Le plateau compte 44 étapes, dont 28 pays ou régions. Six titres uniques représentent chacune des 24 ressources.

## Commencer

Choisissez les joueurs et le format. Choisissez l’étape commune de départ, puis une couleur par personne. Le meilleur dé commence. Les ex æquo relancent. Lancez les dés, consultez la case d’arrivée et validez votre décision pour passer la main. Le bouton de la boussole recentre le plateau. Touchez une étape pour consulter son marché, même en dehors de votre tour.

- **Express** distribue six titres par joueur, payés à la banque. Le patrimoine départage les survivants après deux faillites ou une à deux joueurs.
- **Classique** se termine quand il ne reste qu’un joueur ou une équipe.
- **Chrono** donne de 15 à 60 minutes pour maximiser le patrimoine. Le temps continue de s’écouler si vous fermez la fenêtre. Un lancer en cours peut être terminé.
- **Conquête** compare les nombres de titres dans la région choisie après 10, 15 ou 20 manches. Les ex æquo partagent la victoire.

Le patrimoine correspond au solde et aux prix d’achat initiaux des titres. Les liquidités initiales varient de 100 M€ à deux à 33 M€ à six. Les chiffres sont des valeurs de jeu et ne mesurent pas la production actuelle.

## Produire et négocier

- Dans une zone, touchez un titre pour consulter ses détails ou utilisez + pour le sélectionner. Achetez jusqu’à six titres libres. Les titres détenus sortent du marché.
- Le médaillon de l’étape désigne la ressource qui déclenche les redevances. Chaque adversaire détenant au moins 30 % dispose de dix secondes à l’arrivée pour les réclamer. Les IA les réclament automatiquement. Le réglage automatique étend cette règle aux humains. Le panier réserve les sommes dues. Les paliers suivants sont 50 %, 70 % et 90 %. Un monopole total correspond aux six titres, même si les parts totalisent moins de 100 %.
- Un double coûte autant de millions d’euros que le chiffre sur un dé. La prime rapporte 500 000 € par point et déclenche les redevances du café. La douane fait perdre un tour. Les 14 cartes Actualité sont mélangées en début de partie et reviennent en bas de pioche après tirage.
- Les cases Choix permettent de compléter des productions déjà détenues. Le choix continental exclut les États-Unis, la Russie, l’Inde et la Chine. Le choix mondial demande un tour de carte complet.
- Dans Cartes, vendez à votre tour à la banque à moitié prix ou négociez des productions entières avec un autre joueur ou une IA. Après une offre d’achat, les autres peuvent surenchérir. Le vendeur dispose de dix secondes pour confirmer chaque nouveau prix. Dès trois participants encore en lice, deux joueurs peuvent unir leurs avoirs et leurs tours en payant chacun la moitié de la valeur de leurs propres titres. Les décisions se prennent ensuite sur un pion commun.
- À trois ou plus, les enchères deviennent obligatoires après un tour de carte. Le dé rouge fixe le nombre de titres à céder, dans la limite des titres détenus. Les groupes de quatre ou plus sont indivisibles. Le lot part à moitié prix. Les acheteurs se partagent l’appareil pour enchérir par pas de 100 000 €. Chaque offre relance le délai de dix secondes. Sans offre, la banque reprend le lot.
- Un Joker coûte 3 M€, dispense d’une vente forcée et retourne dans la réserve de 13 exemplaires. À deux, enchères et Jokers sont neutralisés.
- Une dette impossible à régler provoque la faillite. La banque couvre les redevances dues et remet les lots en vente si la partie continue.

## Plateau et bilan économique

Les anneaux de couleur indiquent qui détient les titres d’une zone. Chaque couleur occupe une part proportionnelle au nombre de titres détenus parmi les titres achetés. Touchez une étape pour consulter les propriétaires. Le bandeau des joueurs défile horizontalement et ouvre le bilan du joueur sélectionné.

Les commandes du plateau règlent le son, le thème et la vitesse des adversaires (×1, ×2 ou ×4). Ces préférences restent sur l’appareil. Le son est désactivé au départ. Les délais de réclamation et d’enchère restent identiques à toutes les vitesses. Le jeu respecte la préférence de réduction des animations de l’appareil.

Dans **Bilan**, touchez la courbe pour consulter le patrimoine par manche, ou changez la période pour voir les dix derniers tours. Le classement se trie par patrimoine ou nombre de titres. Les parts mondiales indiquent la redevance par passage pour chaque production. Touchez une ressource pour comparer les joueurs. Le journal conserve jusqu’à 3 000 mouvements pour la partie, tous joueurs confondus. Sur une partie commencée avant cette version, le suivi débute à la première reprise.

## Adversaires virtuels

Le niveau facile garde peu de liquidités et privilégie le prix des titres. Les niveaux normal et expert valorisent davantage les paliers de redevance. Le niveau expert tient aussi compte du risque de monopole adverse. Les IA peuvent proposer ou refuser une transaction, faire une contre-offre, enchérir, acheter un Joker et s’allier en cas de retard. Un humain garde la main sur son équipe en cas d’alliance avec une IA.

## Données et choix de conception

Les producteurs, parts et prix dans titres.js se fondent sur les tableaux de la [notice Lansay 75045, pages 14 et 15](https://lansay.fr/sites/default/files/2021-10/75045_NOTICE%20%281%29_0.pdf). Le modèle de blé vient de la page 7. Les 23 autres barèmes sont des estimations pour Latitude. Les événements, le parcours, les illustrations et les ajustements numériques sont propres à cette version. Latitude est un projet indépendant.

## Installation et sauvegardes

Ouvrez le site en ligne et attendez la mention « Disponible hors ligne ». Utilisez ensuite le menu du navigateur pour installer le jeu. Une nouvelle version publiée s’affiche d’elle-même : à chaque ouverture avec connexion, et au retour dans le jeu resté ouvert en arrière-plan, dès qu’aucune animation ni fenêtre n’est en cours. La partie sauvegardée reprend telle quelle. Sans réseau, ou si le réseau tarde plus de quatre secondes, le jeu démarre sur la copie de l’appareil.

Le site enregistre localement le lancer, les opérations validées et les offres d’enchères. Le panier avant validation est temporaire. Une nouvelle partie remplace la sauvegarde V2 de ce navigateur. La clé V1 reste intacte, sans migration vers la nouvelle économie.

## Développement

- Lancer le serveur avec `node serveur.cjs` puis ouvrir [le jeu local](http://127.0.0.1:4188/).
- Tester les règles avec `node moteur.test.cjs`.
- Pour les tests navigateur, installer Chrome et exécuter `npm install --no-save --package-lock=false playwright`, puis `node test.cjs`. Un profil isolé est utilisé. Pour tester la publication, passer l’URL complète avec la barre finale en argument.

GitHub Pages sert la racine de main. Une mise à jour ne demande rien de plus : sw.js n’a pas de version à changer. Seul un nouveau fichier est à ajouter à la liste de sw.js (pour le hors ligne) et au serveur local.
