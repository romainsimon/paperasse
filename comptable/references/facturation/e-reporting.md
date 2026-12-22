# E-reporting

## Définition

L'e-reporting est la transmission de données de transaction et de paiement à l'administration fiscale (DGFiP), via la PA choisie, pour les opérations **non couvertes** par la facturation électronique B2B domestique, ainsi que pour les encaissements.

L'e-reporting de transactions ne concerne pas les factures B2B entre assujettis en France (celles-ci sont déjà transmises via la facturation électronique). Il couvre les "angles morts" : B2C et international. Les données de paiement sont dues aussi sur les factures B2B domestiques quand la TVA est exigible à l'encaissement.

## Calendrier

| Qui | Obligation e-reporting |
|-----|----------------------|
| Grandes entreprises et ETI | 1er septembre 2026 |
| PME et micro-entreprises | 1er septembre 2027 |

## Les deux composantes

### 1. E-reporting de transactions

Concerne les opérations avec :
- Des **non-assujettis** (particuliers, associations exonérées) : ventes B2C
- Des **entreprises étrangères** (hors France) : ventes export, prestations intra-UE

**Données à transmettre :**

Pour les transactions avec des non-assujettis (B2C) :
- SIREN du vendeur et période de transmission
- Date des transactions, données globalisées **par jour**, et devise
- Catégorie de transaction (livraisons de biens, prestations de services, etc.)
- Base HT et TVA par taux, et total de la TVA due en France
- Mention de l'option pour les débits, le cas échéant

Sources : art. 242 nonies M de l'annexe II et 41 septies L de l'annexe IV au CGI ; BOI-TVA-DECLA-20-30-50-20.

Pour les transactions avec des entreprises étrangères :
- Mêmes données qu'une facture B2B (identité des parties, montants, TVA)
- Numéro TVA intracommunautaire au lieu du SIREN

### 2. E-reporting de paiement

Concerne les **encaissements** liés aux prestations de services, pour lesquelles la TVA est exigible à l'encaissement (régime par défaut pour les services, et acomptes), que l'opération relève de la facturation électronique B2B domestique ou de l'e-reporting de transactions (art. 290 A CGI). En B2B domestique, pas de fichier séparé : les données passent par le statut « Encaissée » de la facture (numéro, date, montant par taux de TVA).

**Données à transmettre :**
- Date de l'encaissement
- Montant encaissé
- Ventilation par taux de TVA

**Qui est concerné :** les entreprises qui encaissent des prestations de services (sauf option pour les débits) ou des acomptes, **y compris en franchise en base** (art. 242 nonies P, III, 2° de l'annexe II au CGI ; BOI-TVA-DECLA-20-30-60 §180).

**Qui n'est pas concerné :** les opérations dont la TVA n'est pas exigible à l'encaissement (livraisons de biens hors acomptes, option pour les débits) et les opérations autoliquidées.

## Fréquence de transmission

La fréquence dépend du régime TVA de l'entreprise :

| Régime TVA | Données de transaction | Données de paiement |
|-----------|------------------------|---------------------|
| Réel normal mensuel | 3 par mois (1-10, 11-20, 21 à la fin), sous 10 jours après chaque période | 1 par mois, sous 10 jours après la fin du mois |
| Réel normal trimestriel | 1 par mois, sous 10 jours après la fin du mois | 1 par mois, sous 10 jours après la fin du mois |
| Réel simplifié (supprimé à compter du 1er janvier 2027) | 1 par mois, entre le 25 et la fin du mois suivant | 1 par mois, entre le 25 et la fin du mois suivant |
| Franchise en base | 1 par bimestre civil (janvier-février, mars-avril, etc.), entre le 25 et la fin du mois suivant | 1 par bimestre civil, entre le 25 et la fin du mois suivant |

Sans opération sur la période, aucune transmission n'est attendue. Le réel simplifié bascule au réel normal (trimestriel ou mensuel) ; un exercice décalé ne bascule qu'après la clôture de l'exercice 2026/2027.

Sources : art. 242 nonies O et P de l'annexe II au CGI (décret n° 2026-677 du 27 juillet 2026) ; art. 41 septies M et P de l'annexe IV ; BOI-TVA-DECLA-20-30-50-30 et BOI-TVA-DECLA-20-30-60 ; impots.gouv.fr, actualité du 22/09/2026 sur la suppression du régime simplifié.

## Cas pratiques

### SaaS B2C (Stripe)

Entreprise SaaS qui vend à des particuliers via Stripe :
- **E-reporting de transactions** : transmettre les totaux B2C globalisés par jour (bases HT + TVA par taux)
- **E-reporting de paiement** : transmettre les encaissements (dates + montants par taux TVA)
- La PA gère la transmission si les données sont saisies/importées

### Prestations intra-UE

Entreprise qui facture des clients B2B dans l'UE :
- **E-reporting de transactions** : transmettre les données de chaque facture (pas de SIREN, utiliser numéro TVA intracom)
- L'autoliquidation s'applique (TVA due par le preneur)

### Franchise en base avec ventes B2C

Auto-entrepreneur en franchise qui vend à des particuliers :
- **E-reporting de transactions** : totaux globalisés par jour (pas de TVA car franchise), transmis par bimestre civil
- **E-reporting de paiement** : dû pour les prestations de services, encaissements globalisés par jour, transmis par bimestre civil

### Ventes export (hors UE)

- **E-reporting de transactions** : transmettre les données des factures export
- TVA exonérée (art. 262 I du CGI)

## En pratique

La PA choisie gère la transmission des données d'e-reporting. L'entreprise doit :

1. **Saisir ou importer** les données de ventes B2C et internationales dans sa PA
2. **Confirmer** les données avant chaque transmission
3. **Vérifier** que la PA transmet dans les délais

Pour les utilisateurs de Stripe : certaines PA proposent des connecteurs Stripe qui importent automatiquement les données de transaction. Vérifier lors du choix de PA.

## Sanctions

Amende de **500 EUR par transmission manquante** en e-reporting, plafonnée à 15 000 EUR par année civile (art. 1788 D CGI, version en vigueur au 21/02/2026). Pour une plateforme agréée défaillante : 750 EUR par transmission, plafond 100 000 EUR par année civile.
