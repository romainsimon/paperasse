# Impôts et Taxes des Entreprises en France

## Impôt sur les Sociétés (IS)

### Taux d'IS (2026)

| Tranche de bénéfice | Taux |
|---------------------|------|
| 0 - 42 500 € | 15% (PME) |
| Au-delà de 42 500 € | 25% |

Plafond de 42 500 € pour les exercices clos depuis le 31/12/2022, par période de douze mois (BOI-IS-LIQ-20-10 § 1). Le relèvement à 100 000 € débattu au PLF 2026 n'a pas été retenu dans la loi de finances pour 2026 (loi n° 2026-103 du 19 février 2026).

**Conditions pour le taux réduit PME (15%):**
- CA HT ≤ 10 M€ sur l'exercice, ramené à douze mois. Pour une société qui appartient à un groupe, intégré fiscalement ou non, le seuil s'apprécie sur le CA de l'ensemble du groupe (CE, 13 mars 2025, n° 481538, Sté TDA). Une filiale à 2 M€ dont le groupe fait 30 M€ n'y a donc pas droit
- Capital entièrement libéré
- Capital détenu de manière continue à 75 % au moins par des personnes physiques, ou par une ou plusieurs sociétés qui respectent elles-mêmes la condition de CA et dont le capital, libéré, est détenu directement à 75 % au moins par des personnes physiques (art. 219, I-b CGI ; BOI-IS-LIQ-20-10 § 120). Cas courant : une société détenue par la holding de son dirigeant

### Calcul du Résultat Fiscal

```
Résultat comptable
+ Réintégrations (charges non déductibles)
- Déductions (produits non imposables)
- Déficits reportables
= Résultat fiscal
```

### Charges Non Déductibles (principales)

| Charge | Règle |
|--------|-------|
| Amendes et pénalités | Non déductibles |
| Impôt sur les sociétés | Non déductible |
| Taxe sur véhicules de société | Non déductible |
| Dépenses somptuaires | Non déductibles (chasse, pêche, yachts) |
| Rémunération excessive | Partie excessive non déductible |
| Intérêts compte courant | Plafonnés au taux moyen des prêts bancaires à taux variable de plus de 2 ans (art. 39-1-3° ; 4,33 % pour un exercice clos du 30/06 au 29/09/2026, BOI-BIC-CHG-50-50-30) |

### Acomptes IS

**4 acomptes trimestriels:**

| Acompte | Échéance | Base |
|---------|----------|------|
| 1er | 15 mars | 25% de l'IS N-1 |
| 2ème | 15 juin | 25% de l'IS N-1 |
| 3ème | 15 septembre | 25% de l'IS N-1 |
| 4ème | 15 décembre | 25% de l'IS N-1 |

**Solde:** 15 du 4ème mois suivant la clôture (15 mai pour clôture 31/12)

**Dispense d'acomptes:** IS de référence n'excédant pas 3 000 € (BOI-IS-DECLA-20-10) ; société nouvelle, au cours de son premier exercice, sans condition de montant (BOI-IS-DECLA-20-30 § 1)

### Comptabilisation IS

**Acompte:**
```
  Débit 444 État - IS              X XXX,XX
  Crédit 512 Banque                X XXX,XX
```

**Charge IS en fin d'exercice:**
```
  Débit 695 Impôt sur les bénéfices    X XXX,XX
  Crédit 444 État - IS                 X XXX,XX
```

### Report des Déficits

**En avant (illimité):**
- Report sur bénéfices futurs
- Limité à 1 M€ + 50% du bénéfice excédant 1 M€

**En arrière (carry-back):**
- Report sur bénéfice N-1 uniquement
- Limité à 1 M€
- Génère une créance sur l'État

---

## Impôt sur le Revenu (IR) - Entreprises Individuelles

### BIC (Bénéfices Industriels et Commerciaux)

**Micro-BIC:**
- Seuil 2026 : 203 100 € (ventes) ou 83 600 € (services)
- Abattement: 71% (ventes) ou 50% (services)

**Réel simplifié:**
- Obligations comptables allégées
- Bilan et compte de résultat simplifiés

**Réel normal:**
- Comptabilité complète
- Liasse fiscale complète

### BNC (Bénéfices Non Commerciaux)

**Micro-BNC:**
- Seuil 2026 : 83 600 €
- Abattement: 34%

**Déclaration contrôlée:**
- Comptabilité recettes-dépenses
- Déclaration 2035

### Barème IR 2026 (revenus 2025)

| Tranche | Taux |
|---------|------|
| 0 - 11 600 € | 0% |
| 11 601 - 29 579 € | 11% |
| 29 580 - 84 577 € | 30% |
| 84 578 - 181 917 € | 41% |
| > 181 917 € | 45% |

Revalorisation de +0,9% par rapport à 2025.

---

## Contribution Économique Territoriale (CET)

### CFE (Cotisation Foncière des Entreprises)

**Base:** Valeur locative des biens passibles de taxe foncière.

**Cotisation minimum:** due quand la base de l'établissement principal est inférieure à une base minimum, fixée par la commune ou l'EPCI dans un barème par tranche de chiffre d'affaires ou de recettes HT (art. 1647 D, I, 1 CGI, barème en vigueur depuis le 01/07/2026, décret n° 2026-562 du 29/06/2026). Les montants sont des **bases**, pas des cotisations : la cotisation est cette base multipliée par le taux local.

| CA ou recettes HT de la période de référence | Base minimum |
|---|---|
| ≤ 10 000 € | 250 à 597 € |
| > 10 000 et ≤ 32 600 € | 250 à 1 194 € |
| > 32 600 et ≤ 100 000 € | 250 à 2 509 € |
| > 100 000 et ≤ 250 000 € | 250 à 4 183 € |
| > 250 000 et ≤ 500 000 € | 250 à 5 974 € |
| > 500 000 € | 250 à 7 769 € |

Si la période de référence ne fait pas douze mois, le CA ou les recettes sont ramenés ou portés à douze mois (art. 1647 D, I, 1 ; BOI-IF-CFE-20-20-40-10 § 170). Exemple : 3 000 € HT sur une période de six mois = 6 000 € annualisés, donc pas d'exonération au titre du seuil de 5 000 €.

**Exonérations:**
- Chiffre d'affaires ou recettes hors taxes de la période de référence ≤ 5 000 € : exonération de cotisation minimum (art. 1647 D, I, 1, 3e alinéa CGI ; BOI-IF-CFE-20-20-40-10 § 133 et 170), depuis les impositions de 2019, sous réserve du règlement de minimis (UE) 2023/2831. Cas courant du loueur en meublé ou du micro-entrepreneur à faibles recettes
- Première année de création
- Artisans (sous conditions)
- Certaines zones (ZRR, ZFU, QPV)

**Échéance:** 15 décembre

**Comptabilisation:**
```
  Débit 63511 CFE                  X XXX,XX
  Crédit 512 Banque                X XXX,XX
```

### CVAE (Cotisation sur la Valeur Ajoutée des Entreprises)

**Seuil d'assujettissement:** CA > 500 000 €

**Seuil de paiement:** CA > 500 000 € et VA > 0

**Taux 2026:** 0,28% max (suppression reportée à 2030)

> Note: La baisse prévue dans le PLF 2026 a été abandonnée. Taux maintenu à 0,28%.

**Calcul de la valeur ajoutée:**
```
+ Ventes de marchandises
+ Production vendue
+ Production stockée
+ Production immobilisée
+ Subventions d'exploitation
+ Autres produits de gestion courante
+ Transferts de charges d'exploitation
- Achats de marchandises (variation de stock déduite)
- Achats de matières premières (variation de stock déduite)
- Autres achats et charges externes (sauf loyers, redevances crédit-bail)
= Valeur Ajoutée
```

**Échéances:**
- Acompte 1: 15 juin (50%)
- Acompte 2: 15 septembre (50%)
- Solde: Mai N+1 avec déclaration 1330-CVAE

---

## Autres Impôts et Taxes

### Taxe sur les Véhicules de Société (TVS)

**Deux composantes:**
1. **Composante CO2:** selon émissions ou puissance fiscale
2. **Composante polluants atmosphériques:** selon type de carburant et année

**Exonérations:**
- Véhicules électriques
- Véhicules hybrides (sous conditions)

**Période:** Janvier à décembre
**Échéance:** Janvier N+1 (annexe 2855 à la déclaration CA3)

**Comptabilisation (non déductible IS):**
```
  Débit 63514 TVS                  X XXX,XX
  Crédit 512 Banque                X XXX,XX
```

### Taxe sur les Salaires

**Assujettissement:** Employeurs non soumis à TVA ou soumis partiellement.

**Taux 2026:**
| Tranche salaire annuel | Taux |
|------------------------|------|
| 0 - 9 071 € | 4,25% |
| 9 071 - 18 111 € | 8,50% |
| > 18 111 € | 13,60% |

> Tranches revalorisées selon l'inflation.

**Déclaration:** 2502 annuelle

### Contribution Sociale de Solidarité des Sociétés (C3S)

**Seuil:** CA HT > 19 M€

**Taux:** 0,16%

**Échéance:** 15 mai

### Taxe d'Apprentissage

**Taux:** 0,68% de la masse salariale (0,44% en Alsace-Moselle)

**Composantes:**
- Part principale: 87% (financement formations)
- Solde: 13% (versements aux établissements)

### Formation Professionnelle Continue

**Taux:**
- < 11 salariés: 0,55%
- ≥ 11 salariés: 1%

Versée à l'OPCO.

---

## Crédits et Réductions d'Impôt

### Crédit d'Impôt Recherche (CIR)

**Taux:** 30% des dépenses de R&D (5% au-delà de 100 M€)

**Dépenses éligibles:**
- Salaires chercheurs et techniciens
- Amortissement matériel de recherche
- Brevets
- Sous-traitance R&D

**Plafond:** Pas de plafond

### Crédit d'Impôt Innovation (CII) - PME

**Taux:** 20% des dépenses d'innovation

**Plafond:** 400 000 € de dépenses éligibles

### Crédit d'Impôt Formation Dirigeants

**Montant:** Heures de formation × SMIC horaire
**Plafond:** 40 heures/an

**Doublé pour micro-entreprises.**

---

## Calendrier Fiscal Annuel

### Janvier
- TVS (déclaration et paiement)
- CFE solde si > 3 000 €

### Février
- DSN janvier (cotisations sociales)

### Mars
- Acompte IS 1 (15 mars)
- Liasse fiscale exercices clos 30/11

### Avril
- Liasse fiscale exercices clos 31/12 (2ème jour ouvré suivant 1er mai)

### Mai
- Solde IS exercices clos 31/12 (15 mai)
- CA12 régime simplifié TVA
- CVAE solde et déclaration

### Juin
- Acompte IS 2 (15 juin)
- CVAE acompte 1 (15 juin)

### Juillet
- Acompte TVA régime simplifié

### Septembre
- Acompte IS 3 (15 septembre)
- CVAE acompte 2 (15 septembre)

### Décembre
- Acompte IS 4 (15 décembre)
- CFE (15 décembre)
- Acompte TVA régime simplifié

---

## Obligations Déclaratives

### Liasse Fiscale (formulaires principaux)

**IS:**
- 2065: Déclaration de résultat
- 2050 à 2059: Tableaux comptables et fiscaux

**IR (BIC réel):**
- 2031: Déclaration de résultat
- 2050 à 2059: Tableaux

**IR (BNC):**
- 2035: Déclaration de résultat

### Délais

| Clôture | Échéance liasse |
|---------|-----------------|
| 31/12 | 2ème jour ouvré après 1er mai |
| Autre date | 3 mois après clôture |
