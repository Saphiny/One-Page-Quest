# One Page Quest — Règles Officielles de Référence

Ce document constitue la référence unique des règles du jeu **One Page Quest** pour toutes les sessions futures.

## Héros
- **Mercenaire** : commence la partie avec **+25 Or** dans la Bourse.

## Mise en place
- Lancer **5d6**.
- Attribuer manuellement dans le tableau *Valeurs de Faces* :
  - `+1 Force` à **3 dés**
  - `+1 Précision` à **1 dé**
  - `+1 Or` à **1 dé**

## Combinaisons valides
Seuls les dés choisis dans la combinaison comptent ; les autres sont **hors combinaison**.
- **Paire** : 2 dés identiques
- **Double Paire** : 2 paires de valeurs différentes
- **Brelan** : 3 dés identiques
- **Parité** : 5 dés tous pairs (`2, 4, 6`) avec les 3 valeurs présentes, **OU** 5 dés tous impairs (`1, 3, 5`) avec les 3 valeurs présentes
- **Full** : Brelan + Paire différente
- **Carré** : 4 dés identiques
- **Quintuple** : 5 dés identiques

## Calcul de Puissance
- **Force totale** = somme des Forces des Faces utilisées + Force de la Combinaison + bonus d'équipements.
- **Arrondi obligatoire** : si `Force totale >= 20`, arrondir à la dizaine inférieure avant multiplication (ex. `26 -> 20`, `39 -> 30`).
- **Précision totale** = somme des Précisions des Faces utilisées + Précision de la Combinaison + bonus d'équipements (**non arrondie**).
- **Puissance** = `Force arrondie × Précision totale`.
- **Plafond** : maximum **20 Force**, **20 Précision** et **20 Or** par Face ou par Combinaison.

## Résultats de combat
- **Défaite vs Sbire** (`Puissance < Seuil`) : gagne l'Or des Faces utilisées + l'Or de la Combinaison. Passe à l'ennemi suivant. Donne **3 dés** Marchands.
- **Défaite vs Boss** (`Puissance < Seuil`) : **Défaite immédiate**. Proposer de recommencer en conservant **1 équipement** sur la même feuille.
- **Victoire** (`>= Seuil` et `< 2× Seuil`) : `3 Or` par Relance inutilisée + Or Faces + Or Combo. Donne **4 dés** Marchands.
- **Victoire Critique** (`>= 2× Seuil`) : `3 Or` par Relance inutilisée + Or Faces + Or Combo + **Coffre**. Donne **5 dés** Marchands.

## Phase Marchands
- Les **Relances non utilisées en combat** sont transférées et peuvent relancer les dés de Marchands.
- **Apothicaire** (1 dé `1-6` -> améliore une Combinaison) & **Scribe Sans-visage** (1 dé `1-6` -> améliore une Face) : achetables plusieurs fois par visite si plusieurs dés correspondants sont placés.
- **Marie-Agnès** (somme de 2 dés `2-12` -> Équipement) : chaque équipement est unique (**1× par partie**).
- **Types d'équipements** :
  - **Immédiat** : effet appliqué 1× à l'achat.
  - **Combat** : bonus actif pendant le calcul de combat.
  - **Permanent** : actif tant que possédé.
  - **Cumulatif `+`** : ajoute des traits permanents dans les tableaux ; effet **doublé** par l'*Anneau Antique*.

## Ennemis & Coffres

### Acte 1 (4 relances)
- **Sbire 1** (`25+`) — Coffre : `+1 Or` à 1 Face.
- **Sbire 2** (`50+`) — Coffre : `+2 Force` à 2 Combinaisons ayant `0 Force`.
- **Sbire 3** (`75+`) — Coffre : lancer `1d6` -> `+X Force` à 1 Combinaison.
- **Boss 1** (`150+`) :
  - **Crâne** : sans Victoire critique, raye `1` icône sur chaque article de l'Apothicaire.
  - **Coffre** : Coffre d'un Sbire de l'Acte 1.

### Acte 2 (3 relances)
- **Sbire 1** (`200+`) — Coffre : lancer `2d6` -> `+somme` en Or.
- **Sbire 2** (`300+`) — Coffre : `+3 Force` aux Faces `2, 4, 6`.
- **Sbire 3** (`400+`) — Coffre : `+1 Or` aux Faces `2, 4, 6`.
- **Boss 2** (`600+`) :
  - **Crâne** : les Faces paires (`2, 4, 6`) = `0 Force`.
  - **Coffre** : Coffre d'un Sbire de l'Acte 2.

### Acte 3 (3 relances)
- **Sbire 1** (`800+`) — Coffre : `+3 Relances` au prochain combat.
- **Sbire 2** (`1100+`) — Coffre : `+5 Or` par Relance inutilisée de ce combat.
- **Sbire 3** (`1400+`) — Coffre : `+1 Précision` aux Faces absentes de la Combinaison finale.
- **Boss 3** (`2000+`) :
  - **Crâne** : ignorer tous les équipements **OU** payer `40 Or`.
  - **Coffre** : Coffre d'un Sbire de l'Acte 3.

## Mode Infini
- Après le **Boss 3**, effacer les combats, ignorer l'Acte 1 et reprendre à l'Acte 2 avec des seuils multipliés par **×10**.
