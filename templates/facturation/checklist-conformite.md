# Checklist de Conformité Facturation Électronique 2026

## Informations entreprise

```
Entreprise : {{company.name}}
SIREN : {{company.siren}}
Forme : {{company.legal_form}}
Régime TVA : {{regime_tva}}
Taille : {{taille}} (micro / PME / ETI / GE)
```

## Échéances

```
- [ ] Réception e-factures : 1er septembre 2026
- [ ] Émission e-factures : 1er septembre {{2026 si GE/ETI, 2027 si PME/micro}}
- [ ] E-reporting : même date que l'émission
```

## Étape 1 : Choix de la PA (à faire maintenant)

```
- [ ] Identifier la PA adaptée (voir arbre de décision)
- [ ] Vérifier sur impots.gouv.fr que la PA est bien immatriculée
- [ ] Créer un compte sur la PA
- [ ] Renseigner les informations entreprise (SIREN, TVA, adresse)
```

## Étape 2 : Réception (avant sept. 2026)

```
- [ ] Configurer la réception sur la PA
- [ ] Tester la réception d'une facture de test
- [ ] Informer les fournisseurs principaux de votre PA de réception
- [ ] Vérifier que la PA archive les factures reçues (10 ans, LPF art. L. 102 B)
```

## Étape 3 : Émission (avant sept. 2026 ou 2027)

```
- [ ] Mettre à jour les modèles de factures (nouvelles mentions : sept. 2026 si GE/ETI, sept. 2027 si PME/micro)
     - [ ] SIREN du client (B2B)
     - [ ] Catégorie d'opération (biens / services / mixte)
     - [ ] Adresse de livraison (si différente)
     - [ ] Option TVA sur les débits (si applicable)
- [ ] Configurer l'émission sur la PA
- [ ] Tester l'émission d'une facture de test
- [ ] Vérifier le format (Factur-X / UBL / CII)
- [ ] Vérifier la numérotation (séquence continue)
```

## Étape 4 : E-reporting (avant sept. 2026 ou 2027)

```
- [ ] Identifier les opérations concernées :
     - [ ] Ventes B2C (particuliers)
     - [ ] Ventes à des entreprises étrangères
     - [ ] Encaissements (si TVA à l'encaissement)
- [ ] Configurer l'e-reporting sur la PA
- [ ] Définir la fréquence de transmission selon le régime de TVA (par décade, mensuelle ou par bimestre civil)
- [ ] Tester une transmission de test
```

## Étape 5 : Processus internes

```
- [ ] Documenter le nouveau processus de facturation
- [ ] Former les personnes impliquées
- [ ] Mettre à jour le processus de rapprochement bancaire
- [ ] Vérifier la compatibilité avec le logiciel de comptabilité
```

## Vérification finale

```
- [ ] Factures émises conformes (toutes les mentions obligatoires)
- [ ] Factures reçues accessibles et archivées
- [ ] E-reporting configuré et testé
- [ ] Conservation 10 ans en format informatique assurée (LPF art. L. 102 B)
- [ ] Numérotation continue et sans trous
```
