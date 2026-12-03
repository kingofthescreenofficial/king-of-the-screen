/** Whole USDC amounts are sufficient for the agreed, integer-priced ladder. */
export const GOAL = 1_000_000;

export function nextPrice(previous) {
  if (!Number.isSafeInteger(previous) || previous < 1) throw new Error('Invalid capture price.');
  if (previous < 10) return previous + 1;
  if (previous < 100) return previous + 5;
  return Math.floor((previous * 11 + 5) / 10);
}

export function validateContent({ nickname, message, link }) {
  const content = { nickname: nickname.trim(), message: message.trim(), link: link.trim() };
  if (!content.nickname || content.nickname.length > 30) throw new Error('Enter a display name of 1–30 characters.');
  if (!content.message || content.message.length > 140) throw new Error('Enter a message of 1–140 characters.');
  if (content.link) {
    let url;
    try { url = new URL(content.link); } catch { throw new Error('Enter a complete HTTPS link.'); }
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use an HTTPS link without login details.');
    content.link = url.href;
  }
  return content;
}

export function createDemoState() {
  return { price: 1, treasury: 0, captures: [], closed: false };
}

/** Pure local simulation. Never use this client-side state as payment authority. */
export function captureDemo(state, input, timestamp = new Date().toISOString()) {
  if (state.closed) throw new Error('The goal has been reached. The screen is final.');
  const content = validateContent(input);
  const capture = { ...content, number: state.captures.length + 1, amount: state.price, timestamp };
  const treasury = state.treasury + state.price;
  return { price: nextPrice(state.price), treasury, closed: treasury >= GOAL, captures: [...state.captures, capture] };
}
