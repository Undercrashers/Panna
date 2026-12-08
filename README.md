# Panna wedding invitation recreation

A mobile-first, seven-page wedding invitation for Vivaan and Kavya. On desktop the invitation stays centered at phone width.

Run `npm run dev` and open `http://localhost:3000`. Tap the wax seal, then use the arrows, page dots, keyboard arrow keys, or a horizontal swipe. The music button toggles the local track, each easel opens the ceremony couplet, and the directions buttons open Maps.

Open `/editor` and enter the temporary password `pass1234` to edit the cover, couple and family lines, blessings, all five ceremonies, dates and times, venues, map locations, couplets, closing contact, and media filenames. The server checks the password and sets an eight-hour HTTP-only cookie; use **Lock editor** to end the session. This is a temporary code-stored password, not production-grade authentication. Changes are saved automatically to the **current browser only** and update the embedded preview live. Use **Export JSON** for a portable backup and **Import JSON** on another browser. To publish changes for every guest, the exported content needs to be committed or connected to an authenticated backend; this demo does not expose a public write endpoint.

The invitation data and artwork placement are stored in `app/invitation-data.json`. All 189 image/audio assets from the public demo are copied into `public/panna/`; the 14 font files are in `public/panna/fonts/`. The download scripts in `scripts/` can refresh those public assets. The interactive implementation is in `app/page.tsx`, with responsive styles in `app/globals.css`.

Artwork and invitation wording are reproduced from the public [Invifest Panna demo](https://invifest.in/demo/vivaan-kavya/) for this requested recreation.
