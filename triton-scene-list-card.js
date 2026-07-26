// Triton — Scene List Card : liste de scenes/scripts avec bouton
// "+ Personnaliser".
import { LitElement, html, css } from "https://unpkg.com/lit-element@2.4.0/lit-element.js?module"
import {
  tritonCardStyles,
  tritonEditorStyles,
  mergeDeep,
  setValuePath,
  emitConfigChanged,
  resolveEntityDisplay,
  performTritonAction,
  renderEntityPicker,
  renderIconPicker,
  logTritonCard,
} from "./triton-core.js"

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
