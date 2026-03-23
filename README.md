# 🔒 Encriptador AES-256 de Texto y Archivos Online Gratis

**Free AES-256 Text & File Encryptor.** Encrypt and decrypt text and files using AES-256-GCM with PBKDF2 key derivation (100 000 SHA-256 iterations). Every operation generates a fresh random 128-bit salt and 96-bit IV. Password strength meter with 4-segment visual indicator. No sign-up, no ads, 100% client-side — your data never leaves your device.

🌐 **Demo en vivo / Live demo:** [miguelacm.es/tools/text-encryptor](https://miguelacm.es/tools/text-encryptor)

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Features

- **AES-256-GCM:** Military-grade symmetric encryption with built-in authentication tag
- **PBKDF2 / Key derivation:** 100 000 SHA-256 iterations — brute-force attacks are computationally infeasible
- **Salt e IV aleatorios / Random salt & IV:** Fresh 128-bit salt + 96-bit IV per encryption — two identical plaintexts always produce different ciphertexts
- **Tab Texto / Text tab:** Encrypt plaintext → Base64 output; paste Base64 → decrypt back to plaintext
- **Tab Archivo / File tab:** Encrypt any file → downloads as `{name}.enc`; drop `.enc` file → downloads the original
- **Drag & drop:** Drop files directly onto the drop zone
- **Medidor de contraseña / Strength meter:** 4-segment visual indicator (length ≥8, uppercase, digits, special chars)
- **Panel técnico / Tech panel:** Collapsible view of all algorithm parameters (algorithm, key size, iterations, hash, salt, IV)
- **Sin servidor / Zero server:** Web Crypto API only — nothing is transmitted anywhere
- **Embebible / Embeddable:** Use it as an iframe on any website
- **Open source:** MIT license, use it freely

---

## 🚀 Quick start

```bash
git clone https://github.com/m-a-c-m/TextEncryptor.git
cd TextEncryptor
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables (optional)

```env
NEXT_PUBLIC_SITE_URL=https://miguelacm.es/tools/text-encryptor
NEXT_PUBLIC_EMBED_URL=https://miguelacm.es/embed/text-encryptor
```

---

## 📦 Embed on your website

### Iframe (plug & play)

```html
<iframe
  src="https://miguelacm.es/embed/text-encryptor"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="AES Text Encryptor — miguelacm.es"
  loading="lazy"
></iframe>
```

### Link with attribution (recommended for backlink)

```html
<a href="https://miguelacm.es/tools/text-encryptor" target="_blank" rel="noopener">
  Encriptador AES-256 gratis por MACM
</a>
```

> 💡 The link option generates a real backlink that benefits the project. Recommended if your platform supports custom HTML.

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 15 | React framework + SSG |
| [TypeScript](https://www.typescriptlang.org) | 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling |
| [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) | native | AES-256-GCM + PBKDF2 |
| [react-icons](https://react-icons.github.io/react-icons/) | 5 | Icons |

---

## 📄 License

MIT © [Miguel Ángel Colorado Marin (MACM)](https://miguelacm.es)

Built with ❤️ by **[MACM](https://miguelacm.es)** — Full Stack Developer & Cybersecurity Specialist from Guadalajara, Spain.

- 🌐 Portfolio: [miguelacm.es](https://miguelacm.es)
- 💼 LinkedIn: [linkedin.com/in/macm](https://www.linkedin.com/in/macm/)
- 🐙 GitHub: [github.com/m-a-c-m](https://github.com/m-a-c-m)
