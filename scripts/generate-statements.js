#!/usr/bin/env node

/**
 * Generateur d'etats financiers (Bilan + Compte de Resultat)
 *
 * Lit data/journal-entries.json et company.json
 * Produit : output/bilan.md, output/compte-de-resultat.md, output/balance.md,
 *           output/balance-mouvements.csv
 *
 * Usage:
 *   node scripts/generate-statements.js
 *   node scripts/generate-statements.js --output /chemin/sortie
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

function loadCompany() {
  const p = path.join(ROOT, 'company.json');
  if (!fs.existsSync(p)) {
    console.error('Erreur : company.json introuvable.');
    console.error('Copiez company.example.json vers company.json et remplissez vos informations.');
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function loadPCG() {
  const pcgFiles = fs.readdirSync(path.join(ROOT, 'data')).filter(f => f.match(/^pcg_\d{4}\.json$/));
  if (pcgFiles.length === 0) return {};
  const pcg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', pcgFiles[pcgFiles.length - 1]), 'utf8'));
  const map = {};
  for (const entry of (pcg.flat || [])) {
    map[String(entry.number)] = entry.label;
  }
  return map;
}

// Comptes subdivises absents du PCG (768000, 622700) : libelle de la racine
// la plus longue connue (768, 6227)
function completerLibelles(pcgNames, accounts) {
  for (const acct of Object.keys(accounts)) {
    for (let racine = acct; !pcgNames[acct] && racine.length > 1; racine = racine.slice(0, -1)) {
      if (pcgNames[racine]) pcgNames[acct] = pcgNames[racine];
    }
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function round2(n) {
  return Math.round(n * 100) / 100;
}

function fmt(n) {
  return round2(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatPeriod(company) {
  const start = new Date(company.fiscal_year.start);
  const end = new Date(company.fiscal_year.end);
  const fmtDate = (d) => d.toLocaleDateString('fr-FR');
  return fmtDate(start) + ' au ' + fmtDate(end);
}

function daysInPeriod(company) {
  const start = new Date(company.fiscal_year.start);
  const end = new Date(company.fiscal_year.end);
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
}

// ---------------------------------------------------------------------------
// Account balances
// ---------------------------------------------------------------------------

function computeBalances(entries) {
  const accounts = {};
  for (const entry of entries) {
    for (const line of entry.lines) {
      const acct = String(line.account);
      if (!accounts[acct]) accounts[acct] = { debit: 0, credit: 0 };
      accounts[acct].debit += line.debit || 0;
      accounts[acct].credit += line.credit || 0;
    }
  }
  return accounts;
}

function solde(accounts, acct) {
  if (!accounts[acct]) return 0;
  return round2(accounts[acct].debit - accounts[acct].credit);
}

function soldeCrediteur(accounts, acct) {
  return -solde(accounts, acct);
}

/**
 * Collect all accounts whose number starts with the given prefix.
 * Returns the sum of debit balances (for class 2, 5, 6) or credit balances (for class 1, 4, 7).
 */
function sumAccountsStartingWith(accounts, prefix) {
  let totalDebit = 0;
  let totalCredit = 0;
  for (const [acct, bal] of Object.entries(accounts)) {
    if (acct.startsWith(prefix)) {
      totalDebit += bal.debit;
      totalCredit += bal.credit;
    }
  }
  return { debit: round2(totalDebit), credit: round2(totalCredit), solde: round2(totalDebit - totalCredit) };
}

// ---------------------------------------------------------------------------
// Compte de Resultat
// ---------------------------------------------------------------------------

// Rubrique d'un compte de charges ou de produits : dotations et reprises
// 686/786 financieres, 687/787 exceptionnelles, 681/781 d'exploitation
// (796/797 : anciens transferts de charges)
function rubriqueResultat(acct) {
  if (/^(66|686|76|786|796)/.test(acct)) return 'financier';
  if (/^(67|687|77|787|797)/.test(acct)) return 'exceptionnel';
  if (acct.startsWith('691')) return 'participation';
  if (acct.startsWith('69')) return 'impot';
  return 'exploitation';
}

function generatePL(accounts, company, pcgNames) {
  const period = formatPeriod(company);
  const firstYear = company.fiscal_year.is_first_year ? ' (premier exercice)' : '';

  let md = '# Compte de Resultat\n\n';
  md += 'Exercice : ' + period + firstYear + '\n\n';
  md += '---\n\n';

  // Collect all class 7 accounts (produits) and class 6 accounts (charges)
  const class7 = {};
  const class6 = {};
  for (const [acct, bal] of Object.entries(accounts)) {
    if (acct.startsWith('7')) class7[acct] = bal;
    if (acct.startsWith('6')) class6[acct] = bal;
  }

  // --- PRODUITS ---
  md += '## I. PRODUITS D\'EXPLOITATION\n\n';
  md += '| Poste | Montant |\n';
  md += '|-------|--------:|\n';

  // Chiffre d'affaires (70x)
  let totalCA = 0;
  const caAccounts = Object.entries(class7)
    .filter(([a]) => a.startsWith('70'))
    .sort(([a], [b]) => a.localeCompare(b));

  if (caAccounts.length > 0) {
    md += '| Chiffre d\'affaires net | |\n';
    for (const [acct, bal] of caAccounts) {
      const amount = round2(bal.credit - bal.debit);
      totalCA += amount;
      const name = pcgNames[acct] || acct;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' |\n';
    }
    md += '| **Total chiffre d\'affaires** | **' + fmt(totalCA) + '** |\n';
    md += '| | |\n';
  }

  // Autres produits d'exploitation (71-75, 781)
  let totalAutresProduits = 0;
  const autresProduitsAccounts = Object.entries(class7)
    .filter(([a]) => !a.startsWith('70') && rubriqueResultat(a) === 'exploitation')
    .sort(([a], [b]) => a.localeCompare(b));

  if (autresProduitsAccounts.length > 0) {
    md += '| Autres produits | |\n';
    for (const [acct, bal] of autresProduitsAccounts) {
      const amount = round2(bal.credit - bal.debit);
      totalAutresProduits += amount;
      const name = pcgNames[acct] || acct;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' |\n';
    }
  }

  const produitsExploitation = round2(totalCA + totalAutresProduits);
  md += '| **Total produits d\'exploitation** | **' + fmt(produitsExploitation) + '** |\n';
  md += '\n';

  // --- CHARGES ---
  md += '## II. CHARGES D\'EXPLOITATION\n\n';
  md += '| Poste | Montant |\n';
  md += '|-------|--------:|\n';

  // Group charges by category
  const chargeGroups = {
    '60': { label: 'Achats consommes', accounts: [] },
    '61': { label: 'Services exterieurs', accounts: [] },
    '62': { label: 'Autres services exterieurs', accounts: [] },
    '63': { label: 'Impots et taxes', accounts: [] },
    '64': { label: 'Charges de personnel', accounts: [] },
    '65': { label: 'Autres charges de gestion courante', accounts: [] },
    '68': { label: 'Dotations aux amortissements et provisions', accounts: [] },
  };

  for (const [acct, bal] of Object.entries(class6).sort(([a], [b]) => a.localeCompare(b))) {
    const prefix = acct.substring(0, 2);
    if (chargeGroups[prefix] && rubriqueResultat(acct) === 'exploitation') {
      chargeGroups[prefix].accounts.push([acct, bal]);
    }
  }

  let chargesExploitation = 0;

  for (const [prefix, group] of Object.entries(chargeGroups)) {
    if (group.accounts.length === 0) continue;

    md += '| **' + group.label + '** | |\n';
    let groupTotal = 0;

    for (const [acct, bal] of group.accounts) {
      const amount = round2(bal.debit - bal.credit);
      groupTotal += amount;
      const name = pcgNames[acct] || acct;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' |\n';
    }

    md += '| &nbsp;&nbsp;*Sous-total* | *' + fmt(groupTotal) + '* |\n';
    md += '| | |\n';
    chargesExploitation += groupTotal;
  }

  chargesExploitation = round2(chargesExploitation);
  md += '| **Total charges d\'exploitation** | **' + fmt(chargesExploitation) + '** |\n';
  md += '\n';

  // --- FINANCIER, EXCEPTIONNEL, IMPOTS : une ligne par compte ---
  const section = (titre, classe, rubrique, produit) => {
    const comptes = Object.entries(classe)
      .filter(([a]) => rubriqueResultat(a) === rubrique)
      .sort(([a], [b]) => a.localeCompare(b));
    if (comptes.length === 0) return 0;
    md += '## ' + titre + '\n\n';
    md += '| Poste | Montant |\n';
    md += '|-------|--------:|\n';
    let total = 0;
    for (const [acct, bal] of comptes) {
      const amount = round2(produit ? bal.credit - bal.debit : bal.debit - bal.credit);
      total += amount;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + (pcgNames[acct] || acct) + ' | ' + fmt(amount) + ' |\n';
    }
    total = round2(total);
    md += '| **Total** | **' + fmt(total) + '** |\n\n';
    return total;
  };
  const produitsFinanciers = section('III. PRODUITS FINANCIERS', class7, 'financier', true);
  const chargesFinancieres = section('IV. CHARGES FINANCIERES', class6, 'financier', false);
  const produitsExceptionnels = section('V. PRODUITS EXCEPTIONNELS', class7, 'exceptionnel', true);
  const chargesExceptionnelles = section('VI. CHARGES EXCEPTIONNELLES', class6, 'exceptionnel', false);
  const participation = section('VII. PARTICIPATION DES SALARIES AUX RESULTATS', class6, 'participation', false);
  const isAmount = section('VIII. IMPOTS SUR LES BENEFICES', class6, 'impot', false);

  // --- RESULTAT ---
  const totalProduits = round2(produitsExploitation + produitsFinanciers + produitsExceptionnels);
  const totalCharges = round2(chargesExploitation + chargesFinancieres + chargesExceptionnelles + participation + isAmount);
  const resultatExploitation = round2(produitsExploitation - chargesExploitation);
  const resultatFinancier = round2(produitsFinanciers - chargesFinancieres);
  const resultatCourant = round2(resultatExploitation + resultatFinancier);
  const resultatExceptionnel = round2(produitsExceptionnels - chargesExceptionnelles);
  const resultatNet = round2(totalProduits - totalCharges);

  md += '## RESULTAT\n\n';
  md += '| | Montant |\n';
  md += '|--|--------:|\n';
  md += '| Resultat d\'exploitation (I - II) | ' + fmt(resultatExploitation) + ' |\n';
  md += '| Resultat financier (III - IV) | ' + fmt(resultatFinancier) + ' |\n';
  md += '| **Resultat courant avant impot** | **' + fmt(resultatCourant) + '** |\n';
  md += '| Resultat exceptionnel (V - VI) | ' + fmt(resultatExceptionnel) + ' |\n';
  if (participation !== 0) md += '| Participation des salaries (VII) | ' + fmt(participation) + ' |\n';
  md += '| Impots sur les benefices (VIII) | ' + fmt(isAmount) + ' |\n';
  md += '| **Resultat net** | **' + fmt(resultatNet) + '** |\n';

  return { md, totalProduits, totalCharges, resultatExploitation, resultatFinancier, resultatCourant, resultatExceptionnel, participation, isAmount, resultatNet };
}

// ---------------------------------------------------------------------------
// Bilan
// ---------------------------------------------------------------------------

function generateBilan(accounts, company, pcgNames, plData) {
  const endDate = new Date(company.fiscal_year.end).toLocaleDateString('fr-FR');
  const firstYear = company.fiscal_year.is_first_year ? ' (premier exercice)' : '';

  let md = '# Bilan\n\n';
  md += 'Au ' + endDate + firstYear + '\n\n';
  md += '---\n\n';

  // ==================== ACTIF ====================
  md += '## ACTIF\n\n';
  md += '| Poste | Brut | Amort./Deprec. | Net |\n';
  md += '|-------|-----:|---------------:|----:|\n';

  // Comptes effectivement repris au bilan : le controle final liste les
  // comptes des classes 1 a 5 a solde non nul qui n'y figurent pas.
  const presented = new Set();

  // Depreciations de l'actif circulant (39x, 49x, 59x) : deduites dans la
  // colonne "Amort./Deprec.", sur une ligne propre (PCG, art. 821-1).
  function depreciationLines(prefix) {
    let total = 0;
    for (const [acct, bal] of Object.entries(accounts)
      .filter(([a]) => a.startsWith(prefix))
      .sort(([a], [b]) => a.localeCompare(b))) {
      const dep = round2(bal.credit - bal.debit);
      if (Math.abs(dep) >= 0.01) {
        const name = pcgNames[acct] || acct;
        md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | | ' + fmt(dep) + ' | ' + fmt(round2(-dep)) + ' |\n';
        total += dep;
        presented.add(acct);
      }
    }
    return round2(total);
  }

  // Rubrique propre (169, 476 a l'actif, 477 au passif) : titre, une ligne
  // par compte a solde non nul, ligne vide. Montant positif = solde normal.
  function rubrique(prefix, title, side) {
    const rows = Object.entries(accounts)
      .filter(([a]) => a.startsWith(prefix))
      .map(([a, bal]) => [a, round2(side === 'actif' ? bal.debit - bal.credit : bal.credit - bal.debit)])
      .filter(([, amount]) => Math.abs(amount) >= 0.01)
      .sort(([a], [b]) => a.localeCompare(b));
    if (rows.length === 0) return 0;
    const blank = side === 'actif' ? '| | | |' : '|';
    md += '| **' + title + '** ' + blank + '\n';
    let total = 0;
    for (const [acct, amount] of rows) {
      const name = pcgNames[acct] || acct;
      md += side === 'actif'
        ? '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' | | ' + fmt(amount) + ' |\n'
        : '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' |\n';
      total += amount;
      presented.add(acct);
    }
    md += '| ' + blank + '\n';
    return round2(total);
  }

  // Immobilisations (class 2, excluding 28x amortissements and 29x depreciations)
  const immoAccounts = Object.entries(accounts)
    .filter(([a]) => a.startsWith('2') && !a.startsWith('28') && !a.startsWith('29'))
    .sort(([a], [b]) => a.localeCompare(b));

  const amortAccounts = Object.entries(accounts)
    .filter(([a]) => a.startsWith('28') || a.startsWith('29'))
    .sort(([a], [b]) => a.localeCompare(b));

  let totalImmoBrut = 0;
  let totalAmort = 0;

  // Les 28x/29x suivent la meme ventilation que le compte d'immobilisation
  // (PCG), mais les exports completent les numeros a 6 chiffres : 281000
  // amortit 210000, 281830 amortit 218300, 28183 amortit 2183. On apparie
  // donc par racine (zeros finaux retires, 8/9 en 2e position retire).
  // Sans appariement sur : '28'/'29' nus (non ventiles dans le PCG) et
  // racines ambigues (ex. 21 et 210000 dans la meme balance) -> ligne propre.
  const rootOf = (acct) => acct.replace(/0+$/, '') || acct;
  const immoByRoot = new Map();
  const ambiguousRoots = new Set();
  for (const [acct] of immoAccounts) {
    const root = rootOf(acct);
    if (immoByRoot.has(root)) ambiguousRoots.add(root);
    else immoByRoot.set(root, acct);
  }
  const amortByImmo = new Map();
  const orphanAmort = [];
  for (const [acct, bal] of amortAccounts) {
    const amount = round2(bal.credit - bal.debit);
    const targetRoot = '2' + rootOf(acct).substring(2);
    const target = (acct === '28' || acct === '29' || ambiguousRoots.has(targetRoot))
      ? undefined
      : immoByRoot.get(targetRoot);
    if (target !== undefined) {
      amortByImmo.set(target, round2((amortByImmo.get(target) || 0) + amount));
      presented.add(acct);
    } else if (Math.abs(amount) >= 0.01) {
      orphanAmort.push([acct, amount]);
    }
  }

  if (immoAccounts.length > 0 || orphanAmort.length > 0) {
    md += '| **ACTIF IMMOBILISE** | | | |\n';

    for (const [acct, bal] of immoAccounts) {
      const brut = round2(bal.debit - bal.credit);
      const amort = amortByImmo.get(acct) || 0;
      const net = round2(brut - amort);
      const name = pcgNames[acct] || acct;

      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(brut) + ' | ' + fmt(amort) + ' | ' + fmt(net) + ' |\n';
      totalImmoBrut += brut;
      totalAmort += amort;
      presented.add(acct);
    }

    // 28x/29x sans immobilisation brute appariee : ligne propre pour que la
    // depreciation reste visible et que le total actif reste exact
    for (const [acct, amort] of orphanAmort) {
      const name = pcgNames[acct] || acct;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | | ' + fmt(amort) + ' | ' + fmt(round2(-amort)) + ' |\n';
      totalAmort += amort;
      presented.add(acct);
    }

    md += '| **Total actif immobilise** | **' + fmt(totalImmoBrut) + '** | **' + fmt(totalAmort) + '** | **' + fmt(round2(totalImmoBrut - totalAmort)) + '** |\n';
    md += '| | | | |\n';
  }

  // Actif circulant (class 3 stocks, class 41x creances)
  md += '| **ACTIF CIRCULANT** | | | |\n';

  // Stocks (class 3)
  const stockAccounts = Object.entries(accounts)
    .filter(([a]) => a.startsWith('3') && !a.startsWith('39'))
    .sort(([a], [b]) => a.localeCompare(b));

  let totalStocks = 0;
  for (const [acct, bal] of stockAccounts) {
    const amount = round2(bal.debit - bal.credit);
    if (Math.abs(amount) >= 0.01) {
      const name = pcgNames[acct] || acct;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' | | ' + fmt(amount) + ' |\n';
      totalStocks += amount;
      presented.add(acct);
    }
  }
  const totalDepStocks = depreciationLines('39');

  // Creances : comptes de tiers (classe 4, hors 49x) a solde debiteur.
  // Chaque compte est classe selon le sens de son solde, quel que soit son
  // numero (455 debiteur, 467, 4456, 486 CCA...) : un compte debiteur a
  // l'actif, un compte crediteur au passif (dettes ci-dessous).
  const isEcartConversion = (a) => a.startsWith('476') || a.startsWith('477');
  const creanceAccounts = Object.entries(accounts)
    .filter(([a]) => a.startsWith('4') && !a.startsWith('49') && !isEcartConversion(a))
    .sort(([a], [b]) => a.localeCompare(b));

  let totalCreances = 0;
  for (const [acct, bal] of creanceAccounts) {
    const amount = round2(bal.debit - bal.credit);
    if (amount >= 0.01) {
      const name = pcgNames[acct] || acct;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' | | ' + fmt(amount) + ' |\n';
      totalCreances += amount;
      presented.add(acct);
    }
  }
  const totalDepCreances = depreciationLines('49');

  // Tresorerie (class 5)
  md += '| | | | |\n';
  md += '| **TRESORERIE** | | | |\n';

  const tresoAccounts = Object.entries(accounts)
    .filter(([a]) => a.startsWith('5') && !a.startsWith('59'))
    .sort(([a], [b]) => a.localeCompare(b));

  let totalTreso = 0;
  for (const [acct, bal] of tresoAccounts) {
    const amount = round2(bal.debit - bal.credit);
    if (amount >= 0.01) {
      const name = pcgNames[acct] || acct;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' | | ' + fmt(amount) + ' |\n';
      totalTreso += amount;
      presented.add(acct);
    }
  }
  const totalDepTreso = depreciationLines('59');
  const tresoNet = round2(totalTreso - totalDepTreso);
  const depCell = totalDepTreso ? ' **' + fmt(totalDepTreso) + '** ' : ' ';
  md += '| **Total tresorerie** | **' + fmt(totalTreso) + '** |' + depCell + '| **' + fmt(tresoNet) + '** |\n';
  md += '| | | | |\n';

  // Primes de remboursement des emprunts (169, solde debiteur) et ecarts de
  // conversion actif (476) : rubriques propres de l'actif (PCG, art. 821-1)
  const totalPrimes = rubrique('169', 'PRIMES DE REMBOURSEMENT DES EMPRUNTS', 'actif');
  const totalEcartsActif = rubrique('476', 'ECARTS DE CONVERSION ET DIFFERENCES D\'EVALUATION - ACTIF', 'actif');

  const totalActif = round2(totalImmoBrut - totalAmort + totalStocks - totalDepStocks
    + totalCreances - totalDepCreances + tresoNet + totalPrimes + totalEcartsActif);
  md += '| **TOTAL ACTIF** | | | **' + fmt(totalActif) + '** |\n';
  md += '\n---\n\n';

  // ==================== PASSIF ====================
  md += '## PASSIF\n\n';
  md += '| Poste | Montant |\n';
  md += '|-------|--------:|\n';

  // Capitaux propres (class 1, excluding provisions 15x)
  md += '| **CAPITAUX PROPRES** | |\n';

  const cpAccounts = Object.entries(accounts)
    .filter(([a]) => a.startsWith('1') && !a.startsWith('15') && !a.startsWith('16'))
    .sort(([a], [b]) => a.localeCompare(b));

  let totalCP = 0;
  for (const [acct, bal] of cpAccounts) {
    const amount = round2(bal.credit - bal.debit);
    if (Math.abs(amount) >= 0.01) {
      const name = pcgNames[acct] || acct;
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' |\n';
      totalCP += amount;
      presented.add(acct);
    }
  }

  // Add resultat net
  md += '| &nbsp;&nbsp;Resultat de l\'exercice | ' + fmt(plData.resultatNet) + ' |\n';
  totalCP = round2(totalCP + plData.resultatNet);
  md += '| **Total capitaux propres** | **' + fmt(totalCP) + '** |\n';
  md += '| | |\n';

  // Provisions (15x)
  const provAccounts = Object.entries(accounts)
    .filter(([a]) => a.startsWith('15'))
    .sort(([a], [b]) => a.localeCompare(b));

  let totalProvisions = 0;
  if (provAccounts.length > 0) {
    md += '| **PROVISIONS** | |\n';
    for (const [acct, bal] of provAccounts) {
      const amount = round2(bal.credit - bal.debit);
      if (Math.abs(amount) >= 0.01) {
        const name = pcgNames[acct] || acct;
        md += '| &nbsp;&nbsp;' + acct + ' — ' + name + ' | ' + fmt(amount) + ' |\n';
        totalProvisions += amount;
        presented.add(acct);
      }
    }
    md += '| **Total provisions** | **' + fmt(totalProvisions) + '** |\n';
    md += '| | |\n';
  }

  // Dettes (16x emprunts, comptes de tiers a solde crediteur : 40x, 42x,
  // 43x, 44x dont TVA collectee, 455, 419, 457, 467, 487 PCA..., et comptes
  // financiers a solde crediteur : 512 en decouvert, 519 concours bancaires)
  md += '| **DETTES** | |\n';

  const detteAccounts = Object.entries(accounts)
    .filter(([a]) => (a.startsWith('16') && !a.startsWith('169'))
      || (a.startsWith('4') && !a.startsWith('49') && !isEcartConversion(a))
      || (a.startsWith('5') && !a.startsWith('59')))
    .sort(([a], [b]) => a.localeCompare(b));

  let totalDettes = 0;
  for (const [acct, bal] of detteAccounts) {
    const amount = round2(bal.credit - bal.debit);
    if (amount >= 0.01) {
      const name = pcgNames[acct] || acct;
      // Client crediteur (411 en avance, hors 419) ou banque en decouvert
      // (51x hors 519) : signale
      const suffix = (acct.startsWith('41') && !acct.startsWith('419'))
        || (acct.startsWith('51') && !acct.startsWith('519')) ? ' (solde crediteur)' : '';
      md += '| &nbsp;&nbsp;' + acct + ' — ' + name + suffix + ' | ' + fmt(amount) + ' |\n';
      totalDettes += amount;
      presented.add(acct);
    }
  }

  md += '| **Total dettes** | **' + fmt(totalDettes) + '** |\n';
  md += '| | |\n';

  // Ecarts de conversion passif (477) : rubrique propre du passif
  const totalEcartsPassif = rubrique('477', 'ECARTS DE CONVERSION ET DIFFERENCES D\'EVALUATION - PASSIF', 'passif');

  const totalPassif = round2(totalCP + totalProvisions + totalDettes + totalEcartsPassif);
  md += '| **TOTAL PASSIF** | **' + fmt(totalPassif) + '** |\n';
  md += '\n---\n\n';

  // Verification
  md += '## Verification\n\n';
  const ecart = round2(totalActif - totalPassif);
  md += '| | Montant |\n';
  md += '|--|--------:|\n';
  md += '| Total Actif | ' + fmt(totalActif) + ' |\n';
  md += '| Total Passif | ' + fmt(totalPassif) + ' |\n';
  md += '| Ecart | ' + fmt(ecart) + ' |\n';
  md += '\n';

  if (Math.abs(ecart) < 0.01) {
    md += '**Le bilan est equilibre.**\n';
  } else {
    md += '**Ecart de ' + fmt(Math.abs(ecart)) + ' EUR. A investiguer.**\n';
  }

  // Comptes de bilan (classes 1 a 5) a solde non nul absents de l'actif et du passif
  const unpresented = Object.entries(accounts)
    .filter(([a]) => /^[1-5]/.test(a) && !presented.has(a))
    .map(([a, bal]) => [a, round2(bal.debit - bal.credit)])
    .filter(([, solde]) => Math.abs(solde) >= 0.01)
    .sort(([a], [b]) => a.localeCompare(b));
  if (unpresented.length > 0) {
    md += '\nComptes de la balance non repris au bilan :\n\n';
    for (const [a, solde] of unpresented) {
      md += '- ' + a + ' — ' + (pcgNames[a] || a) + ' : solde ' + (solde > 0 ? 'debiteur ' : 'crediteur ') + fmt(Math.abs(solde)) + ' EUR\n';
    }
  }

  return { md, totalActif, totalPassif, ecart, unpresented };
}

// Controle final : un compte repris ni a l'actif ni au passif ne doit pas
// passer inapercu.
function checkBilanEquilibre({ totalActif, totalPassif, ecart, unpresented = [] }) {
  if (Math.abs(ecart) >= 0.01) {
    const absents = unpresented.length > 0
      ? ' Comptes de la balance non repris au bilan : '
        + unpresented.map(([a, solde]) => a + ' (solde ' + (solde > 0 ? 'debiteur ' : 'crediteur ') + fmt(Math.abs(solde)) + ')').join(', ') + '.'
      : ' Tous les comptes des classes 1 a 5 sont repris : verifier l\'equilibre des ecritures et le resultat.';
    throw new Error('Bilan desequilibre : Actif ' + fmt(totalActif) + ' EUR, Passif '
      + fmt(totalPassif) + ' EUR, ecart ' + fmt(ecart) + ' EUR.' + absents);
  }
}

// ---------------------------------------------------------------------------
// Balance Generale
// ---------------------------------------------------------------------------

function generateBalance(accounts, company, pcgNames) {
  const period = formatPeriod(company);
  let md = '# Balance Generale\n\n';
  md += 'Exercice : ' + period + '\n\n';
  md += '---\n\n';

  md += '| Compte | Libelle | Total Debit | Total Credit | Solde Debiteur | Solde Crediteur |\n';
  md += '|--------|---------|------------:|-------------:|--------------:|----------------:|\n';

  let grandTotalDebit = 0;
  let grandTotalCredit = 0;

  const sorted = Object.entries(accounts).sort(([a], [b]) => a.localeCompare(b));
  for (const [acct, bal] of sorted) {
    const name = pcgNames[acct] || acct;
    const s = round2(bal.debit - bal.credit);
    const soldeD = s > 0 ? s : 0;
    const soldeC = s < 0 ? Math.abs(s) : 0;

    md += '| ' + acct + ' | ' + name + ' | ' + fmt(bal.debit) + ' | ' + fmt(bal.credit) + ' | ' + fmt(soldeD) + ' | ' + fmt(soldeC) + ' |\n';

    grandTotalDebit += bal.debit;
    grandTotalCredit += bal.credit;
  }

  md += '| | **TOTAUX** | **' + fmt(grandTotalDebit) + '** | **' + fmt(grandTotalCredit) + '** | | |\n';
  md += '\n';

  const ecart = round2(grandTotalDebit - grandTotalCredit);
  if (Math.abs(ecart) < 0.01) {
    md += '**Balance equilibree.**\n';
  } else {
    md += '**Ecart : ' + fmt(ecart) + ' EUR. A investiguer.**\n';
  }

  return md;
}

/**
 * Balance CSV : soldes d'ouverture (journal AN), mouvements de l'exercice (tous les
 * autres journaux) et soldes de cloture, compte par compte.
 */
function generateBalanceMouvements(entries, pcgNames) {
  const ouverture = computeBalances(entries.filter(e => e.journal === 'AN'));
  const mouvements = computeBalances(entries.filter(e => e.journal !== 'AN'));
  const montant = (n) => round2(n).toFixed(2).replace('.', ',');
  const colonnes = (s) => [Math.max(s, 0), Math.max(-s, 0)];

  const rows = ['Compte;Libelle;Solde debut debit;Solde debut credit;Mouvements debit;Mouvements credit;Solde fin debit;Solde fin credit'];
  for (const acct of Object.keys({ ...ouverture, ...mouvements }).sort((a, b) => a.localeCompare(b))) {
    const name = (pcgNames[acct] || acct).replace(/;/g, ',');
    const debut = solde(ouverture, acct);
    const { debit, credit } = mouvements[acct] || { debit: 0, credit: 0 };
    const fin = round2(debut + round2(debit) - round2(credit));
    rows.push([acct, name, ...[...colonnes(debut), debit, credit, ...colonnes(fin)].map(montant)].join(';'));
  }
  return rows.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const company = loadCompany();
  const pcgNames = loadPCG();

  let outputDir = path.join(ROOT, 'output');
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--output' && args[i + 1]) {
      outputDir = args[i + 1];
      i++;
    }
  }

  const entriesPath = path.join(ROOT, 'data', 'journal-entries.json');
  if (!fs.existsSync(entriesPath)) {
    console.error('Erreur : data/journal-entries.json introuvable.');
    process.exit(1);
  }

  const entries = JSON.parse(fs.readFileSync(entriesPath, 'utf8'));
  const accounts = computeBalances(entries);
  completerLibelles(pcgNames, accounts);

  console.log('Generation des etats financiers...\n');

  fs.mkdirSync(outputDir, { recursive: true });

  // Compte de Resultat
  const plResult = generatePL(accounts, company, pcgNames);
  fs.writeFileSync(path.join(outputDir, 'compte-de-resultat.md'), plResult.md);
  console.log('  Compte de Resultat -> output/compte-de-resultat.md');

  // Bilan
  const bilanResult = generateBilan(accounts, company, pcgNames, plResult);
  fs.writeFileSync(path.join(outputDir, 'bilan.md'), bilanResult.md);
  console.log('  Bilan -> output/bilan.md');

  // Balance
  const balanceMd = generateBalance(accounts, company, pcgNames);
  fs.writeFileSync(path.join(outputDir, 'balance.md'), balanceMd);
  console.log('  Balance -> output/balance.md');

  // Balance ouverture / mouvements / cloture
  fs.writeFileSync(path.join(outputDir, 'balance-mouvements.csv'), generateBalanceMouvements(entries, pcgNames));
  console.log('  Balance des mouvements -> output/balance-mouvements.csv');

  // Summary
  console.log('\nResume :');
  console.log('  Produits : ' + fmt(plResult.totalProduits) + ' EUR');
  console.log('  Charges  : ' + fmt(plResult.totalCharges) + ' EUR');
  console.log('  IS       : ' + fmt(plResult.isAmount) + ' EUR');
  console.log('  Resultat : ' + fmt(plResult.resultatNet) + ' EUR');
  console.log('  Actif    : ' + fmt(bilanResult.totalActif) + ' EUR');
  console.log('  Passif   : ' + fmt(bilanResult.totalPassif) + ' EUR');

  try {
    checkBilanEquilibre(bilanResult);
  } catch (err) {
    console.error('\nErreur : ' + err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { computeBalances, completerLibelles, generatePL, generateBilan, checkBilanEquilibre, generateBalance, generateBalanceMouvements };
