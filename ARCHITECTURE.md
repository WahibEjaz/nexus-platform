# How Nexus is organised

```
src/
  main.jsx            starts the app
  App.jsx             routes, and the check that you are logged in
  styles/
    tokens.css        colours, sizes and spacing for both themes
    global.css        base styles and the page shell
  context/
    AuthContext.jsx   who is logged in, and switching role
    ThemeContext.jsx  light and dark
  data/
    seed.js           sample people, meetings, documents, payments and deals
    DataContext.jsx   the shared data, and every action that changes it
  lib/
    format.js         money and dates as text
    totp.js           two-step login codes
    documentText.js   the sample agreement, on screen and as a PDF
  components/
    ui/               buttons, fields, cards, dialogs
    layout/           sidebar, top bar and notifications
    Tour.jsx          the short guided tour
  pages/              one folder per page, with its own CSS file
```

## Data

Both roles read the same data from `DataContext`, so what one side does shows up for the other. A page never changes the data itself. It calls an action such as `answerMeeting` or `pay`, which updates the state, adds a line to the activity list and saves to `localStorage`.

Balances are not stored. They are counted from the opening balance and the completed payments.

The dates in `seed.js` are counted from today, so the demo always has meetings coming up.

To connect a real server, replace the actions in `DataContext.jsx` and `AuthContext.jsx` with requests. The pages can stay as they are.

## Two-step login

`totp.js` follows RFC 6238, the standard that authenticator apps use. It makes a random key, turns it into a QR code and checks the six digits with the browser's own crypto functions.

## Styling

Components use the names in `tokens.css`, never raw colours, so both themes work without extra code. Text colours end in `-text` and are readable on every background they are used on.

| Width           | Layout                         |
|-----------------|--------------------------------|
| Above 900px     | Sidebar that can be folded     |
| 900px and below | Sidebar opens from a menu button |

## Adding a page

1. Create `src/pages/Name/Name.jsx` and its CSS module.
2. Add the route in `src/App.jsx`.
3. Add the link in `src/components/layout/Sidebar.jsx`.
