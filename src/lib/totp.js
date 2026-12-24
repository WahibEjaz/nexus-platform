// The codes in authenticator apps (TOTP, RFC 6238), made with the browser's own crypto.

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function createSecret() {
  return [...crypto.getRandomValues(new Uint8Array(32))].map(byte => ALPHABET[byte % 32]).join('')
}

function fromBase32(text) {
  const bits = [...text].map(letter => ALPHABET.indexOf(letter).toString(2).padStart(5, '0')).join('')
  return new Uint8Array(bits.match(/.{8}/g).map(byte => parseInt(byte, 2)))
}

export async function codeAt(secret, step) {
  const key = await crypto.subtle.importKey('raw', fromBase32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const counter = new DataView(new ArrayBuffer(8))
  counter.setUint32(4, step)
  const hash = new DataView(await crypto.subtle.sign('HMAC', key, counter.buffer))
  const offset = hash.getUint8(19) & 15
  return String((hash.getUint32(offset) & 0x7fffffff) % 1000000).padStart(6, '0')
}

// Also accepts the code before and after, because phone clocks are never exactly right
export async function isRightCode(secret, code, now = Date.now()) {
  const step = Math.floor(now / 30000)
  const valid = await Promise.all([step - 1, step, step + 1].map(s => codeAt(secret, s)))
  return valid.includes(code)
}

export const setupLink = (secret, email) => `otpauth://totp/Nexus:${encodeURIComponent(email)}?secret=${secret}&issuer=Nexus`
