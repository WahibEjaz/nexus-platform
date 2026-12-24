# Nexus

A web app where investors and founders run a deal together: they plan meetings, talk on video, sign documents and follow the money.

**Live demo:** https://nexus-platform-beige.vercel.app

Pick a role on the login page, or use the form:

| Role         | Email              | Password    |
|--------------|--------------------|-------------|
| Investor     | investor@nexus.com | password123 |
| Entrepreneur | founder@nexus.com  | password123 |

## What you can try

- **Calendar:** ask for a meeting as one person, use Switch role, then accept or decline it as the other.
- **Documents:** upload a file, send it for review, draw a signature, and download the signed PDF once both sides have signed.
- **Payments:** move money between companies. The balance, the history and the funding round all change with it.
- **Video call:** uses your real camera, microphone and screen sharing. The person you call is simulated.
- **Security:** set up two-step login with a real authenticator app.

Everything works on phones and in dark mode.

## What is simulated

This is a front-end project with no server. The data is saved in your own browser and the money is not real. Passwords are never stored, so changing one only checks it. A file you upload stays on your device until you reload the page.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Built with

React 19, React Router, Vite, CSS Modules, FullCalendar, jsPDF, qrcode and Phosphor icons. It is hosted on Vercel, which publishes every push to `master`.

[ARCHITECTURE.md](ARCHITECTURE.md) explains how the code is organised.
