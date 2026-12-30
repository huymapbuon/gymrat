// A passkey in software: just enough of an authenticator to register and sign in against the
// Worker without a browser.
import { createHash, createSign, generateKeyPairSync, randomBytes } from 'node:crypto'

const b64u = b => Buffer.from(b).toString('base64url')
const sha = b => createHash('sha256').update(b).digest()
const u16 = n => Buffer.from([n >> 8, n & 255])

export function newPasskey(origin, rpId = new URL(origin).hostname) {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
  const { x, y } = publicKey.export({ format: 'jwk' })
  const id = randomBytes(16)
  // COSE key as CBOR: {1: 2, 3: -7, -1: 1, -2: x, -3: y}
  const cose = Buffer.concat([Buffer.from('a5010203262001215820', 'hex'), Buffer.from(x, 'base64url'), Buffer.from('225820', 'hex'), Buffer.from(y, 'base64url')])
  const authData = (flags, more = Buffer.alloc(0)) => Buffer.concat([sha(rpId), Buffer.from([flags]), Buffer.alloc(4), more])
  const clientData = (type, challenge) => Buffer.from(JSON.stringify({ type, challenge, origin, crossOrigin: false }))
  const base = { id: b64u(id), rawId: b64u(id), type: 'public-key', clientExtensionResults: {} }
  return {
    create(options) {
      const data = authData(0x45, Buffer.concat([Buffer.alloc(16), u16(id.length), id, cose]))
      // {"fmt": "none", "attStmt": {}, "authData": bytes}
      const attestationObject = Buffer.concat([Buffer.from('a363666d74646e6f6e656761747453746d74a068617574684461746159', 'hex'), u16(data.length), data])
      return { ...base, response: { clientDataJSON: b64u(clientData('webauthn.create', options.challenge)), attestationObject: b64u(attestationObject), transports: ['internal'] } }
    },
    get(options) {
      const data = authData(0x05), client = clientData('webauthn.get', options.challenge)
      const signature = createSign('sha256').update(Buffer.concat([data, sha(client)])).sign(privateKey)
      return { ...base, response: { clientDataJSON: b64u(client), authenticatorData: b64u(data), signature: b64u(signature), userHandle: null } }
    },
  }
}
