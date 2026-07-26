// Triton — module partage (tokens, styles, helpers) consomme par les cartes
// de la suite. Famille independante de Nyx/Plutus/Elysia (meme architecture
// interne, pas de dependance croisee). Valeurs synchronisees avec
// themes/triton-theme/CHARTE_GRAPHIQUE.md et themes/triton-theme/themes/triton.yaml.

import { css, html } from "https://unpkg.com/lit-element@2.4.0/lit-element.js?module"

export const TRITON_VERSION = "0.1.0"

export const TRITON_TOKENS = {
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

export const tritonCardStyles = css`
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

export const tritonEditorStyles = css`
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

export function renderEntityPicker(hass, value, onChange, opts = {}) {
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

export function renderIconPicker(hass, value, onChange, label) {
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

export function mergeDeep(target, source) {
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

export function setValuePath(obj, path, value) {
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

export function removeValuePath(obj, path) {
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

export function emitConfigChanged(node, config) {
  const event = new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true })
  node.dispatchEvent(event)
}

export function resolveEntityDisplay(hass, entityId, overrides = {}) {
  const stateObj = entityId ? hass?.states?.[entityId] : undefined
  const name = overrides.name || stateObj?.attributes?.friendly_name || entityId || ""
  const icon = overrides.icon || stateObj?.attributes?.icon || "mdi:help-circle-outline"
  const unit = stateObj?.attributes?.unit_of_measurement || ""
  const state = stateObj?.state
  const isUnavailable = !stateObj || state === "unavailable" || state === "unknown"
  return { stateObj, name, icon, unit, state, isUnavailable }
}

export function performTritonAction(node, hass, entityId, actionConfig) {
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

export function logTritonCard(tag, displayName) {
  // eslint-disable-next-line no-console
  console.info(
    `%c ${displayName} %c v${TRITON_VERSION} `,
    "color: #070B14; background: #4C8DFF; font-weight: 700; border-radius: 4px 0 0 4px; padding: 2px 4px;",
    "color: #EAF1FF; background: #0F1A2B; font-weight: 500; border-radius: 0 4px 4px 0; padding: 2px 4px;",
  )
}
