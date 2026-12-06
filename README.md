# Sewmini & Imesh — Wedding Invitation

Open `index.html` in a browser. It's a static site with no build step, so any static host works (GitHub Pages, Netlify, etc.).

## Customise
- **Text and details:** edit the `CONFIG` object at the top of `script.js`. It holds the names, date, venue, timeline, hotels, RSVP and registry.
- **Photos:** replace the files in `assets/photos/` and keep the same names. To show them in black and white, set `blackAndWhite: true` in `CONFIG`.
  - `couple.jpg` (hero background)
  - `sleeve.jpg` (the record cover)
  - `hands.jpg` (behind Save the Date)
  - `venue.jpg`
  - `accommodation.jpg`
  - `footer.jpg`
- **Music:** add your song as `assets/music.mp3`. It starts when the envelope opens, and the record player toggles it on and off.
- **RSVP:** by default the form only shows a thank-you message. To actually collect replies, set `CONFIG.rsvp.endpoint` to a form backend URL (for example Formspree or a Google Apps Script web app).

## Credits
- **Placeholder photos:** Unsplash via picsum.photos (Unsplash License).
- **Envelope:** lace artwork supplied by the couple (originals in `my_assets/`, web versions in `assets/envelope/`). The gold wax seal is drawn in code (`sealSVG()` in `script.js`).
- **Fonts:**
  - Noto Serif Display, Pinyon Script, Josefin Sans, Cormorant Garamond and Poppins (Google Fonts, SIL OFL)
  - Glacial Indifference (SIL OFL, self-hosted in `assets/fonts/` with its licence)
