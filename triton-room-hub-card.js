// Triton — Room Hub Card : panneau de controle d'une piece avec onglets
// Lumieres/Climatisation/Volets/Media, presets d'ambiance et reglette de
// luminosite — esprit Sombre Bleute.
import { LitElement, html, css } from "https://unpkg.com/lit-element@2.4.0/lit-element.js?module"
import {
  tritonCardStyles,
  tritonEditorStyles,
  mergeDeep,
  setValuePath,
  emitConfigChanged,
  resolveEntityDisplay,
  renderEntityPicker,
  logTritonCard,
} from "./triton-core.js"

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
