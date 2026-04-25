# SENTINEL — Claude Code Implementation Blueprint

> **Use this as the main technical handoff for Claude Code / MiniMax M7.2.**
> Continue the existing SENTINEL repository. Do not restart the project.

---

## 1. Project Identity

```txt
Project name: SENTINEL
Previous working name: SatyaVault
Type: Secure evidence protection platform
Primary users: journalists, activists, whistleblowers, investigators
Core promise: evidence is encrypted in the browser before upload
Stack: React/Vite frontend + Node/Express backend + MongoDB Atlas + Supabase Storage
```

SENTINEL is not a normal file-upload app. The product value is the zero-knowledge evidence flow. The server must coordinate authentication, metadata, storage, and verification, but must never see plaintext evidence or encryption keys.

---

## 2. Current State Already Reached

Known local repo:

```bash
/Users/sahilniraula/Desktop/Project/sentinel
```

Known dev URLs:

```txt
Frontend: http://localhost:5173
Backend:  http://localhost:5001
```

The backend has already been run successfully. A past issue was simply that the server was not running, so always confirm backend health before debugging API/front-end behavior.

Observed backend capabilities:

- Express backend is created.
- MongoDB connection has worked.
- Supabase connection has worked.
- Supabase bucket observed: `evidence`.
- Root endpoint has responded with `SENTINEL backend is running`.
- Health endpoint has responded with a healthy JSON response.
- Helmet is configured.
- CORS is configured using `CLIENT_URL`.
- Cookies are enabled with `cookie-parser`.
- Morgan logging is present.
- Request JSON/urlencoded limits are configured.
- `trust proxy` is set.
- `X-Powered-By` is disabled.
- Rate limiting exists using `express-rate-limit`.
- Environment validation exists using Zod.
- ESM modules are enabled.
- JWT auth foundation exists.
- Refresh route correctly returns `Refresh token is required` when cookie is missing.
- Case model has been started.

---

## 3. Existing / Expected Repository Structure

Current observed frontend structure:

```txt
client/
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── assets/
    │   ├── hero.png
    │   ├── react.svg
    │   └── vite.svg
    ├── App.css
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

Move toward this structure gradually:

```txt
client/src/
├── components/
│   ├── layout/
│   ├── ui/
│   └── vault/
├── crypto/
├── features/
│   ├── auth/
│   ├── cases/
│   ├── certificates/
│   └── vault/
├── hooks/
├── pages/
├── services/
├── store/
├── styles/
├── utils/
├── App.jsx
├── index.css
└── main.jsx
```

Backend target:

```txt
server/src/
├── app.js
├── server.js
├── config/
│   ├── db.js
│   ├── env.js
│   └── supabase.js
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
└── utils/
```

---

## 4. Dependencies to Preserve

Backend libraries already used or expected:

```txt
express
mongoose
helmet
cors
cookie-parser
morgan
dotenv
express-rate-limit
@supabase/supabase-js
zod
bcryptjs
jsonwebtoken
nodemon
```

Do not upgrade or replace libraries casually. Any dependency change must have a reason.

---

## 5. Required Environment Variables

```env
PORT=5001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=...
JWT_SECRET=minimum_32_characters
JWT_REFRESH_SECRET=minimum_32_characters
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_BUCKET=evidence
CERT_HMAC_SECRET=minimum_32_characters
```

Rules:

- `NODE_ENV` must be `development`, `production`, or `test`.
- JWT secrets must be at least 32 characters.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only.
- Never expose service-role key to the client.
- `SUPABASE_BUCKET` should remain `evidence` unless the actual Supabase bucket is changed too.

---

## 6. Zero-Knowledge Architecture Rule

The server must never receive:

```txt
plaintext evidence
vault password
AES key
decrypted preview
original unencrypted file body
```

The browser must handle:

1. File selection.
2. SHA-256 hash of the original file.
3. PBKDF2 key derivation.
4. AES-GCM encryption.
5. Upload of encrypted blob.
6. Decryption after download.

The server must handle:

1. Authentication.
2. Case ownership.
3. Upload validation.
4. Supabase encrypted blob storage.
5. MongoDB metadata storage.
6. HMAC certificate signing.
7. Public verification.

---

## 7. Backend Layering Rules

```txt
Routes       = URL definitions and middleware chain only.
Controllers = req/res handling only.
Services    = business logic only.
Models      = Mongoose schemas only.
Middleware  = auth, upload, validation, errors, rate limits.
Utils       = reusable helpers.
```

Non-negotiable:

- Controllers should not directly touch database logic when a service exists.
- Services must not receive `req` or `res`.
- Supabase operations belong in `storage.service.js`.
- JWT helpers belong in `jwt.js` or auth service helpers.
- Error formatting must stay centralized.

Known bug to avoid:

```txt
SyntaxError: Identifier 'notFoundHandler' has already been declared
```

Fix by keeping only one `notFoundHandler` and one `errorHandler` export.

---

## 8. Authentication Contract

Roles:

```txt
journalist
activist
admin
```

JWT access payload:

```js
{
  id: user._id,
  role: user.role,
  tv: user.tokenVersion
}
```

Access token:

```txt
Lifetime: 15 minutes
Storage: memory only
Never store in localStorage
```

Refresh token:

```txt
Lifetime: 7 days
Storage: httpOnly cookie
Path: /api/v1/auth
SameSite: strict
Secure: true only in production
```

Cookie options:

```js
{
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/api/v1/auth'
}
```

---

## 9. Data Models

### User

```js
const userSchema = new Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['journalist', 'activist', 'admin'], default: 'journalist' },
  panicPinHash: { type: String },
  isVerified: { type: Boolean, default: false },
  lastLoginAt: { type: Date },
  tokenVersion: { type: Number, default: 0 }
}, { timestamps: true });
```

### Case

```js
const caseSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, minlength: 3, maxlength: 120, trim: true },
  description: { type: String, maxlength: 2000, trim: true },
  status: { type: String, enum: ['active', 'archived'], default: 'active' },
  defaultEvidenceVisibility: {
    type: String,
    enum: ['private', 'public_proof'],
    default: 'private'
  }
}, { timestamps: true });

caseSchema.index({ owner: 1, createdAt: -1 });
```

### Evidence

```js
const evidenceSchema = new Schema({
  case: { type: Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  originalName: { type: String, required: true, trim: true },
  mimeType: { type: String },
  originalSize: { type: Number, required: true },
  storageKey: { type: String, required: true },
  iv: { type: String, required: true },
  salt: { type: String, required: true },
  sha256Hash: { type: String, required: true, index: true },
  visibility: { type: String, enum: ['private', 'public_proof'], default: 'private' },
  status: { type: String, enum: ['secured', 'archived', 'deleted'], default: 'secured' }
}, { timestamps: true });

evidenceSchema.index({ case: 1, createdAt: -1 });
evidenceSchema.index({ sha256Hash: 1 });
```

### Certificate

```js
const certificateSchema = new Schema({
  evidence: { type: Schema.Types.ObjectId, ref: 'Evidence', required: true },
  case: { type: Schema.Types.ObjectId, ref: 'Case', required: true },
  issuedTo: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sha256Hash: { type: String, required: true },
  certId: { type: String, required: true, unique: true, index: true },
  issuedAt: { type: Date, default: Date.now },
  signature: { type: String, required: true }
}, { timestamps: true });
```

---

## 10. API Endpoints

### Auth

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/v1/auth/register` | No | Register user |
| POST | `/api/v1/auth/login` | No | Login and set refresh cookie |
| POST | `/api/v1/auth/refresh` | Cookie | New access token |
| POST | `/api/v1/auth/logout` | Yes | Clear cookie |
| POST | `/api/v1/auth/panic` | Yes/PIN | Invalidate all sessions |

### Cases

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/cases` | Yes | List own cases |
| POST | `/api/v1/cases` | Yes | Create case |
| GET | `/api/v1/cases/:id` | Yes + owner | Case detail |
| PATCH | `/api/v1/cases/:id` | Yes + owner | Update case |
| DELETE | `/api/v1/cases/:id` | Yes + owner | Archive case |

### Evidence

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/v1/cases/:id/evidence` | Yes + owner | Upload encrypted blob |
| GET | `/api/v1/cases/:id/evidence/:eid/download` | Yes + owner | Get encrypted blob URL |
| POST | `/api/v1/cases/:id/evidence/:eid/verify` | Yes/public by mode | Verify hash |
| PATCH | `/api/v1/cases/:id/evidence/:eid/visibility` | Yes + owner | Toggle visibility |

### Certificates

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/v1/certificates/:evidenceId` | Yes + owner | Generate certificate |
| GET | `/api/v1/certificates/:certId` | No | Public verification |

### Health

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/` | No | Root status |
| GET | `/health` | No | Health check |

---

## 11. Client Crypto Module

Create:

```txt
client/src/crypto/
├── keyDerivation.js
├── hash.js
├── encrypt.js
├── decrypt.js
└── index.js
```

Required functions:

```js
deriveKey(password, salt)
hashArrayBuffer(buffer)
hashFile(file)
encryptFile(file, password)
decryptBlob(encryptedBlob, password, iv, salt, mimeType)
```

Crypto requirements:

```txt
PBKDF2 hash: SHA-256
PBKDF2 iterations: 210000
Salt: random 16 bytes
AES mode: AES-GCM
AES key length: 256
IV: random 12 bytes
Key extractable: false
```

Correct upload order:

```txt
1. Read original file.
2. Hash original plaintext file.
3. Generate salt and IV.
4. Derive AES key.
5. Encrypt file.
6. Upload encrypted blob and safe metadata.
```

Do not hash the encrypted blob as the main integrity fingerprint. Hash the original file before encryption.

---

## 12. Evidence Upload Payload

Browser sends `FormData`:

```js
formData.append('file', encryptedBlob);
formData.append('iv', ivHex);
formData.append('salt', saltHex);
formData.append('sha256Hash', hashHex);
formData.append('originalName', sanitizedOriginalName);
formData.append('originalSize', String(file.size));
formData.append('mimeType', file.type || 'application/octet-stream');
formData.append('visibility', 'private');
```

Browser must not send:

```txt
password
AES key
plaintext file
plaintext preview
```

Server upload flow:

1. Verify JWT.
2. Verify case ownership.
3. Receive encrypted blob with multer memory storage.
4. Generate safe storage key.
5. Upload blob to private Supabase bucket.
6. Save metadata in MongoDB.
7. Return evidence metadata.

Storage key pattern:

```txt
users/{userId}/cases/{caseId}/evidence/{uuid}.bin
```

---

## 13. Certificate Signing

Canonical payload:

```txt
certId + '.' + sha256Hash + '.' + issuedAtISOString
```

Algorithm:

```txt
HMAC-SHA256 using CERT_HMAC_SECRET
```

Public response:

```json
{
  "success": true,
  "data": {
    "certId": "...",
    "sha256Hash": "...",
    "issuedAt": "...",
    "signature": "...",
    "verificationStatus": "valid"
  }
}
```

Never expose publicly:

```txt
storageKey
iv
salt
private case description
user email
private file metadata unless explicitly approved
```

---

## 14. Panic Mode

Frontend behavior:

1. Clear auth state immediately.
2. Clear app state immediately.
3. Clear `localStorage` and `sessionStorage`.
4. Use `navigator.sendBeacon('/api/v1/auth/panic', ...)`.
5. Redirect with `window.location.replace('/panic')`.
6. No animation delay.

Backend behavior:

1. Verify current user if possible.
2. Increment `tokenVersion`.
3. Clear refresh cookie.
4. Return generic success.

Panic button red style is only for panic mode.

---

## 15. Frontend Pages Required

Public:

```txt
/
 /about
/verify/:certId
/login
/register
/404
/access-denied
```

Vault:

```txt
/vault/dashboard
/vault/cases
/vault/cases/:id
/vault/certificates
/vault/settings
/panic
```

Dashboard should show:

- Total cases.
- Total evidence files.
- Recent evidence.
- Recent certificates.
- Quick create case.
- Quick upload evidence.
- Panic action.

Case detail should show:

- Case title.
- Case description.
- Status.
- Evidence list.
- Upload encrypted evidence component.
- Certificate generation action.

---

## 16. Recommended Development Order

```txt
1. Confirm backend health.
2. Confirm auth routes.
3. Complete case APIs.
4. Build frontend routing/layout.
5. Connect login/register.
6. Add protected routes.
7. Build and test crypto module in browser.
8. Implement evidence upload backend.
9. Connect upload UI.
10. List evidence.
11. Download encrypted blob.
12. Decrypt in browser.
13. Generate certificates.
14. Build public certificate verification.
15. Add panic mode.
16. Add 404 and access denied pages.
17. Consistency pass with style guide.
18. Update Postman collection and README.
```

---

## 17. Do Not Build Yet

Skip until MVP works:

```txt
blockchain anchoring
IPFS
WebAuthn/passkeys
2FA
team sharing
advanced redaction
offline-first mode
chunked uploads over 50MB
admin analytics
AI evidence analysis
```

---

## 18. Done Definition

The current phase is complete when this works from the browser:

```txt
Register
Login
Create case
Open case
Select file
Encrypt file in browser
Upload encrypted blob
Show evidence metadata
Generate certificate
Verify certificate publicly
Download encrypted blob
Decrypt file in browser
Panic clears session instantly
Logout works
Refresh works
```

---

## 19. Copy-Paste Prompt for Claude Code

```txt
Continue the existing SENTINEL project at /Users/sahilniraula/Desktop/Project/sentinel. Do not restart. Inspect the current files first. The backend already has Express, MongoDB, Supabase, env validation, security middleware, auth foundations, and health endpoints.

Your immediate goal is one secure MVP vertical slice: register, login, create case, encrypt file in browser using Web Crypto API, upload encrypted blob, save evidence metadata, generate HMAC certificate, and verify certificate publicly.

Preserve zero-knowledge architecture. The server must never receive plaintext evidence, encryption password, or AES key. Access tokens must not be stored in localStorage. Keep controllers thin, services clean, and Supabase operations inside storage service. Follow the provided blueprint and frontend style guide markdown files.

First run the project, verify backend health, inspect routes/models/services, then implement only the missing pieces in the recommended order. Avoid large rewrites unless absolutely necessary.
```
