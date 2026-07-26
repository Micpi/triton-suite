# Changelog

## v0.1.1 - 2026-07-27

- fix(critique): `triton-suite.js` est maintenant un bundle auto-porte (les
  6 cartes + le module partage inlines dans un seul fichier). La version
  0.1.0 faisait des `import "./triton-*-card.js"` relatifs qui echouaient en
  404 : HACS ne telecharge que le fichier designe par `filename` dans
  hacs.json, pas le reste du depot. Sans ce correctif, aucune carte Triton
  ne pouvait s'enregistrer.
- Genere par `scripts/bundle_lovelace_suite.js` (workspace source).

## v0.1.0 - 2026-07-26

- feat(triton): suite initiale de 6 cartes Lovelace (sombre bleute, noir & bleu)
