 const __exports = {};
 /** Register a Lovelace custom element and expose it in the card picker. */
 function registerCard({ type, element, name, description, preview }) {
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
 Object.assign(__exports, { registerCard });
 return __exports;
