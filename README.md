# Visit77 Business Suite

PMS / hotel business management dashboard built with **React 19 + Vite + Ant Design 6 + Redux Toolkit + Tailwind CSS 4**.

## Getting started

```bash
npm install
npm run dev          # dev server (uses .env.development)
npm run build        # production build (uses .env.production)
npm run build:staging# staging build (uses .env.staging)
npm run lint         # oxlint
npm run preview      # preview the production build
```

> Only **npm** is used for this repo (`package-lock.json`). Do not commit other lockfiles.

## Environment variables

All variables are prefixed with `VITE_` and live in `.env.development` / `.env.staging` / `.env.production`
(these files are gitignored — ask the team for values):

| Group | Examples |
| --- | --- |
| Runtime | `VITE_NODE_ENV`, `VITE_APP_MODE` |
| API | `VITE_APP_BASE_URL`, `VITE_APP_BOOKING_URL`, `VITE_APP_SOCKET_URL`, `VITE_APP_API_KEY` |
| Firebase | `VITE_APP_AUTH_DOMAIN`, `VITE_APP_PROJECT_ID`, `VITE_APP_STORAGE_BUCKET`, `VITE_APP_MESSAGING_SENDER_ID`, `VITE_APP_APP_ID`, `VITE_APP_MEASUREMENT_ID` |
| Keys / labels | `VITE_APP_ENCRY_KEY`, `VITE_APP_TOKEN_LABEL`, `VITE_APP_REFRESH_TOKEN_LABEL`, `VITE_APP_FCM_TOKEN_LABEL`, `VITE_APP_USER_TOKEN_LABEL`, `VITE_APP_NOTI_LABEL`, `VITE_APP_BOOKING_ADMIN_KEY`, `VITE_APP_BOOKING_ID`, `VITE_APP_VAPID_KEY` |
| Integrations | `VITE_APP_GOOGLE_MAP_API_KEY`, `VITE_APP_GOOGLE_RECAPTCHA_KEY`, `VITE_APP_WEB_URL` |

## Project structure

```
src/
├── main.jsx               # entry: Redux Provider + LanguageProvider
├── App.jsx                # routes (react-router v7)
├── constants.jsx          # env access + shared constants
├── api/
│   └── axiosInstance.js    # axios client (auth header, interceptors)
├── store/
│   ├── index.js            # configureStore
│   ├── rootReducer.js      # combines all reducers
│   └── slices/             # Redux Toolkit slices (one per domain)
├── pages/                  # route-level screens (one file per route)
├── components/
│   ├── AdminLayout.jsx     # authenticated shell / breadcrumb / menu
│   ├── ProtectedRoute.jsx  # auth guard
│   ├── BusinessGate.jsx    # business selection guard
│   ├── card/               # card UI
│   ├── checkIn/            # check-in wizard steps
│   ├── form/               # policy / setup forms
│   ├── input/              # custom inputs
│   ├── modal/              # dialogs (checkerPayee/ = checker & payee modals)
│   ├── ota/                # OTA booking status widgets
│   ├── otaRevenueTable/    # OTA revenue & remittance tabs
│   └── room/               # room creation steps
├── context/
│   └── LanguageContext.jsx # i18n provider
├── utils/                  # helpers, encryption, api error handling, check-in persistence
├── assets/                 # logo + fonts
└── index.css / App.css     # global styles (Tailwind)
```

### Conventions

- Route components live in `src/pages/`, reusable UI in `src/components/<feature>/`.
- Server state lives in `src/store/slices/*Slice.jsx`; API calls go through `src/api/axiosInstance.js`.
- Shared constants/env access go through `src/constants.jsx` (never read `import.meta.env` directly elsewhere).
- Components are PascalCase, slices end with `Slice`, folders under `components/` are camelCase.
