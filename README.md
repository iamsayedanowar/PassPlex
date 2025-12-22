![PassPlex](https://raw.githubusercontent.com/iamsayedanowar/PassPlex/refs/heads/main/GRP.png)

# PassPlex

PassPlex is a client-side, privacy-first password and passphrase generator built with React, TypeScript, Vite and Tailwind CSS. It generates cryptographically-strong passwords in the browser (using the Web Crypto API) and keeps everything local nothing is sent to any server by default.

## Features

- Generate cryptographically-strong passwords with flexible options (length, symbols, numbers, uppercase/lowercase)
- Passphrase generation with configurable word count and separator
- Real-time strength estimation and entropy / time-to-crack display
- Local history stored in browser `localStorage` (view / restore / delete)
- Mask / reveal toggle for the generated password
- Copy-to-clipboard with optional auto-clear (opt-in)
- Responsive UI for mobile and desktop

## Quick start

1. Clone the repository

```bash
git clone https://github.com/iamsayedanowar/PassPlex.git
cd PassPlex
```

2. Install dependencies and run the dev server

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser (Vite may show a different port).

## Scripts

- `npm run dev` — start development server
- `npm run build` — build for production
- `npm run preview` — preview the production build locally
- `npm run lint` — run ESLint

## Project layout

- `src/main.tsx` — app entry
- `src/App.tsx` — app shell, routing
- `src/pages/Index.tsx` — main page
- `src/components/PasswordGenerator.tsx` — main generator UI and logic
- `src/components/Navbar.tsx`, `src/components/Footer.tsx` — header / footer

## Privacy & Security

PassPlex is designed to keep user data local. By default:

- Passwords are generated in the browser using the Web Crypto API.
- History and settings are saved only to `localStorage` on the client.

## Development notes

- Uses Tailwind CSS and shadcn-style UI primitives.
- Path alias `@/*` is configured in `tsconfig.app.json` (baseUrl/paths).

If you run into TypeScript warnings about `baseUrl` deprecation, a temporary setting `ignoreDeprecations` is present in the `tsconfig.app.json` to silence the notice for TS 6.x. Plan to migrate away from `baseUrl` when upgrading to TypeScript 7.
