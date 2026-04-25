# SENTINEL — Continue From Here Summary

> **Use this file when you want Claude Code to understand the exact continuation point.**
> This is the practical “where are we and what now?” file.

---

## 1. What SENTINEL Is

SENTINEL is a secure evidence protection platform for journalists, activists, whistleblowers, and investigators. It protects sensitive evidence by encrypting files in the browser before upload.

The important concept:

```txt
The server stores encrypted blobs and metadata only.
The server never sees original file content or encryption keys.
```

---

## 2. Current Working Context

Repository:

```bash
/Users/sahilniraula/Desktop/Project/sentinel
```

Frontend:

```bash
cd client
npm run dev
```

Expected:

```txt
http://localhost:5173
```

Backend:

```bash
cd server
npm run dev
```

Expected:

```txt
http://localhost:5001
```

Health check:

```bash
curl http://localhost:5001/health
```

Do this before assuming anything is broken.

---

## 3. Already Done / Already Observed

Backend foundation:

- Express app exists.
- MongoDB connection works.
- Supabase connection works.
- Supabase bucket is `evidence`.
- `/` endpoint works.
- `/health` endpoint works.
- Helmet exists.
- CORS exists.
- Cookie parser exists.
- Morgan exists.
- Rate limiting exists.
- Env validation exists with Zod.
- JWT auth foundation exists.
- Refresh route exists.
- Case model has been started.
- Postman testing has been used.

Frontend foundation:

- Vite React app exists.
- Current files are still basic.
- UI needs to be structured into pages, reusable components, services, and crypto module.

---

## 4. Main Thing To Continue Now

Do not jump into advanced features. Complete this one vertical slice:

```txt
Register
→ Login
→ Create Case
→ Open Case Detail
→ Encrypt File in Browser
→ Upload Encrypted Blob
→ Store Evidence Metadata
→ Generate Certificate
→ Publicly Verify Certificate
```

That is the MVP backbone.

---

## 5. First Commands

```bash
cd /Users/sahilniraula/Desktop/Project/sentinel
```

Backend:

```bash
cd server
npm install
npm run dev
```

Frontend:

```bash
cd ../client
npm install
npm run dev
```

Check backend:

```bash
curl http://localhost:5001/
curl http://localhost:5001/health
```

If these fail, fix server boot first.

---

## 6. Known Previous Error

This appeared before:

```txt
SyntaxError: Identifier 'notFoundHandler' has already been declared
```

Fix by checking `server/src/middleware/errorHandler.js` and any imports/exports. Keep only one declaration.

Expected pattern:

```js
export const notFoundHandler = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
};
```

---

## 7. Backend Work Remaining

### Auth

Confirm these routes:

```txt
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
POST /api/v1/auth/panic
```

Expected auth behavior:

- Access token lifetime: 15 minutes.
- Refresh token lifetime: 7 days.
- Refresh token stored in httpOnly cookie.
- Access token stored in frontend memory only.
- Never use localStorage for access token.

### Cases

Complete or verify:

```txt
GET    /api/v1/cases
POST   /api/v1/cases
GET    /api/v1/cases/:id
PATCH  /api/v1/cases/:id
DELETE /api/v1/cases/:id
```

`DELETE` should archive the case, not hard-delete.

### Evidence

Implement:

```txt
POST /api/v1/cases/:id/evidence
GET  /api/v1/cases/:id/evidence/:eid/download
POST /api/v1/cases/:id/evidence/:eid/verify
```

Upload receives encrypted blob only.

### Certificates

Implement:

```txt
POST /api/v1/certificates/:evidenceId
GET  /api/v1/certificates/:certId
```

Public verification must not leak private metadata.

---

## 8. Frontend Work Remaining

Create this structure:

```txt
client/src/
├── components/
│   ├── layout/
│   ├── ui/
│   └── vault/
├── crypto/
├── hooks/
├── pages/
├── services/
├── store/
└── utils/
```

Pages needed:

```txt
/
/about
/login
/register
/verify/:certId
/vault/dashboard
/vault/cases
/vault/cases/:id
/vault/certificates
/vault/settings
/panic
/404
/access-denied
```

---

## 9. Services To Add

Create:

```txt
client/src/services/api.js
client/src/services/authService.js
client/src/services/caseService.js
client/src/services/evidenceService.js
client/src/services/certificateService.js
```

`api.js` should:

- Use `VITE_API_URL`.
- Set `withCredentials: true`.
- Attach access token from memory/state.
- Try refresh once on 401.
- Logout if refresh fails.

Example:

```env
VITE_API_URL=http://localhost:5001/api/v1
```

---

## 10. Crypto Module To Add

Create:

```txt
client/src/crypto/keyDerivation.js
client/src/crypto/hash.js
client/src/crypto/encrypt.js
client/src/crypto/decrypt.js
client/src/crypto/index.js
```

Required behavior:

```txt
PBKDF2-SHA256
210000 iterations
16-byte salt
AES-GCM 256-bit
12-byte IV
non-extractable key
SHA-256 hash of original file before encryption
```

Test the crypto module before making fancy upload UI.

Browser test flow:

```txt
Select test file
Encrypt it
Decrypt it
Open decrypted output
Confirm hash matches original
```

---

## 11. Evidence Upload Rules

Frontend sends:

```txt
encrypted blob
iv
salt
sha256Hash
originalName
originalSize
mimeType
visibility
```

Frontend must never send:

```txt
password
AES key
plaintext file
plaintext preview
```

Backend does:

```txt
verify user
verify case owner
receive encrypted blob
upload to Supabase private bucket
save metadata in MongoDB
return evidence record
```

---

## 12. Certificate Rules

Certificate generation:

```txt
certId = UUID
signature = HMAC-SHA256(certId + sha256Hash + issuedAt)
secret = CERT_HMAC_SECRET
```

Public verification returns:

```txt
certId
sha256Hash
issuedAt
signature
verificationStatus
```

Public verification does not return:

```txt
storageKey
iv
salt
user email
private case details
private file details
```

---

## 13. Panic Mode Rules

Panic mode is life-safety behavior.

When clicked:

```txt
clear frontend state immediately
clear storage
send beacon to backend
increment tokenVersion on backend
redirect with window.location.replace('/panic')
no animation delay
```

Do not add slow confirmation animations after final trigger.

---

## 14. UI Consistency Issues To Fix

The app should not have different random loading states.

Build one reusable loader system:

```txt
GlobalLoader
PageLoader
InlineLoader
ButtonLoader
CryptoProgress
```

Avoid random text-only loading like:

```txt
Loading...
```

Use consistent components.

---

## 15. Important Pages To Not Forget

Add these even if simple:

```txt
404 page
Access denied page
Panic page
Public certificate verify page
```

These were specifically requested and should not be missed.

---

## 16. Recommended Next Task Order

```txt
1. Run backend and frontend.
2. Verify / and /health.
3. Fix any boot errors.
4. Verify auth.
5. Complete case APIs.
6. Add frontend routing.
7. Add auth pages.
8. Add protected routes.
9. Add vault layout.
10. Add case pages.
11. Add crypto module.
12. Browser-test crypto.
13. Add evidence upload backend.
14. Add evidence upload UI.
15. Add evidence list.
16. Add certificate generation.
17. Add public verify page.
18. Add panic mode.
19. Add 404/access denied.
20. Final style consistency pass.
```

---

## 17. What Not To Do Right Now

Skip:

```txt
blockchain
IPFS
WebAuthn
2FA
advanced redaction
team sharing
AI features
admin analytics
mobile app
```

These are future enhancements.

---

## 18. Done Definition

This phase is done when:

```txt
User can register
User can log in
User can create a case
User can open case detail
User can encrypt a file in browser
User can upload encrypted evidence
Evidence appears in list
User can generate a certificate
Public can verify certificate
User can trigger panic mode
User can log out
Protected routes work
404 and access denied pages exist
UI feels consistent
```

---

## 19. Exact Claude Code Starter Prompt

```txt
Continue the SENTINEL project from the existing repo at /Users/sahilniraula/Desktop/Project/sentinel. Do not restart. First inspect the current files and run the backend/frontend. Confirm /health works.

Then complete the MVP vertical slice: auth, case CRUD, browser-side encryption, encrypted evidence upload, metadata storage, certificate generation, and public certificate verification.

Follow zero-knowledge rules: never send plaintext evidence, encryption password, or AES key to the server. Do not store access tokens in localStorage. Keep controllers thin and services clean. Add required pages including 404, access denied, panic, and public verify. Use the provided frontend style guide for consistent UI.
```
