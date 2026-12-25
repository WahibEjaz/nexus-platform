# Nexus

A web app where investors and founders run a deal together: they plan meetings, talk on video, sign documents and follow the money.

**Live:** https://nexus-platform-beige.vercel.app

Create an account as an investor or a founder and invite the other side. The login page also has a demo account with sample members, for people who only want to look.

## What you can do

- **Calendar:** ask someone for a meeting. They accept or decline, and both calendars change right away.
- **Video call:** call a member from the browser, share your screen, and keep talking while you open other pages.
- **Documents:** upload a PDF up to 3 MB, send it to someone, and sign it by drawing or typing. When both have signed, the PDF you download has a page with the signatures.
- **Payments:** founders open a funding round. An investor sends the money from their own bank and records it here, and the founder confirms it when it arrives. Only confirmed money counts for the round.
- **Security:** change your password, use a code from an authenticator app, and log out other devices.

It works on phones and in dark mode.

## Good to know

- Nexus never moves money. It keeps the record of transfers that both sides agree on.
- Calls go directly from one browser to the other. Some office and mobile networks block that, and then the call does not connect.
- The code from the authenticator app is checked in the browser, so it is a second step for the person and not a server rule.
- The demo account runs on sample data saved in your own browser, and the person you call there is simulated. Set `DEMO` to `false` in `src/config.js` to take it off the login page.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

To use your own Firebase project, turn on Email/Password login and a Realtime Database, put your config in `src/data/firebase.js`, and publish `database.rules.json` as the database rules.

To test without touching a real database, start the Firebase emulator and run `VITE_EMULATOR=1 npm run dev`.

## Built with

React 19, React Router, Vite, CSS Modules, Firebase (login and Realtime Database), WebRTC, FullCalendar, PDF.js, pdf-lib, qrcode and Phosphor icons. Vercel publishes every push to `master`.

[ARCHITECTURE.md](ARCHITECTURE.md) explains how the code is organised.
