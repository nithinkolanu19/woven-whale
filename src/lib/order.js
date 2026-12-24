import { contact } from "../data/site.js";
import { inr } from "./catalog.js";

// Checkout isn't wired to a backend yet: orders go to the team on WhatsApp.
// lines: [{ product, size, qty }]
export function whatsappOrderUrl(lines) {
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const text = `Hi Woven Whale, I'd like to order:\n${lines
    .map((l) => `• ${l.product.name}${l.size ? ` (Size ${l.size})` : ""} × ${l.qty} — ${inr(l.product.price * l.qty)}`)
    .join("\n")}\nSubtotal: ${inr(subtotal)}`;
  return `${contact.whatsapp}?text=${encodeURIComponent(text)}`;
}
