/** Register a Lovelace custom element and expose it in the card picker. */
export function registerCard({ type, element, name, description, preview }) {
  if (!customElements.get(type)) {
    customElements.define(type, element);
  }

  window.customCards = window.customCards || [];
  if (!window.customCards.some((card) => card.type === type)) {
    const metadata = { type, name, description };
    if (preview !== undefined) metadata.preview = preview;
    window.customCards.push(metadata);
  }
}
