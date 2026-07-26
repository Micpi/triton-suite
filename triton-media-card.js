// Triton — Media Card : pochette pleine largeur, barre de progression,
// chips source/piece, controles et volume.
import { LitElement, html, css } from "https://unpkg.com/lit-element@2.4.0/lit-element.js?module"
import { tritonCardStyles, tritonEditorStyles, mergeDeep, setValuePath, emitConfigChanged, renderEntityPicker, logTritonCard } from "./triton-core.js"

const DEFAULT_CONFIG = {
  entity: "",
  name: "",
  room_label: "",
}

function formatDuration(seconds) {
  if (seconds === undefined || seconds === null || Number.isNaN(seconds)) return "--:--"
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, "0")}`
}

class TritonMediaCard extends LitElement {
  static get properties() {
    return { hass: {}, config: {} }
  }

  setConfig(config) {
    if (!config.entity) throw new Error("triton-media-card: 'entity' est requis")
    this._config = mergeDeep(DEFAULT_CONFIG, config)
  }

  set hass(hass) {
    this._hass = hass
  }

  get hass() {
    return this._hass
  }

  shouldUpdate(changed) {
    const oldHass = changed.get("hass")
    if (!oldHass) return true
    return oldHass.states[this._config.entity] !== this._hass.states[this._config.entity]
  }

  getCardSize() {
    return 4
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("media_player.")) || ""
    return { ...DEFAULT_CONFIG, entity }
  }

  static getConfigElement() {
    return document.createElement("triton-media-card-editor")
  }

  _call(service, data = {}) {
    this._hass.callService("media_player", service, { entity_id: this._config.entity, ...data })
  }

  render() {
    if (!this._config || !this._hass) return html``
    const stateObj = this._hass.states[this._config.entity]
    if (!stateObj) return html`<ha-card class="triton-card">Entite media_player introuvable</ha-card>`
    const attrs = stateObj.attributes
    const isPlaying = stateObj.state === "playing"
    const art = attrs.entity_picture
    const position = attrs.media_position ?? 0
    const duration = attrs.media_duration ?? 0
    const progressPct = duration ? Math.min(100, (position / duration) * 100) : 0
    const volume = attrs.volume_level ?? 0.5

    return html`
      <ha-card class="triton-card triton-card--lg triton-media">
        <div class="triton-media-art">
          ${art ? html`<img src=${art} alt="cover" />` : ""}
          <div class="triton-media-art-overlay"></div>
          <div class="triton-media-art-title">${attrs.media_title || this._config.name || this._config.entity}</div>
        </div>

        <div class="triton-media-progress-row">
          <span class="triton-muted">${formatDuration(position)}</span>
          <div class="triton-media-progress-track"><div class="triton-media-progress-fill" style=${`width:${progressPct}%;`}></div></div>
          <span class="triton-muted">${formatDuration(duration)}</span>
        </div>

        <div class="triton-media-controls">
          <button @click=${() => this._call("media_previous_track")}><ha-icon icon="mdi:skip-previous"></ha-icon></button>
          <button class="triton-media-play" @click=${() => this._call("media_play_pause")}>
            <ha-icon icon=${isPlaying ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>
          <button @click=${() => this._call("media_next_track")}><ha-icon icon="mdi:skip-next"></ha-icon></button>
        </div>

        <div class="triton-media-chips">
          <span class="triton-pill">${attrs.app_name || attrs.source || "Media"}</span>
          ${this._config.room_label ? html`<span class="triton-pill">${this._config.room_label}</span>` : ""}
        </div>

        <div class="triton-media-volume">
          <ha-icon icon="mdi:volume-medium"></ha-icon>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            .value=${volume}
            @input=${(e) => this._call("volume_set", { volume_level: Number(e.target.value) })}
          />
        </div>
      </ha-card>
    `
  }

  static get styles() {
    return [
      tritonCardStyles,
      css`
        .triton-media {
          padding: 0;
        }
        .triton-media-art {
          position: relative;
          height: 200px;
          background: #000;
        }
        .triton-media-art img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .triton-media-art-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(0, 0, 0, 0) 40%, rgba(7, 11, 20, 0.9) 100%);
        }
        .triton-media-art-title {
          position: absolute;
          left: 16px;
          right: 16px;
          bottom: 12px;
          color: #fff;
          font-weight: 700;
          font-size: 1.05rem;
        }
        .triton-media-progress-row {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 14px 20px 0;
          font-size: 0.78rem;
        }
        .triton-media-progress-track {
          flex: 1;
          height: 4px;
          border-radius: var(--triton-radius-pill, 999px);
          background: rgba(120, 160, 255, 0.15);
        }
        .triton-media-progress-fill {
          height: 100%;
          border-radius: var(--triton-radius-pill, 999px);
          background: var(--triton-accent, #4c8dff);
        }
        .triton-media-controls {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 18px;
          padding: 14px 0;
        }
        .triton-media-controls button {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: none;
          background: rgba(120, 160, 255, 0.1);
          color: var(--triton-text, #eaf1ff);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .triton-media-play {
          width: 52px !important;
          height: 52px !important;
          background: var(--triton-accent, #4c8dff) !important;
          color: #06101f !important;
        }
        .triton-media-chips {
          display: flex;
          gap: 8px;
          padding: 0 20px;
        }
        .triton-media-volume {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 20px 20px;
        }
        .triton-media-volume ha-icon {
          --mdc-icon-size: 18px;
          color: var(--triton-text-muted, #7c8ba8);
        }
        .triton-media-volume input[type="range"] {
          flex: 1;
          accent-color: var(--triton-accent, #4c8dff);
        }
      `,
    ]
  }
}

class TritonMediaCardEditor extends LitElement {
  static get properties() {
    return { hass: {}, config: {} }
  }

  setConfig(config) {
    this._config = mergeDeep(DEFAULT_CONFIG, config || {})
  }

  _emit(config) {
    this._config = config
    emitConfigChanged(this, config)
  }

  _set(path, value) {
    this._emit(setValuePath(this._config, path, value))
  }

  render() {
    if (!this._config) return html``
    return html`
      <div class="form">
        <details open>
          <summary>General</summary>
          <div class="section-content">
            ${renderEntityPicker(this.hass, this._config.entity, (v) => this._set("entity", v), {
              label: "Entite media_player",
              includeDomains: ["media_player"],
            })}
            <div>
              <label>Nom de repli</label>
              <input .value=${this._config.name} @input=${(e) => this._set("name", e.target.value)} />
            </div>
            <div>
              <label>Libelle piece (chip, optionnel)</label>
              <input .value=${this._config.room_label} @input=${(e) => this._set("room_label", e.target.value)} />
            </div>
          </div>
        </details>
      </div>
    `
  }

  static get styles() {
    return [tritonEditorStyles]
  }
}

customElements.define("triton-media-card", TritonMediaCard)
customElements.define("triton-media-card-editor", TritonMediaCardEditor)

window.customCards = window.customCards || []
window.customCards.push({
  type: "triton-media-card",
  name: "Triton Media Card",
  description: "Lecteur media pleine largeur : pochette, progression, chips source/piece, volume.",
  preview: true,
})

logTritonCard("triton-media-card", "Triton Media Card")
