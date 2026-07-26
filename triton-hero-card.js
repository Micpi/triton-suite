// Triton — Hero Card : entete "Bonjour, {Maison}" + mini stats temp/humidite
// + photo de fond — esprit Sombre Bleute (Noir & Bleu).
import { LitElement, html, css } from "https://unpkg.com/lit-element@2.4.0/lit-element.js?module"
import {
  tritonCardStyles,
  tritonEditorStyles,
  mergeDeep,
  setValuePath,
  emitConfigChanged,
  renderEntityPicker,
  logTritonCard,
} from "./triton-core.js"

const DEFAULT_CONFIG = {
  greeting: "Bonjour,",
  name: "Maison",
  temp_entity: "",
  humidity_entity: "",
  background_image: "",
  height: "240px",
}

class TritonHeroCard extends LitElement {
  static get properties() {
    return { hass: {}, config: {} }
  }

  setConfig(config) {
    this._config = mergeDeep(DEFAULT_CONFIG, config || {})
  }

  set hass(hass) {
    this._hass = hass
  }

  get hass() {
    return this._hass
  }

  shouldUpdate(changed) {
    if (changed.has("config")) return true
    const oldHass = changed.get("hass")
    if (!oldHass) return true
    return (
      oldHass.states[this._config.temp_entity] !== this._hass.states[this._config.temp_entity] ||
      oldHass.states[this._config.humidity_entity] !== this._hass.states[this._config.humidity_entity]
    )
  }

  getCardSize() {
    return 4
  }

  static getStubConfig() {
    return { ...DEFAULT_CONFIG }
  }

  static getConfigElement() {
    return document.createElement("triton-hero-card-editor")
  }

  render() {
    if (!this._config) return html``
    const bg = this._config.background_image
    const temp = this._config.temp_entity ? this._hass?.states?.[this._config.temp_entity]?.state : undefined
    const humidity = this._config.humidity_entity ? this._hass?.states?.[this._config.humidity_entity]?.state : undefined

    return html`
      <ha-card class="triton-card triton-card--lg triton-hero" style=${`height:${this._config.height};`}>
        ${bg
          ? html`<div class="triton-hero-bg" style=${`background-image:url('${bg}');`}></div>`
          : html`<div class="triton-hero-bg triton-hero-bg--gradient"></div>`}
        <div class="triton-hero-overlay"></div>
        <div class="triton-hero-content">
          <div class="triton-hero-title">${this._config.greeting}<br />${this._config.name}</div>
          ${temp || humidity
            ? html`
                <div class="triton-hero-stats">
                  ${temp ? html`<span>🌡 ${temp}°</span>` : ""}
                  ${humidity ? html`<span>💧 ${humidity}%</span>` : ""}
                </div>
              `
            : ""}
        </div>
      </ha-card>
    `
  }

  static get styles() {
    return [
      tritonCardStyles,
      css`
        .triton-hero {
          padding: 0;
        }
        .triton-hero-bg {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
        }
        .triton-hero-bg--gradient {
          background: var(--triton-gradient-signature, linear-gradient(135deg, #050810 0%, #10254a 55%, #4c8dff 100%));
        }
        .triton-hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(7, 11, 20, 0.2) 0%, rgba(7, 11, 20, 0.85) 100%);
        }
        .triton-hero-content {
          position: relative;
          padding: 24px;
        }
        .triton-hero-title {
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: #fff;
          line-height: 1.2;
        }
        .triton-hero-stats {
          margin-top: 10px;
          display: flex;
          gap: 14px;
          color: rgba(255, 255, 255, 0.85);
          font-size: 0.95rem;
        }
      `,
    ]
  }
}

class TritonHeroCardEditor extends LitElement {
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
            <div>
              <label>Salutation</label>
              <input .value=${this._config.greeting} @input=${(e) => this._set("greeting", e.target.value)} />
            </div>
            <div>
              <label>Nom (ex: "Maison")</label>
              <input .value=${this._config.name} @input=${(e) => this._set("name", e.target.value)} />
            </div>
            ${renderEntityPicker(this.hass, this._config.temp_entity, (v) => this._set("temp_entity", v), {
              label: "Entite temperature (optionnel)",
              includeDomains: ["sensor"],
            })}
            ${renderEntityPicker(this.hass, this._config.humidity_entity, (v) => this._set("humidity_entity", v), {
              label: "Entite humidite (optionnel)",
              includeDomains: ["sensor"],
            })}
            <div>
              <label>Image de fond (URL)</label>
              <input .value=${this._config.background_image} @input=${(e) => this._set("background_image", e.target.value)} />
            </div>
          </div>
        </details>

        <details>
          <summary>Styles</summary>
          <div class="section-content">
            <div>
              <label>Hauteur</label>
              <input .value=${this._config.height} @input=${(e) => this._set("height", e.target.value)} />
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

customElements.define("triton-hero-card", TritonHeroCard)
customElements.define("triton-hero-card-editor", TritonHeroCardEditor)

window.customCards = window.customCards || []
window.customCards.push({
  type: "triton-hero-card",
  name: "Triton Hero Card",
  description: "Bandeau d'accueil Triton : salutation, temperature/humidite, photo de fond.",
  preview: true,
})

logTritonCard("triton-hero-card", "Triton Hero Card")
