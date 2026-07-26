// Triton — Cover Card : controle volets/rideaux (position + haut/stop/bas).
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
