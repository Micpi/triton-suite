// Triton Suite — point d'entree unique (HACS hacs.json.filename). Chaque
// import declenche l'auto-enregistrement de la carte (effet de bord) : une
// seule ressource Lovelace = les 6 cartes Triton disponibles d'un coup.
import "./triton-hero-card.js"
import "./triton-room-hub-card.js"
import "./triton-climate-card.js"
import "./triton-cover-card.js"
import "./triton-media-card.js"
import "./triton-scene-list-card.js"

// eslint-disable-next-line no-console
console.info(
  "%c TRITON %c Suite de 6 cartes chargee ",
  "color: #070B14; background: #4C8DFF; font-weight: 700; border-radius: 4px 0 0 4px; padding: 2px 6px;",
  "color: #EAF1FF; background: #0F1A2B; font-weight: 500; border-radius: 0 4px 4px 0; padding: 2px 6px;",
)
