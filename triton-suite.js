// TRITON Suite — bundle auto-genere par scripts/bundle_lovelace_suite.js
// NE PAS EDITER A LA MAIN — modifier triton-core.js / triton-*-card.js
// puis relancer: node scripts/bundle_lovelace_suite.js triton triton-hero-card triton-room-hub-card triton-climate-card triton-cover-card triton-media-card triton-scene-list-card

import { LitElement, html, css } from "https://unpkg.com/lit-element@2.4.0/lit-element.js?module"

// Triton — module partage (tokens, styles, helpers) consomme par les cartes
// de la suite. Famille independante de Nyx/Plutus/Elysia (meme architecture
// interne, pas de dependance croisee). Valeurs synchronisees avec
// themes/triton-theme/CHARTE_GRAPHIQUE.md et themes/triton-theme/themes/triton.yaml.


const TRITON_VERSION = "0.1.0"

const TRITON_TOKENS = {
  bg: "#070B14",
  surface: "#0F1A2B",
  glassBg: "rgba(120,160,255,0.06)",
  glassBorder: "rgba(120,160,255,0.16)",
  glassBlur: "blur(20px) saturate(150%)",
  shadow: "0 8px 32px rgba(0,0,0,0.45)",
  accent: "#4C8DFF",
  accentGlow: "#63E6E0",
  warning: "#FFB454",
  error: "#FF6B6B",
  text: "#EAF1FF",
  textMuted: "#7C8BA8",
  gradientSignature: "linear-gradient(135deg, #050810 0%, #10254A 55%, #4C8DFF 100%)",
  radiusSm: "14px",
  radiusMd: "20px",
  radiusLg: "28px",
  radiusPill: "999px",
}

const tritonCardStyles = css`
  :host {
    display: block;
  }

  ha-card.triton-card {
    position: relative;
    overflow: hidden;
    background: var(--triton-glass-bg, rgba(120, 160, 255, 0.06));
    -webkit-backdrop-filter: var(--triton-glass-blur, blur(20px) saturate(150%));
    backdrop-filter: var(--triton-glass-blur, blur(20px) saturate(150%));
    border: 1px solid var(--triton-glass-border, rgba(120, 160, 255, 0.16));
    border-radius: var(--triton-radius-md, 20px);
    box-shadow: var(--triton-shadow, 0 8px 32px rgba(0, 0, 0, 0.45));
    color: var(--triton-text, #eaf1ff);
    padding: 16px;
    transition: transform 220ms ease-out, box-shadow 220ms ease-out;
  }

  ha-card.triton-card.triton-card--lg {
    border-radius: var(--triton-radius-lg, 28px);
    padding: 20px;
  }

  .triton-muted {
    color: var(--triton-text-muted, #7c8ba8);
  }

  .triton-big-number {
    font-size: 44px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1;
    color: var(--triton-text, #eaf1ff);
  }

  .triton-pill {
    border-radius: var(--triton-radius-pill, 999px);
    padding: 6px 14px;
    background: rgba(120, 160, 255, 0.1);
    font-size: 0.8rem;
    color: var(--triton-text-muted, #7c8ba8);
  }

  .triton-icon-badge {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: var(--triton-radius-pill, 999px);
    background: rgba(120, 160, 255, 0.1);
    flex: 0 0 auto;
  }

  .triton-icon-badge ha-icon {
    --mdc-icon-size: 22px;
    color: var(--triton-accent, #4c8dff);
  }

  ha-switch {
    --switch-checked-color: var(--triton-accent-glow, #63e6e0);
  }
`

const tritonEditorStyles = css`
  :host {
    display: block;
  }
  .form {
    display: grid;
    gap: 10px;
    padding: 8px 0;
  }
  details {
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.02);
    overflow: hidden;
  }
  details[open] {
    border-color: rgba(56, 189, 248, 0.4);
  }
  summary {
    list-style: none;
    cursor: pointer;
    padding: 10px 12px;
    font-size: 0.86rem;
    font-weight: 700;
    color: var(--primary-text-color, #f9fafb);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
  summary::-webkit-details-marker {
    display: none;
  }
  .section-content {
    display: grid;
    gap: 10px;
    padding: 12px;
  }
  label {
    font-size: 0.82rem;
    color: var(--secondary-text-color, #9ca3af);
  }
  select,
  input,
  textarea {
    width: 100%;
    box-sizing: border-box;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.04);
    color: var(--primary-text-color, #f9fafb);
    padding: 8px 10px;
  }
  textarea {
    font-family: monospace;
    resize: vertical;
    min-height: 80px;
  }
  ha-entity-picker,
  ha-icon-picker {
    width: 100%;
  }
  @media (max-width: 720px) {
    .form {
      gap: 8px;
    }
  }
`

function renderEntityPicker(hass, value, onChange, opts = {}) {
  return html`<div>
    ${opts.label ? html`<label>${opts.label}</label>` : ""}
    <ha-entity-picker
      .hass=${hass}
      .value=${value || ""}
      .includeDomains=${opts.includeDomains}
      allow-custom-entity
      @value-changed=${(e) => onChange(e.detail.value || "")}
    ></ha-entity-picker>
  </div>`
}

function renderIconPicker(hass, value, onChange, label) {
  return html`<div>
    ${label ? html`<label>${label}</label>` : ""}
    <ha-icon-picker
      .hass=${hass}
      .value=${value || ""}
      .label=${label || ""}
      @value-changed=${(e) => onChange(e.detail.value || "")}
    ></ha-icon-picker>
  </div>`
}

function mergeDeep(target, source) {
  const output = { ...target }
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach((key) => {
      if (isObject(source[key]) && !Array.isArray(source[key])) {
        output[key] = key in target ? mergeDeep(target[key], source[key]) : source[key]
      } else {
        output[key] = source[key]
      }
    })
  }
  return output
}

function isObject(item) {
  return item && typeof item === "object" && !Array.isArray(item)
}

function setValuePath(obj, path, value) {
  const clone = structuredClone(obj)
  const keys = path.split(".")
  let node = clone
  for (let i = 0; i < keys.length - 1; i++) {
    if (!isObject(node[keys[i]])) node[keys[i]] = {}
    node = node[keys[i]]
  }
  node[keys[keys.length - 1]] = value
  return clone
}

function removeValuePath(obj, path) {
  const clone = structuredClone(obj)
  const keys = path.split(".")
  let node = clone
  for (let i = 0; i < keys.length - 1; i++) {
    if (!isObject(node[keys[i]])) return clone
    node = node[keys[i]]
  }
  delete node[keys[keys.length - 1]]
  return clone
}

function emitConfigChanged(node, config) {
  const event = new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true })
  node.dispatchEvent(event)
}

function resolveEntityDisplay(hass, entityId, overrides = {}) {
  const stateObj = entityId ? hass?.states?.[entityId] : undefined
  const name = overrides.name || stateObj?.attributes?.friendly_name || entityId || ""
  const icon = overrides.icon || stateObj?.attributes?.icon || "mdi:help-circle-outline"
  const unit = stateObj?.attributes?.unit_of_measurement || ""
  const state = stateObj?.state
  const isUnavailable = !stateObj || state === "unavailable" || state === "unknown"
  return { stateObj, name, icon, unit, state, isUnavailable }
}

function performTritonAction(node, hass, entityId, actionConfig) {
  if (!actionConfig || actionConfig.action === "none") return
  switch (actionConfig.action) {
    case "toggle":
      if (entityId) {
        const domain = entityId.split(".")[0]
        hass.callService(domain, "toggle", { entity_id: entityId })
      }
      break
    case "call-service":
    case "perform-action": {
      const [domain, service] = (actionConfig.service || actionConfig.perform_action || "").split(".")
      if (domain && service) hass.callService(domain, service, actionConfig.service_data || actionConfig.data || {})
      break
    }
    case "navigate":
      if (actionConfig.navigation_path) {
        window.history.pushState(null, "", actionConfig.navigation_path)
        window.dispatchEvent(new CustomEvent("location-changed", { bubbles: true, composed: true }))
      }
      break
    case "url":
      if (actionConfig.url_path) window.open(actionConfig.url_path, "_blank")
      break
    case "more-info":
    default:
      node.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }))
      break
  }
}

function logTritonCard(tag, displayName) {
  // eslint-disable-next-line no-console
  console.info(
    `%c ${displayName} %c v${TRITON_VERSION} `,
    "color: #070B14; background: #4C8DFF; font-weight: 700; border-radius: 4px 0 0 4px; padding: 2px 4px;",
    "color: #EAF1FF; background: #0F1A2B; font-weight: 500; border-radius: 0 4px 4px 0; padding: 2px 4px;",
  )
}

// ---- triton-hero-card.js ----
{
// Triton — Hero Card : entete "Bonjour, {Maison}" + mini stats temp/humidite
// + photo de fond — esprit Sombre Bleute (Noir & Bleu).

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
}

// ---- triton-room-hub-card.js ----
{
// Triton — Room Hub Card : panneau de controle d'une piece avec onglets
// Lumieres/Climatisation/Volets/Media, presets d'ambiance et reglette de
// luminosite — esprit Sombre Bleute.

const TABS = ["Lumieres", "Climatisation", "Volets", "Media"]

const DEFAULT_CONFIG = {
  name: "Salon",
  image: "",
  presets: [],
  lights_group_entity: "",
  lights: [],
  climate_entity: "",
  covers: [],
  media_entity: "",
}

class TritonRoomHubCard extends LitElement {
  static get properties() {
    return { hass: {}, config: {}, _tab: { state: true } }
  }

  setConfig(config) {
    this._config = mergeDeep(DEFAULT_CONFIG, config || {})
    if (!this._tab) this._tab = TABS[0]
  }

  set hass(hass) {
    this._hass = hass
  }

  get hass() {
    return this._hass
  }

  getCardSize() {
    return 5
  }

  static getStubConfig() {
    return { ...DEFAULT_CONFIG }
  }

  static getConfigElement() {
    return document.createElement("triton-room-hub-card-editor")
  }

  _activatePreset(preset) {
    if (preset.scene_entity) this._hass.callService("scene", "turn_on", { entity_id: preset.scene_entity })
  }

  _setBrightness(entityId, pct) {
    this._hass.callService("light", "turn_on", { entity_id: entityId, brightness_pct: pct })
  }

  render() {
    if (!this._config || !this._hass) return html``
    return html`
      <ha-card class="triton-card triton-room-hub">
        ${this._config.image ? html`<div class="triton-room-hub-image" style=${`background-image:url('${this._config.image}');`}></div>` : ""}
        <div class="triton-room-hub-header">${this._config.name}</div>
        <div class="triton-room-hub-tabs">
          ${TABS.map(
            (tab) => html`
              <button
                class=${`triton-tab ${tab === this._tab ? "triton-tab--active" : ""}`}
                @click=${() => {
                  this._tab = tab
                }}
              >
                ${tab}
              </button>
            `,
          )}
        </div>
        <div class="triton-room-hub-body">${this._renderTab()}</div>
      </ha-card>
    `
  }

  _renderTab() {
    switch (this._tab) {
      case "Climatisation":
        return this._renderClimateTab()
      case "Volets":
        return this._renderCoversTab()
      case "Media":
        return this._renderMediaTab()
      default:
        return this._renderLightsTab()
    }
  }

  _renderLightsTab() {
    const groupState = this._config.lights_group_entity ? this._hass.states[this._config.lights_group_entity] : undefined
    const brightnessPct = groupState ? Math.round(((groupState.attributes?.brightness || 0) / 255) * 100) : 0

    return html`
      ${this._config.presets.length
        ? html`
            <div class="triton-presets">
              ${this._config.presets.map(
                (preset) => html`<button class="triton-preset-btn" @click=${() => this._activatePreset(preset)}>${preset.name}</button>`,
              )}
            </div>
          `
        : ""}
      ${this._config.lights_group_entity
        ? html`
            <div class="triton-brightness-row">
              <span class="triton-muted">Luminosite</span>
              <span class="triton-big-number-sm">${brightnessPct}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              .value=${brightnessPct}
              @change=${(e) => this._setBrightness(this._config.lights_group_entity, Number(e.target.value))}
            />
          `
        : ""}
      ${this._config.lights.map((light) => this._renderLightRow(light))}
    `
  }

  _renderLightRow(light) {
    const disp = resolveEntityDisplay(this._hass, light.entity, { name: light.name })
    const isOn = disp.state === "on"
    const pct = disp.stateObj ? Math.round(((disp.stateObj.attributes?.brightness || 0) / 255) * 100) : 0
    return html`
      <div class="triton-light-row">
        <div class="triton-icon-badge"><ha-icon icon=${disp.icon || "mdi:lightbulb"}></ha-icon></div>
        <div class="triton-light-text">${disp.name}</div>
        <span class="triton-muted">${isOn ? `${pct}%` : "Eteint"}</span>
        <ha-switch .checked=${isOn} @change=${() => this._hass.callService("light", "toggle", { entity_id: light.entity })}></ha-switch>
      </div>
    `
  }

  _renderClimateTab() {
    const stateObj = this._config.climate_entity ? this._hass.states[this._config.climate_entity] : undefined
    if (!stateObj) return html`<div class="triton-muted">Aucune entite climate configuree.</div>`
    const target = Math.round(stateObj.attributes?.temperature ?? 20)
    return html`
      <div class="triton-climate-mini">
        <button
          @click=${() => this._hass.callService("climate", "set_temperature", { entity_id: this._config.climate_entity, temperature: target - 0.5 })}
        >
          −
        </button>
        <span class="triton-big-number-sm">${target}°</span>
        <button
          @click=${() => this._hass.callService("climate", "set_temperature", { entity_id: this._config.climate_entity, temperature: target + 0.5 })}
        >
          +
        </button>
      </div>
    `
  }

  _renderCoversTab() {
    if (!this._config.covers.length) return html`<div class="triton-muted">Aucun volet configure.</div>`
    return this._config.covers.map((cover) => {
      const disp = resolveEntityDisplay(this._hass, cover.entity, { name: cover.name })
      const position = disp.stateObj?.attributes?.current_position ?? 0
      return html`
        <div class="triton-cover-row">
          <span>${disp.name}</span>
          <span class="triton-muted">${position}%</span>
          <button @click=${() => this._hass.callService("cover", "open_cover", { entity_id: cover.entity })}><ha-icon icon="mdi:chevron-up"></ha-icon></button>
          <button @click=${() => this._hass.callService("cover", "close_cover", { entity_id: cover.entity })}><ha-icon icon="mdi:chevron-down"></ha-icon></button>
        </div>
      `
    })
  }

  _renderMediaTab() {
    const stateObj = this._config.media_entity ? this._hass.states[this._config.media_entity] : undefined
    if (!stateObj) return html`<div class="triton-muted">Aucun lecteur media configure.</div>`
    const isPlaying = stateObj.state === "playing"
    return html`
      <div class="triton-media-mini">
        <div>${stateObj.attributes?.media_title || this._config.media_entity}</div>
        <button @click=${() => this._hass.callService("media_player", "media_play_pause", { entity_id: this._config.media_entity })}>
          <ha-icon icon=${isPlaying ? "mdi:pause" : "mdi:play"}></ha-icon>
        </button>
      </div>
    `
  }

  static get styles() {
    return [
      tritonCardStyles,
      css`
        .triton-room-hub {
          position: relative;
        }
        .triton-room-hub-image {
          height: 120px;
          margin: -16px -16px 12px;
          background-size: cover;
          background-position: center;
          border-radius: var(--triton-radius-md, 20px) var(--triton-radius-md, 20px) 0 0;
        }
        .triton-room-hub-header {
          font-weight: 700;
          font-size: 1.1rem;
          margin-bottom: 10px;
        }
        .triton-room-hub-tabs {
          display: flex;
          gap: 6px;
          margin-bottom: 14px;
          overflow-x: auto;
        }
        .triton-tab {
          flex: 0 0 auto;
          border: none;
          border-radius: var(--triton-radius-pill, 999px);
          background: rgba(120, 160, 255, 0.08);
          color: var(--triton-text-muted, #7c8ba8);
          padding: 6px 12px;
          font-size: 0.82rem;
          cursor: pointer;
        }
        .triton-tab--active {
          background: var(--triton-accent, #4c8dff);
          color: #06101f;
        }
        .triton-presets {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 14px;
        }
        .triton-preset-btn {
          border: 1px solid var(--triton-glass-border, rgba(120, 160, 255, 0.16));
          border-radius: var(--triton-radius-pill, 999px);
          background: rgba(120, 160, 255, 0.08);
          color: var(--triton-text, #eaf1ff);
          padding: 6px 14px;
          cursor: pointer;
          font-size: 0.85rem;
        }
        .triton-brightness-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 4px;
        }
        .triton-big-number-sm {
          font-size: 1.4rem;
          font-weight: 700;
        }
        input[type="range"] {
          width: 100%;
          accent-color: var(--triton-accent, #4c8dff);
          margin-bottom: 12px;
        }
        .triton-light-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 0;
        }
        .triton-light-row + .triton-light-row {
          border-top: 1px solid rgba(120, 160, 255, 0.1);
        }
        .triton-light-text {
          flex: 1;
        }
        .triton-climate-mini {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
        }
        .triton-climate-mini button {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          background: rgba(120, 160, 255, 0.12);
          color: var(--triton-text, #eaf1ff);
          font-size: 1.2rem;
          cursor: pointer;
        }
        .triton-cover-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 0;
        }
        .triton-cover-row button {
          width: 28px;
          height: 28px;
          border: none;
          border-radius: 6px;
          background: rgba(120, 160, 255, 0.1);
          color: var(--triton-text, #eaf1ff);
          cursor: pointer;
        }
        .triton-media-mini {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .triton-media-mini button {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: none;
          background: var(--triton-accent, #4c8dff);
          color: #06101f;
          cursor: pointer;
        }
      `,
    ]
  }
}

class TritonRoomHubCardEditor extends LitElement {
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

  _addPreset() {
    this._set("presets", [...this._config.presets, { name: "", scene_entity: "" }])
  }

  _updatePreset(index, key, value) {
    this._set("presets", this._config.presets.map((p, i) => (i === index ? { ...p, [key]: value } : p)))
  }

  _removePreset(index) {
    const presets = [...this._config.presets]
    presets.splice(index, 1)
    this._set("presets", presets)
  }

  _addLight() {
    this._set("lights", [...this._config.lights, { entity: "", name: "" }])
  }

  _updateLight(index, key, value) {
    this._set("lights", this._config.lights.map((l, i) => (i === index ? { ...l, [key]: value } : l)))
  }

  _removeLight(index) {
    const lights = [...this._config.lights]
    lights.splice(index, 1)
    this._set("lights", lights)
  }

  _addCover() {
    this._set("covers", [...this._config.covers, { entity: "", name: "" }])
  }

  _updateCover(index, key, value) {
    this._set("covers", this._config.covers.map((c, i) => (i === index ? { ...c, [key]: value } : c)))
  }

  _removeCover(index) {
    const covers = [...this._config.covers]
    covers.splice(index, 1)
    this._set("covers", covers)
  }

  render() {
    if (!this._config) return html``
    return html`
      <div class="form">
        <details open>
          <summary>General</summary>
          <div class="section-content">
            <div>
              <label>Nom de la piece</label>
              <input .value=${this._config.name} @input=${(e) => this._set("name", e.target.value)} />
            </div>
            <div>
              <label>Image d'en-tete (URL, optionnel)</label>
              <input .value=${this._config.image} @input=${(e) => this._set("image", e.target.value)} />
            </div>
          </div>
        </details>

        <details open>
          <summary>Lumieres</summary>
          <div class="section-content">
            ${renderEntityPicker(this.hass, this._config.lights_group_entity, (v) => this._set("lights_group_entity", v), {
              label: "Entite groupe (reglette de luminosite globale)",
              includeDomains: ["light"],
            })}
            <label>Presets d'ambiance</label>
            ${this._config.presets.map(
              (preset, index) => html`
                <div class="triton-editor-row">
                  <input .value=${preset.name} placeholder="Relax" @input=${(e) => this._updatePreset(index, "name", e.target.value)} />
                  ${renderEntityPicker(this.hass, preset.scene_entity, (v) => this._updatePreset(index, "scene_entity", v), {
                    includeDomains: ["scene"],
                  })}
                  <button @click=${() => this._removePreset(index)}>✕</button>
                </div>
              `,
            )}
            <button @click=${this._addPreset}>+ Ajouter un preset</button>

            <label>Lumieres individuelles</label>
            ${this._config.lights.map(
              (light, index) => html`
                <div class="triton-editor-row">
                  ${renderEntityPicker(this.hass, light.entity, (v) => this._updateLight(index, "entity", v), {
                    includeDomains: ["light"],
                  })}
                  <input .value=${light.name} placeholder="Nom (optionnel)" @input=${(e) => this._updateLight(index, "name", e.target.value)} />
                  <button @click=${() => this._removeLight(index)}>✕</button>
                </div>
              `,
            )}
            <button @click=${this._addLight}>+ Ajouter une lumiere</button>
          </div>
        </details>

        <details>
          <summary>Climatisation</summary>
          <div class="section-content">
            ${renderEntityPicker(this.hass, this._config.climate_entity, (v) => this._set("climate_entity", v), {
              includeDomains: ["climate"],
            })}
          </div>
        </details>

        <details>
          <summary>Volets</summary>
          <div class="section-content">
            ${this._config.covers.map(
              (cover, index) => html`
                <div class="triton-editor-row">
                  ${renderEntityPicker(this.hass, cover.entity, (v) => this._updateCover(index, "entity", v), {
                    includeDomains: ["cover"],
                  })}
                  <input .value=${cover.name} placeholder="Nom (optionnel)" @input=${(e) => this._updateCover(index, "name", e.target.value)} />
                  <button @click=${() => this._removeCover(index)}>✕</button>
                </div>
              `,
            )}
            <button @click=${this._addCover}>+ Ajouter un volet</button>
          </div>
        </details>

        <details>
          <summary>Media</summary>
          <div class="section-content">
            ${renderEntityPicker(this.hass, this._config.media_entity, (v) => this._set("media_entity", v), {
              includeDomains: ["media_player"],
            })}
          </div>
        </details>
      </div>
    `
  }

  static get styles() {
    return [
      tritonEditorStyles,
      css`
        .triton-editor-row {
          display: grid;
          grid-template-columns: 1fr 1fr auto;
          gap: 8px;
          margin-bottom: 6px;
        }
        button {
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: rgba(255, 255, 255, 0.06);
          color: var(--primary-text-color, #f9fafb);
          padding: 6px 10px;
          cursor: pointer;
        }
      `,
    ]
  }
}

customElements.define("triton-room-hub-card", TritonRoomHubCard)
customElements.define("triton-room-hub-card-editor", TritonRoomHubCardEditor)

window.customCards = window.customCards || []
window.customCards.push({
  type: "triton-room-hub-card",
  name: "Triton Room Hub Card",
  description: "Panneau de controle piece : onglets Lumieres/Climatisation/Volets/Media, presets d'ambiance.",
  preview: true,
})

logTritonCard("triton-room-hub-card", "Triton Room Hub Card")
}

// ---- triton-climate-card.js ----
{
// Triton — Climate Card : cadran circulaire, humidite, pills mode/ventilation,
// bouton power — esprit Sombre Bleute.

const DEFAULT_CONFIG = {
  entity: "",
  name: "",
  min_temp: 16,
  max_temp: 28,
  air_quality_label: "",
}

class TritonClimateCard extends LitElement {
  static get properties() {
    return { hass: {}, config: {} }
  }

  setConfig(config) {
    if (!config.entity) throw new Error("triton-climate-card: 'entity' est requis")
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
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("climate.")) || ""
    return { ...DEFAULT_CONFIG, entity }
  }

  static getConfigElement() {
    return document.createElement("triton-climate-card-editor")
  }

  get _stateObj() {
    return this._hass.states[this._config.entity]
  }

  _toggle() {
    const isOff = this._stateObj?.state === "off"
    this._hass.callService("climate", "set_hvac_mode", { entity_id: this._config.entity, hvac_mode: isOff ? "heat" : "off" })
  }

  render() {
    if (!this._config || !this._hass || !this._stateObj) return html``
    const attrs = this._stateObj.attributes
    const target = attrs.temperature ?? attrs.current_temperature ?? 20
    const { min_temp, max_temp } = this._config
    const fraction = Math.max(0, Math.min(1, (target - min_temp) / (max_temp - min_temp)))
    const circumference = 2 * Math.PI * 54
    const dash = fraction * circumference

    return html`
      <ha-card class="triton-card triton-climate">
        <div class="triton-climate-dial">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(120,160,255,0.12)" stroke-width="8"></circle>
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="var(--triton-accent, #4C8DFF)"
              stroke-width="8"
              stroke-linecap="round"
              stroke-dasharray="${dash} ${circumference}"
              transform="rotate(-90 60 60)"
            ></circle>
          </svg>
          <div class="triton-climate-center">
            <span class="triton-big-number">${target}°</span>
            <span class="triton-muted">${this._config.name || attrs.friendly_name}</span>
          </div>
        </div>
        <div class="triton-muted triton-climate-humidity">Humidite ${attrs.current_humidity ?? "—"}%</div>
        <div class="triton-climate-pills">
          <span class="triton-pill">Mode ${attrs.hvac_mode || "Auto"}</span>
          <span class="triton-pill">Ventilation ${attrs.fan_mode || "—"}</span>
          ${this._config.air_quality_label ? html`<span class="triton-pill">${this._config.air_quality_label}</span>` : ""}
        </div>
        <button class="triton-climate-power" @click=${() => this._toggle()}><ha-icon icon="mdi:power"></ha-icon></button>
      </ha-card>
    `
  }

  static get styles() {
    return [
      tritonCardStyles,
      css`
        .triton-climate {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .triton-climate-dial {
          position: relative;
          width: 160px;
          height: 160px;
        }
        .triton-climate-dial svg {
          width: 100%;
          height: 100%;
        }
        .triton-climate-center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .triton-climate-humidity {
          margin-top: 10px;
        }
        .triton-climate-pills {
          display: flex;
          gap: 8px;
          margin-top: 14px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .triton-climate-power {
          margin-top: 16px;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: none;
          background: rgba(120, 160, 255, 0.1);
          color: var(--triton-text, #eaf1ff);
          cursor: pointer;
        }
      `,
    ]
  }
}

class TritonClimateCardEditor extends LitElement {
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
              label: "Entite climate",
              includeDomains: ["climate"],
            })}
            <div>
              <label>Nom (optionnel)</label>
              <input .value=${this._config.name} @input=${(e) => this._set("name", e.target.value)} />
            </div>
            <div>
              <label>Libelle qualite d'air (optionnel)</label>
              <input .value=${this._config.air_quality_label} @input=${(e) => this._set("air_quality_label", e.target.value)} />
            </div>
          </div>
        </details>

        <details>
          <summary>Defaults</summary>
          <div class="section-content">
            <div>
              <label>Temperature min du cadran</label>
              <input type="number" .value=${this._config.min_temp} @input=${(e) => this._set("min_temp", Number(e.target.value))} />
            </div>
            <div>
              <label>Temperature max du cadran</label>
              <input type="number" .value=${this._config.max_temp} @input=${(e) => this._set("max_temp", Number(e.target.value))} />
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

customElements.define("triton-climate-card", TritonClimateCard)
customElements.define("triton-climate-card-editor", TritonClimateCardEditor)

window.customCards = window.customCards || []
window.customCards.push({
  type: "triton-climate-card",
  name: "Triton Climate Card",
  description: "Cadran circulaire de temperature avec humidite et pills mode/ventilation.",
  preview: true,
})

logTritonCard("triton-climate-card", "Triton Climate Card")
}

// ---- triton-cover-card.js ----
{
// Triton — Cover Card : controle volets/rideaux (position + haut/stop/bas).

const DEFAULT_CONFIG = {
  tabs: [],
  covers: [],
}

class TritonCoverCard extends LitElement {
  static get properties() {
    return { hass: {}, config: {}, _activeTab: { state: true } }
  }

  setConfig(config) {
    this._config = mergeDeep(DEFAULT_CONFIG, config || {})
    if (this._config.tabs.length && !this._activeTab) this._activeTab = this._config.tabs[0]
  }

  set hass(hass) {
    this._hass = hass
  }

  get hass() {
    return this._hass
  }

  shouldUpdate(changed) {
    if (changed.has("_activeTab") || changed.has("config")) return true
    const oldHass = changed.get("hass")
    if (!oldHass) return true
    return this._config.covers.some((c) => oldHass.states[c.entity] !== this._hass.states[c.entity])
  }

  getCardSize() {
    return Math.max(2, this._config?.covers?.length || 1)
  }

  static getStubConfig(hass) {
    const covers = Object.keys(hass?.states || {})
      .filter((e) => e.startsWith("cover."))
      .map((entity) => ({ entity }))
    return { ...DEFAULT_CONFIG, covers }
  }

  static getConfigElement() {
    return document.createElement("triton-cover-card-editor")
  }

  _visibleCovers() {
    if (!this._activeTab) return this._config.covers
    return this._config.covers.filter((c) => !c.tab || c.tab === this._activeTab)
  }

  _call(entityId, service) {
    this._hass.callService("cover", service, { entity_id: entityId })
  }

  render() {
    if (!this._config || !this._hass) return html``
    return html`
      <ha-card class="triton-card">
        ${this._config.tabs.length
          ? html`
              <div class="triton-cover-tabs">
                ${this._config.tabs.map(
                  (tab) => html`
                    <button
                      class=${`triton-tab ${tab === this._activeTab ? "triton-tab--active" : ""}`}
                      @click=${() => {
                        this._activeTab = tab
                      }}
                    >
                      ${tab}
                    </button>
                  `,
                )}
              </div>
            `
          : ""}
        ${this._visibleCovers().map((cover) => this._renderCover(cover))}
      </ha-card>
    `
  }

  _renderCover(cover) {
    const disp = resolveEntityDisplay(this._hass, cover.entity, { name: cover.name })
    const position = disp.stateObj?.attributes?.current_position ?? 0
    return html`
      <div class="triton-cover-row">
        <div class="triton-icon-badge"><ha-icon icon="mdi:window-shutter"></ha-icon></div>
        <div class="triton-cover-text">
          <div class="triton-cover-name">${disp.name}</div>
          <div class="triton-cover-track"><div class="triton-cover-fill" style=${`width:${position}%;`}></div></div>
        </div>
        <div class="triton-muted triton-cover-value">${position}%</div>
        <div class="triton-cover-buttons">
          <button @click=${() => this._call(cover.entity, "open_cover")}><ha-icon icon="mdi:chevron-up"></ha-icon></button>
          <button @click=${() => this._call(cover.entity, "stop_cover")}><ha-icon icon="mdi:stop"></ha-icon></button>
          <button @click=${() => this._call(cover.entity, "close_cover")}><ha-icon icon="mdi:chevron-down"></ha-icon></button>
        </div>
      </div>
    `
  }

  static get styles() {
    return [
      tritonCardStyles,
      css`
        .triton-cover-name {
          font-weight: 600;
          font-size: 0.95rem;
        }
        .triton-cover-tabs {
          display: flex;
          gap: 6px;
          margin-bottom: 12px;
        }
        .triton-tab {
          flex: 1;
          border: none;
          border-radius: var(--triton-radius-pill, 999px);
          background: rgba(120, 160, 255, 0.08);
          color: var(--triton-text-muted, #7c8ba8);
          padding: 8px;
          cursor: pointer;
        }
        .triton-tab--active {
          background: var(--triton-accent, #4c8dff);
          color: #06101f;
        }
        .triton-cover-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 0;
        }
        .triton-cover-row + .triton-cover-row {
          border-top: 1px solid rgba(120, 160, 255, 0.1);
        }
        .triton-cover-text {
          flex: 1;
          min-width: 0;
        }
        .triton-cover-track {
          margin-top: 6px;
          height: 6px;
          border-radius: var(--triton-radius-pill, 999px);
          background: rgba(120, 160, 255, 0.12);
        }
        .triton-cover-fill {
          height: 100%;
          border-radius: var(--triton-radius-pill, 999px);
          background: var(--triton-accent, #4c8dff);
          transition: width 300ms ease-out;
        }
        .triton-cover-value {
          width: 36px;
          text-align: right;
          font-size: 0.85rem;
        }
        .triton-cover-buttons {
          display: flex;
          gap: 4px;
        }
        .triton-cover-buttons button {
          width: 30px;
          height: 30px;
          border: none;
          border-radius: 8px;
          background: rgba(120, 160, 255, 0.1);
          color: var(--triton-text, #eaf1ff);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .triton-cover-buttons ha-icon {
          --mdc-icon-size: 18px;
        }
      `,
    ]
  }
}

class TritonCoverCardEditor extends LitElement {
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

  _addCover() {
    this._set("covers", [...this._config.covers, { entity: "", name: "", tab: "" }])
  }

  _removeCover(index) {
    const covers = [...this._config.covers]
    covers.splice(index, 1)
    this._set("covers", covers)
  }

  _updateCover(index, key, value) {
    this._set("covers", this._config.covers.map((c, i) => (i === index ? { ...c, [key]: value } : c)))
  }

  _setTabs(text) {
    this._set("tabs", text.split(",").map((t) => t.trim()).filter(Boolean))
  }

  render() {
    if (!this._config) return html``
    return html`
      <div class="form">
        <details open>
          <summary>General</summary>
          <div class="section-content">
            <div>
              <label>Onglets (separes par des virgules)</label>
              <input .value=${this._config.tabs.join(", ")} @input=${(e) => this._setTabs(e.target.value)} />
            </div>
          </div>
        </details>

        <details open>
          <summary>Items</summary>
          <div class="section-content">
            ${this._config.covers.map(
              (cover, index) => html`
                <div class="triton-editor-row">
                  ${renderEntityPicker(this.hass, cover.entity, (v) => this._updateCover(index, "entity", v), {
                    includeDomains: ["cover"],
                  })}
                  <input .value=${cover.name} placeholder="Nom (optionnel)" @input=${(e) => this._updateCover(index, "name", e.target.value)} />
                  <input .value=${cover.tab} placeholder="Onglet (optionnel)" @input=${(e) => this._updateCover(index, "tab", e.target.value)} />
                  <button @click=${() => this._removeCover(index)}>✕</button>
                </div>
              `,
            )}
            <button @click=${this._addCover}>+ Ajouter un volet</button>
          </div>
        </details>
      </div>
    `
  }

  static get styles() {
    return [
      tritonEditorStyles,
      css`
        .triton-editor-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr auto;
          gap: 8px;
        }
        button {
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: rgba(255, 255, 255, 0.06);
          color: var(--primary-text-color, #f9fafb);
          padding: 6px 10px;
          cursor: pointer;
        }
      `,
    ]
  }
}

customElements.define("triton-cover-card", TritonCoverCard)
customElements.define("triton-cover-card-editor", TritonCoverCardEditor)

window.customCards = window.customCards || []
window.customCards.push({
  type: "triton-cover-card",
  name: "Triton Cover Card",
  description: "Controle volets/rideaux : position et boutons haut/stop/bas.",
  preview: true,
})

logTritonCard("triton-cover-card", "Triton Cover Card")
}

// ---- triton-media-card.js ----
{
// Triton — Media Card : pochette pleine largeur, barre de progression,
// chips source/piece, controles et volume.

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
}

// ---- triton-scene-list-card.js ----
{
// Triton — Scene List Card : liste de scenes/scripts avec bouton
// "+ Personnaliser".

const DEFAULT_CONFIG = {
  title: "",
  scenes: [],
  show_add_button: true,
  add_action: { action: "none" },
}

class TritonSceneListCard extends LitElement {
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
    return this._config.scenes.some((s) => oldHass.states[s.entity] !== this._hass.states[s.entity])
  }

  getCardSize() {
    return Math.max(2, this._config?.scenes?.length || 1)
  }

  static getStubConfig(hass) {
    const scenes = Object.keys(hass?.states || {})
      .filter((e) => e.startsWith("scene.") || e.startsWith("script."))
      .map((entity) => ({ entity }))
    return { ...DEFAULT_CONFIG, title: "Scenes", scenes }
  }

  static getConfigElement() {
    return document.createElement("triton-scene-list-card-editor")
  }

  _activate(entityId) {
    const domain = entityId.split(".")[0]
    this._hass.callService(domain, "turn_on", { entity_id: entityId })
  }

  _onAdd() {
    performTritonAction(this, this._hass, null, this._config.add_action)
  }

  render() {
    if (!this._config || !this._hass) return html``
    return html`
      <ha-card class="triton-card">
        ${this._config.title ? html`<div class="triton-scene-title">${this._config.title}</div>` : ""}
        ${this._config.scenes.map((scene) => this._renderScene(scene))}
        ${this._config.show_add_button
          ? html`<button class="triton-scene-add" @click=${() => this._onAdd()}>+ Personnaliser</button>`
          : ""}
      </ha-card>
    `
  }

  _renderScene(scene) {
    const disp = resolveEntityDisplay(this._hass, scene.entity, { name: scene.name, icon: scene.icon })
    return html`
      <button class="triton-scene-row" @click=${() => this._activate(scene.entity)}>
        <div class="triton-icon-badge"><ha-icon icon=${disp.icon}></ha-icon></div>
        <div class="triton-scene-text">
          <div class="triton-scene-name">${disp.name}</div>
          ${scene.description ? html`<div class="triton-muted">${scene.description}</div>` : ""}
        </div>
      </button>
    `
  }

  static get styles() {
    return [
      tritonCardStyles,
      css`
        .triton-scene-title {
          font-weight: 600;
          margin-bottom: 10px;
        }
        .triton-scene-name {
          font-weight: 600;
          font-size: 0.98rem;
        }
        .triton-scene-row {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          border: none;
          background: none;
          color: inherit;
          text-align: left;
          padding: 10px 0;
          cursor: pointer;
        }
        .triton-scene-row + .triton-scene-row {
          border-top: 1px solid rgba(120, 160, 255, 0.1);
        }
        .triton-scene-text {
          flex: 1;
          min-width: 0;
        }
        .triton-scene-add {
          width: 100%;
          margin-top: 12px;
          border: 1px dashed var(--triton-glass-border, rgba(120, 160, 255, 0.25));
          border-radius: var(--triton-radius-sm, 14px);
          background: none;
          color: var(--triton-accent, #4c8dff);
          padding: 10px;
          font-weight: 600;
          cursor: pointer;
        }
      `,
    ]
  }
}

class TritonSceneListCardEditor extends LitElement {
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

  _addScene() {
    this._set("scenes", [...this._config.scenes, { entity: "", name: "", description: "", icon: "" }])
  }

  _removeScene(index) {
    const scenes = [...this._config.scenes]
    scenes.splice(index, 1)
    this._set("scenes", scenes)
  }

  _updateScene(index, key, value) {
    this._set("scenes", this._config.scenes.map((s, i) => (i === index ? { ...s, [key]: value } : s)))
  }

  render() {
    if (!this._config) return html``
    return html`
      <div class="form">
        <details open>
          <summary>General</summary>
          <div class="section-content">
            <div>
              <label>Titre</label>
              <input .value=${this._config.title} @input=${(e) => this._set("title", e.target.value)} />
            </div>
          </div>
        </details>

        <details open>
          <summary>Items</summary>
          <div class="section-content">
            ${this._config.scenes.map(
              (scene, index) => html`
                <div class="triton-editor-scene-row">
                  ${renderEntityPicker(this.hass, scene.entity, (v) => this._updateScene(index, "entity", v), {
                    includeDomains: ["scene", "script"],
                  })}
                  <input .value=${scene.name} placeholder="Nom (optionnel)" @input=${(e) => this._updateScene(index, "name", e.target.value)} />
                  <input .value=${scene.description} placeholder="Description" @input=${(e) => this._updateScene(index, "description", e.target.value)} />
                  ${renderIconPicker(this.hass, scene.icon, (v) => this._updateScene(index, "icon", v))}
                  <button @click=${() => this._removeScene(index)}>✕</button>
                </div>
              `,
            )}
            <button @click=${this._addScene}>+ Ajouter une scene</button>
          </div>
        </details>

        <details>
          <summary>Styles</summary>
          <div class="section-content">
            <div>
              <label>Afficher le bouton "+ Personnaliser"</label>
              <select .value=${String(this._config.show_add_button)} @change=${(e) => this._set("show_add_button", e.target.value === "true")}>
                <option value="true">Oui</option>
                <option value="false">Non</option>
              </select>
            </div>
          </div>
        </details>
      </div>
    `
  }

  static get styles() {
    return [
      tritonEditorStyles,
      css`
        .triton-editor-scene-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 1fr auto;
          gap: 8px;
          align-items: end;
        }
        button {
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: rgba(255, 255, 255, 0.06);
          color: var(--primary-text-color, #f9fafb);
          padding: 6px 10px;
          cursor: pointer;
        }
      `,
    ]
  }
}

customElements.define("triton-scene-list-card", TritonSceneListCard)
customElements.define("triton-scene-list-card-editor", TritonSceneListCardEditor)

window.customCards = window.customCards || []
window.customCards.push({
  type: "triton-scene-list-card",
  name: "Triton Scene List Card",
  description: "Liste de scenes/scripts avec bouton + Personnaliser.",
  preview: true,
})

logTritonCard("triton-scene-list-card", "Triton Scene List Card")
}

// eslint-disable-next-line no-console
console.info(
  "%c TRITON %c Suite de 6 cartes chargee ",
  "color: #0B0F1A; background: #F2A65A; font-weight: 700; border-radius: 4px 0 0 4px; padding: 2px 6px;",
  "color: #F5F3EE; background: #151A26; font-weight: 500; border-radius: 0 4px 4px 0; padding: 2px 6px;",
)
