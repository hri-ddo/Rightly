const KEY_STORAGE = 'rightly-evidence-aes-key'

export async function getOrCreateEvidenceKey(): Promise<CryptoKey> {
  const stored = sessionStorage.getItem(KEY_STORAGE)
  if (stored) {
    const raw = Uint8Array.from(atob(stored), (c) => c.charCodeAt(0))
    return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
  }
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt'])
  const exported = await crypto.subtle.exportKey('raw', key)
  const bytes = new Uint8Array(exported)
  sessionStorage.setItem(KEY_STORAGE, btoa(String.fromCharCode(...bytes)))
  return key
}

export async function encryptEvidence(plain: ArrayBuffer): Promise<ArrayBuffer> {
  const key = await getOrCreateEvidenceKey()
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain)
  const out = new Uint8Array(iv.byteLength + cipher.byteLength)
  out.set(iv, 0)
  out.set(new Uint8Array(cipher), iv.byteLength)
  return out.buffer
}

export async function sha256Hex(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}