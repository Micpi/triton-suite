<div align="center">

# 🌊 Triton Cards — Home Assistant Card Suite

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg?style=for-the-badge)](https://hacs.xyz)
[![HA Version](https://img.shields.io/badge/Home%20Assistant-2024.1%2B-blue?style=for-the-badge&logo=home-assistant)](https://www.home-assistant.io)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)
[![Version](https://img.shields.io/github/v/release/Micpi/triton-suite?style=for-the-badge&label=Version)](https://github.com/Micpi/triton-suite/releases/latest)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/mickaelpila)

**6 cartes Lovelace assorties dans l'esprit Triton** (sombre bleute, noir &
bleu) — une seule installation HACS active toutes les cartes. Compagnon
naturel du theme [Triton](https://github.com/Micpi/triton-theme).

</div>

---

## 📦 Installation

1. HACS → Frontend → menu **⋮** → **Custom repositories**.
2. URL : `https://github.com/Micpi/triton-suite`, categorie **Lovelace**.
3. Installer **Triton Cards**. HACS ajoute automatiquement la ressource
   `triton-suite.js` — **les 6 cartes sont immediatement disponibles**.
4. (Recommande) Installer aussi le theme
   [Triton](https://github.com/Micpi/triton-theme).

## 🧩 Ressource Lovelace (si non ajoutee automatiquement)

```yaml
resources:
  - url: /hacsfiles/triton-suite/triton-suite.js
    type: module
```

## 🃏 Cartes incluses

| Carte | Usage |
| --- | --- |
| `triton-hero-card` | Bandeau d'accueil : salutation, temperature/humidite, photo de fond |
| `triton-room-hub-card` | Panneau piece : onglets Lumieres/Climatisation/Volets/Media, presets d'ambiance |
| `triton-climate-card` | Cadran circulaire de temperature, humidite, pills mode/ventilation |
| `triton-cover-card` | Volets/rideaux : position + boutons haut/stop/bas |
| `triton-media-card` | Lecteur media pleine largeur : pochette, progression, chips |
| `triton-scene-list-card` | Liste de scenes/scripts avec bouton + Personnaliser |

Chaque carte a son propre editeur visuel avec des pickers natifs Home
Assistant (`ha-entity-picker`, `ha-icon-picker`).

## 📋 Exemple minimal

```yaml
type: custom:triton-climate-card
entity: climate.salon
name: Salon
```

## 🛠️ `triton-suite.js` est un bundle genere

HACS ne telecharge que le fichier designe par `filename` dans `hacs.json` —
pas le reste du depot. `triton-suite.js` est donc un **bundle auto-genere**
qui inline `triton-core.js` et chaque `triton-*-card.js` dans un seul
fichier. Les fichiers source restent la reference a editer ; regenerer le
bundle depuis le workspace source avec
`node scripts/bundle_lovelace_suite.js triton <liste des cartes>`.
