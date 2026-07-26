// Triton — Climate Card : cadran circulaire, humidite, pills mode/ventilation,
// bouton power — esprit Sombre Bleute.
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
