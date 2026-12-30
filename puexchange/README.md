# PU Exchange redesign

A redesign concept for [puexchange.com](https://puexchange.com), in plain HTML, CSS and JavaScript. Open `index.html` in a browser to view it.

- Edit page content in `src/pages/`, and the header and footer in `src/layout.html`.
- Run `node build.mjs` to rebuild the pages. It needs no packages.
- Styles are in `assets/style.css` and behaviour is in `assets/site.js`.

## Before launch

- `assets/rates.js` is a snapshot from 30 December 2026. Connect it to the live rates API. The crypto table in `src/pages/rates.html` and the "Rates from" dates are typed in by hand.
- The contact form opens the visitor's email app. Connect it to a backend if you want submissions stored.
- Remove the `noindex` tag in `src/layout.html`.
- The logo, photos and app screens belong to PU Exchange. Get permission before publishing them.
