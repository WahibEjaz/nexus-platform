# How Nexus is organised

```
database.rules.json   who may read and write what
src/
  config.js           shows or hides the demo account
  main.jsx            starts the app
  App.jsx             routes, and the check that you are logged in
  styles/             colours and sizes for both themes, base styles
  context/
    AuthContext.jsx   who is logged in: a real account or the demo
    CallContext.jsx   the video call, so it goes on while you change pages
    ThemeContext.jsx  light and dark
  data/
    DataContext.jsx   the actions every page uses, and which store they go to
    onlineStore.js    saves to Firebase
    demoStore.js      saves to localStorage
    seed.js           sample data for the demo
    firebase.js       login, password, devices
    calls.js          rings the other person and connects the two browsers
  lib/                money and dates as text, PDF files, two-step codes
  components/         buttons, fields, dialogs, sidebar, top bar, call bar
  pages/              one folder per page, with its own CSS file
```

## Two stores, one set of actions

A page calls an action such as `answerMeeting` or `recordPayment` and never saves anything itself. `DataContext` sends the action to `onlineStore` when you have an account and to `demoStore` in the demo. Both give the same data back, so the pages do not know which one they use.

## How the data is stored

```
nexus/people/<id>      name, company and role. Every member can read these.
nexus/private/<id>     two-step key and devices. Only the owner.
nexus/home/<id>        the meetings, documents, payments and activity this person can see
nexus/files/<doc>      the PDF, for the people the document was sent to
nexus/rounds/<id>      a founder's open round
nexus/raised/<id>      the confirmed money in that round
nexus/online/<id>      set while the person has the app open
nexus/ringing, calls   a call that is starting
```

Something shared by two people is written to both homes in one update, so either both copies change or none does.

The rules check each write. For example, you cannot sign as someone else, change a payment that was confirmed, confirm your own transfer, confirm a meeting you asked for yourself, or read another person's home.

## Payments

The sender writes a payment down as `pending`. The receiver changes it to `completed` or `failed`, and only then a completed one is added to the round, in the same update. The sender can take a pending one back. Totals are not stored, they are counted from the completed payments.

## Video calls

`calls.js` uses the database only to swap the connection details. The picture and sound go straight between the browsers with WebRTC. Only a STUN server is used, so there is no relay for networks that block direct connections.

## Styling

Components use the names in `tokens.css`, never raw colours, so both themes work without extra code. Text colours end in `-text` and are readable on every background they are used on.

## Adding a page

1. Create `src/pages/Name/Name.jsx` and its CSS module.
2. Add the route in `src/App.jsx`.
3. Add the link in `src/components/layout/Sidebar.jsx`.
