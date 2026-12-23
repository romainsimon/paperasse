# Pi package compatibility

## Objective

Rendre les six skills de Paperasse installables dans le harness Pi avec
`pi install https://github.com/romainsimon/paperasse`, sans télécharger les
dépendances lourdes des scripts (puppeteer), et documenter cette installation.
La contribution part en PR sur `romainsimon/paperasse`.

## Steps

- [x] Déclarer le manifeste `pi.skills` dans `package.json` et déplacer `marked`, `pdf-lib`, `puppeteer`, `stripe` en `devDependencies`, puis régénérer `package-lock.json` → `pi install` découvre les six skills et `npm install --omit=dev` n'installe aucun paquet (`ab40cc5`)
- [x] Documenter Pi dans `README.md` et `docs/manual-install.md` → liste des agents, commande `pi install`, chemin manuel `~/.pi/agent/skills/` (`368f0db`)
- [x] Vérifier `npm run test:skills` et une installation isolée dans `.scratch/pi-agent` → les six skills sont chargés par Pi, checks verts
- [x] Forker `romainsimon/paperasse` sous `krkn-s`, pousser `feat/pi-package` et ouvrir la PR → PR ouverte (#154)

## Risks

- Les scripts locaux (`npm run closing`, etc.) doivent continuer à fonctionner : `npm install` installe aussi les `devDependencies`, donc aucun changement pour les utilisateurs du repo.
- `npm run test:skills` vérifie les descriptions et les copies de skills : il doit rester vert.
- Pi lit le manifeste dans `package.json` à la racine du paquet : une entrée de skill invalide ou un chemin absent ferait charger zéro skill ; l'installation isolée le vérifie.

## Outcome

Contribution publiée en PR #154 : https://github.com/romainsimon/paperasse/pull/154.
`npm run test:skills` passe ; une installation Pi isolée depuis la branche du fork
charge les six skills et `npm install --omit=dev` n'installe pas puppeteer.
