# Pictool — supports visuels

Application web locale pour fabriquer des supports visuels destinés aux jeunes
de l'IME : recherche de pictogrammes ARASAAC par mot, grille modifiable, ajout
de photos et de texte, export PDF en A4 ou A3.

Quatre types de support sont disponibles, au choix en haut du panneau de droite :

- **Séquentiel** — une tâche décomposée en étapes numérotées.
- **Cartes** — une planche de cartes carrées à découper.
- **Planning** — une semaine, une colonne par jour avec son code couleur.
- **Calendrier** — un mois imprimable, un pictogramme par jour.

---

## Ouvrir l'application

**Double-cliquez sur `index.html`.** C'est tout : aucune installation, aucun
compte, aucun serveur. L'application s'ouvre dans votre navigateur.

Une connexion Internet est nécessaire uniquement pour **chercher** des
pictogrammes (ils sont téléchargés depuis ARASAAC). Tout le reste — mise en
page, photos, export PDF — fonctionne hors ligne.

---

## Fabriquer un séquentiel

1. **Titre** : saisissez-le en haut (ex. « Se laver les mains »), avec si besoin
   une consigne en sous-titre.
2. **Nombre d'étapes et orientation** : dans le panneau de droite. L'orientation
   *horizontale* bascule le papier en paysage, la *verticale* en portrait ; vous
   pouvez ensuite changer le sens du papier librement.
3. **Remplir une étape** : cliquez l'étape pour la sélectionner, tapez un mot
   dans la recherche à gauche, puis cliquez un pictogramme. L'étape suivante est
   sélectionnée automatiquement. Vous pouvez aussi glisser un pictogramme
   directement sur une étape.
4. **Texte** : écrivez directement dans l'étape. Le mot-clé ARASAAC est
   pré-rempli, il reste modifiable.
5. **Photo** : bouton appareil photo sur l'étape. Utile pour photographier le
   matériel ou les lieux réels de l'établissement.
6. **Réordonner** : poignée de glissement sur l'étape, flèches ◀ ▶ sur écran
   tactile, ou `Alt` + flèches au clavier.
7. **Exporter en PDF** : bouton en haut à droite. Le fichier est enregistré dans
   vos téléchargements.

### Réglages utiles

| Réglage | À quoi ça sert |
|---|---|
| Colonnes | « Automatique » équilibre les lignes ; forcez une valeur pour obtenir une vraie bande séquentielle sur une seule ligne. |
| Position du texte | *Dessous* pour une bande horizontale, *Texte à gauche* pour une séquence verticale affichée au mur (l'image est alors à droite, dans son propre cadre). |
| Taille du texte | S à XL, selon le niveau de lecture du jeune. |
| Texte en majuscules | Pour les jeunes qui déchiffrent mieux les capitales. |
| Cadre autour des étapes / du titre | Les cadres noirs épais renforcent le contraste ; à décocher pour un rendu plus épuré. |
| Terminer par « C'est fini ! » | Encadré vert de fin de tâche, à décocher si la séquence s'enchaîne sur autre chose. |
| Version noir & blanc | Pictogrammes en contour, pour économiser l'encre ou faire colorier. |

### Conventions de rédaction

Les étapes se formulent à la **première personne du singulier** : « Je prends
une taie », « Je plie la taie en quatre ». Le champ de texte le rappelle en
affichant « Je… ».

Le contraste prime sur la couleur : cadres et flèches sont en noir épais, les
numéros en pastilles noires. Les couleurs Cognacq-Jay habillent l'application,
pas le support imprimé — ce qui compte sur la planche, c'est la lisibilité.

Le niveau de détail dépend du jeune : une même tâche peut mériter 4 étapes pour
l'un et 8 pour l'autre. Dupliquez un support avec « Enregistrer » puis ajustez.

---

## Fabriquer une planche de cartes à découper

1. Choisissez **Cartes** en haut du panneau de droite.
2. Réglez le nombre de **cartes par page** : « 4 grandes » donne des cartes de
   9,5 cm, le format des cartes déjà en service ; « 12 » couvre une
   demi-journée de planning.
3. Choisissez le **contenu** : « Le même picto » répète une seule carte sur
   toute la page (c'est l'usage le plus courant), « Toutes différentes » permet
   de remplir chaque carte séparément.
4. Cliquez la carte, cherchez un mot à gauche, puis cliquez le pictogramme.
   En mode « Le même picto », les autres cartes se mettent à jour toutes seules.
5. **Exporter en PDF**, puis couper le long des cadres noirs.

Avec deux réglages — la grille et le contenu — une planche est prête en trois
clics. Les suivants servent à des usages plus précis.

### Le bandeau sous le pictogramme

Le bandeau reprend le code des cartes déjà utilisées à l'IME :

| Bandeau | Usage |
|---|---|
| Aucun | Planche de pictogrammes simple, le picto occupe toute la carte. |
| Rouge | Activité (atelier, piscine, sortie). |
| Gris | Vie quotidienne (repas, toilette, transport). |
| Vert | Prénom du jeune, pour une planche de 4 photos identiques. |

Le libellé s'écrit dans le bandeau, en capitales. Avec un bandeau, le
pictogramme perd un peu de place : la carte reste carrée, et le bandeau est
pris à l'intérieur.

### Pour un planning journalier

Le dépliant « Pour un planning journalier » ajoute, séparément, ce qui
distingue une carte de planning d'une simple vignette :

- **Numéroter les cartes** — numéro en pastille noire, en haut à gauche ;
- **Heure sur chaque carte** — à saisir carte par carte (« 9h30 ») ;
- **Pastille du jour** — « LU », « MA »… dans la couleur du jour, en haut à
  droite.

Avec « Toutes différentes », 12 cartes et un bandeau rouge, on reconstitue une
demi-journée complète : les cartes se collent ensuite sur la bande verticale au
mur, et descendent dans « fini » une fois l'activité terminée.

### Les cartes sont carrées

Quelle que soit la grille ou le format de papier, les cartes sont carrées :
leur côté est le plus petit des deux espaces disponibles, en largeur et en
hauteur. Il reste donc parfois du blanc sur les côtés de la planche — c'est
voulu : des cartes carrées restent interchangeables d'une planche à l'autre,
et les pictogrammes ARASAAC sont eux-mêmes carrés.

Les cartes débordent légèrement des marges des autres supports (8 mm au lieu
de 12) pour atteindre exactement 9,5 cm en 2 × 2 sur A4.

## Fabriquer un planning de la semaine

1. Choisissez **Planning** en haut du panneau de droite.
2. Mettez le prénom du jeune en titre, et ajoutez sa **photo** avec
   « Photo du jeune… » : elle s'affiche à côté du titre.
3. Réglez les **jours affichés** (lundi–vendredi, +samedi, ou 7 jours) et le
   nombre d'**activités le matin** et **l'après-midi**.
4. La **ligne « repas »** sépare matin et après-midi ; décochez-la si elle ne
   sert pas.
5. Remplissez chaque carte comme pour un séquentiel : cliquez la carte, puis le
   pictogramme.

Chaque jour a sa couleur — lundi bleu, mardi rouge, mercredi jaune, jeudi
violet, vendredi vert, samedi orange, dimanche rose. Les cartes restent
blanches à cadre noir pour que le pictogramme reste bien lisible.

Changer de type conserve le titre, le format et la taille du texte, mais
remplace le contenu : enregistrez avant de basculer si besoin.

## Fabriquer un calendrier du mois

1. Choisissez **Calendrier** en haut du panneau de droite.
2. Réglez le **mois** et l'**année** : le titre (« Novembre 2026 ») se met à
   jour tout seul, et la grille s'adapte au nombre de jours.
3. Ajoutez la **photo du jeune** si besoin : elle se place en haut à gauche.
4. Cliquez une case, puis un pictogramme. L'étiquette se pré-remplit.

Les cases avant le 1er et après le dernier jour restent grisées. Les noms de
jours reprennent le code couleur du planning.

Un seul pictogramme par jour pour l'instant : les journées à deux repères
(« IME » + « réunion » par exemple) restent à faire.

## Enregistrer et rouvrir un support

- La **sauvegarde est automatique** : en rouvrant l'application, vous retrouvez
  le support en cours.
- **Enregistrer** crée un fichier `.pictool.json` (raccourci `Ctrl + S`). C'est
  ce fichier qu'on partage entre collègues ou qu'on archive.
- **Ouvrir…** recharge un fichier `.pictool.json`.

Un support enregistré contient aussi les photos : le fichier est autonome.

---

## Sur téléphone et tablette

C'est le mode d'usage le plus probable, et l'interface s'y adapte. L'application
fonctionne dans Safari (iPhone, iPad) et Chrome (Android), une fois mise en
ligne (voir plus bas). Sur petit écran, trois onglets remplacent les panneaux :
**Pictogrammes**, **Planche**, **Réglages**.

**Les boutons de la carte sortent de la carte.** Sur ordinateur, les outils
(photo, vider, supprimer, déplacer) apparaissent au survol dans un coin de la
carte. Sur téléphone c'est impossible : une planche A4 tient dans 375 px, la
barre d'outils serait plus grande que la carte et masquerait le pictogramme.
Elle est donc remplacée par une **barre d'actions au-dessus de la planche**,
qui indique la carte sélectionnée (« Étape 2 », « Jour 6 ») et porte les mêmes
boutons, à taille de doigt.

Le repère de sélection est tracé **à l'intérieur** du cadre, pour ne jamais
mordre sur la carte voisine — dans le calendrier, les cases ne sont espacées
que de 1,2 mm.

Le bouton photo ouvre directement l'appareil photo ou la galerie : on peut
photographier une étape sur place et l'intégrer au support dans la foulée.

---

## Mettre l'application en ligne

Le dossier est un site statique : aucun serveur ni base de données n'est
nécessaire, l'hébergement est gratuit.

**Le plus simple — Netlify Drop :** allez sur <https://app.netlify.com/drop> et
glissez-y le dossier. Vous obtenez une adresse publique en quelques secondes.
Créez le compte gratuit qu'on vous propose ensuite : sans compte, l'adresse est
provisoire. Pour mettre à jour le site, on reglisse le dossier.

**Pour une adresse durable — GitHub Pages :** un peu plus long la première
fois, mais l'historique des versions est conservé et les mises à jour se font
en une commande. Dans le dossier `Pictool` :

```bash
git init -b main
git add .
git commit -m "Pictool : premiere version publique"
```

Créez ensuite un dépôt vide sur <https://github.com/new> (public, sans README),
puis :

```bash
git remote add origin https://github.com/VOTRE-COMPTE/pictool.git
git push -u origin main
```

Enfin, dans le dépôt : *Settings → Pages → Source : Deploy from a branch →
main / (root)*. L'adresse `https://votre-compte.github.io/pictool/` est en
ligne au bout d'une minute. Les mises à jour suivantes :
`git add . && git commit -m "..." && git push`.

### Ce qu'il vaut mieux ne pas publier

Rien n'est sensible dans le dossier, mais trois éléments ne servent qu'ici :

- `tools/` — le serveur de test local ;
- `.claude/` — la configuration de l'éditeur ;
- `CLAUDE.md` — les notes de travail internes, qui décrivent le contexte de
  l'établissement.

Un fichier `.gitignore` contenant ces trois lignes suffit à les écarter du
dépôt.

### Deux précautions

- **HTTPS obligatoire** (c'est le cas chez Netlify comme chez GitHub Pages) :
  sans lui, le bouton photo n'ouvre pas l'appareil photo des téléphones.
- **Ne pas publier le logo ni le nom de la Fondation** sans accord : en ligne,
  l'outil n'engage que son auteur. Les couleurs de la charte habillent
  l'interface, c'est tout.

### Ce qui reste privé

Les photos que vous ajoutez **ne sont jamais envoyées sur Internet**, y compris
quand l'application est en ligne : elles sont converties et stockées dans votre
navigateur, et incluses uniquement dans le PDF et le fichier `.pictool.json` que
vous produisez vous-même. Seules les requêtes de recherche de pictogrammes
sortent de l'appareil, vers ARASAAC.

C'est un point important pour des supports concernant des mineurs accompagnés.

---

## Licence des pictogrammes

Les pictogrammes proviennent d'[ARASAAC](https://arasaac.org), sous licence
**Creative Commons BY-NC-SA**. La mention obligatoire est imprimée
automatiquement en pied de chaque page et ne peut pas être retirée :

> Les symboles pictographiques utilisés sont la propriété du Gouvernement
> d'Aragon et ont été créés par Sergio Palao pour ARASAAC
> (https://arasaac.org) qui les distribue sous licence Creative Commons
> (BY-NC-SA).

Conséquences pratiques : usage **non commercial** uniquement (éducatif,
thérapeutique, accessibilité), et tout support dérivé doit être partagé sous la
même licence. Pour la signalétique d'un bâtiment, ARASAAC demande en plus
d'afficher son logo.

Cette licence porte sur les **pictogrammes**, pas sur l'application : Pictool ne
contient aucun pictogramme, il les télécharge au moment de la recherche. Le
code peut donc être partagé sous la licence que vous voulez.

## Crédits

Le pied de l'interface porte, à l'écran uniquement :

> **Pictool** — application libre d'accès, pour les professionnels comme pour
> les familles, pour fabriquer les supports visuels du quotidien.
>
> Conçu par Julien, éducateur spécialisé — développé avec l'assistance de
> Claude (Anthropic).

Volontairement : un prénom et une fonction, sans adresse de contact et sans
mention d'établissement. En ligne, l'outil n'engage que son auteur, pas la
Fondation. Le **nom complet** ne figure qu'à un seul endroit, le fichier
`LICENSE`, où il identifie le titulaire du copyright.

Les supports imprimés, eux, ne portent **que** la mention ARASAAC : c'est la
seule qui soit obligatoire, et une planche doit rester lisible.

## Licence du code

Pictool est publié sous licence **MIT** (fichier `LICENSE`) : n'importe quel
établissement peut l'utiliser, l'installer sur son propre hébergement, le
modifier et le redistribuer, sans rien demander ni rien devoir. En contrepartie
l'outil est fourni **sans garantie** — c'est ce que dit le texte en majuscules
de la licence, et c'est ce qui protège l'auteur.

Deux obligations seulement pour qui réutilise le code :

- conserver le fichier `LICENSE` et la mention de copyright ;
- conserver la mention de copyright de **jsPDF** (`lib/jspdf.umd.min.js`), la
  bibliothèque PDF embarquée, elle aussi sous licence MIT.

À savoir : la licence MIT autorise aussi un usage commercial. Pour le code ce
n'est pas gênant, mais les **pictogrammes** restent en CC BY-NC-SA : un produit
payant qui afficherait des pictogrammes ARASAAC serait en infraction avec leur
licence, pas avec celle-ci.

---

## Organisation des fichiers

```
index.html            interface
css/app.css           mise en forme ; la planche est dimensionnée en millimètres réels
js/layout.js          géométrie commune à l'aperçu et au PDF (source unique de vérité)
js/arasaac.js         recherche ARASAAC et téléchargement des images
js/store.js           modèle du support, sauvegarde automatique, photos
js/editor.js          rendu et édition de la grille, commun à tous les types
js/type-cards.js      planche de cartes à découper
js/type-week.js       planning hebdomadaire
js/type-month.js      calendrier mensuel
js/pdfexport.js       fabrication du PDF A4 / A3 (séquentiel, et aiguillage)
js/app.js             assemblage de l'interface
lib/jspdf.umd.min.js  bibliothèque PDF (embarquée, aucune dépendance réseau)
tools/serve.ps1       serveur local facultatif, pour tester comme en ligne
```

L'aperçu à l'écran et le PDF partagent la même géométrie (`js/layout.js`) et
sont tous deux calculés en millimètres : ce que vous voyez correspond à ce qui
sort de l'imprimante.

### Serveur local facultatif

```bash
powershell -ExecutionPolicy Bypass -File tools\serve.ps1
```

Puis ouvrez <http://localhost:8099/>. Utile pour tester dans les conditions
d'une mise en ligne, mais inutile au quotidien.

---

## Et ensuite

Le cahier des charges complet est dans `CLAUDE.md`, à la racine du dossier.
Voici ce qu'il reste à faire, dans l'ordre retenu.

Les quatre types de support couvrent l'essentiel du besoin. Ce qui reste n'est
que du confort, à prendre dans l'ordre qu'on voudra :

**1. Mention sous le libellé** des cartes (salle, plage horaire, « si
internat »), en italique dans le bandeau, comme sur les cartes existantes.

**2. Deux pictogrammes par jour** dans le calendrier, pour les journées à
double repère.

**3. Étapes de décision** dans le séquentiel : losange de question avec
sorties OUI (vert) et NON (rouge), et retour possible vers une étape
antérieure.

### Choix déjà arbitrés

- **ARASAAC uniquement.** Les pictogrammes PCS de Boardmaker sont
  propriétaires et exclus.
- **Pas de grands formats** (A2, A1, A0) dans cette version : un support tient
  sur une feuille A4 ou A3.
- **Cartes carrées**, quitte à perdre un peu de place sur la planche : les
  pictogrammes ARASAAC sont carrés et les cartes doivent rester
  interchangeables d'une planche à l'autre.
- **Pas de bande du jour** (bande murale « en cours » / « fini ») : elle se
  fabrique très bien sans logiciel. Abandonné le 27/11/2026.
- **Pas de cartes au format carte bancaire** : abandonné le 27/11/2026, c'était
  le seul support qui aurait imposé des cartes non carrées.
- **Pas de bibliothèque interne.** Les supports s'enregistrent en fichiers
  `.pictool.json` à ranger à côté des PDF, dans vos propres dossiers : avec des
  photos et des prénoms, mieux vaut que rien ne s'accumule dans le navigateur.
- **Deux publics**, un seul outil : les réglages avancés restent masqués
  derrière les réglages simples, pour qu'une famille puisse s'en servir sans
  formation.
