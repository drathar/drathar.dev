# drathar.dev

My business card on the web: who I am, how to reach me, and the apps I'm working on.

The board on the card is Conway's Game of Life with Cellmate's two-sided rules. Visitors can add their own cells and press Play.

Everything the server needs is in `site/`. It's plain HTML, CSS and JavaScript, with no build step and no third-party requests. Open `site/index.html` in a browser to preview it.

## Publish

Find the domain's web folder on the server:

```bash
ssh c81565drathar@wh16.rackhost.hu 'pwd; ls -la'
```

Then copy the site into it, replacing `WEB_FOLDER`:

```bash
scp -r site/. c81565drathar@wh16.rackhost.hu:WEB_FOLDER/
```

The font is [Gabarito](site/assets/gabarito-OFL.txt), under the SIL Open Font License.
