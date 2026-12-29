# drathar.dev

My business card on the web: who I am, how to reach me, and the apps I'm working on.

The board on the card is Conway's Game of Life with Cellmate's two-sided rules. Visitors can add their own cells and press Play.

Everything the server needs is in `site/`. It's plain HTML, CSS and JavaScript, with no build step and no third-party requests, apart from one PHP script for each playtest. Open `site/index.html` in a browser to preview it.

## Cellmate playtest

`site/cellmate/` is the sign-up page for Cellmate's playtest, at https://drathar.dev/cellmate/, with a Hungarian version in `hu/`. When you change one language, change the other too. `register.php` emails each sign-up to hello@drathar.dev and stores nothing. The form needs PHP, so it only works on the server.

## Ciphermate playtest

`site/ciphermate/` is the same for Ciphermate, at https://drathar.dev/ciphermate/. What the form collects, and what the text beside its button promises, must match the [privacy policy](https://drathar.github.io/ciphermate-privacy/).

## Publish

Every push to `main` that changes `site/` uploads it to `/web/drathar.dev` on the server (`.github/workflows/publish.yml`). To upload without a change, open Actions, Publish, and choose Run workflow. Files removed from `site/` stay on the server until you delete them there.

The upload needs two repository secrets:

- `SSH_PRIVATE_KEY`: a key without a passphrase, made only for this. Its public half goes in the server's `~/.ssh/authorized_keys`.
- `SSH_KNOWN_HOSTS`: the server's line from `ssh-keyscan wh16.rackhost.hu`, so the upload can tell it's the right server.

To upload by hand:

```bash
scp -r site/* c81565drathar@wh16.rackhost.hu:/web/drathar.dev/
```

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org/). Switch on the check once in each clone:

```bash
git config core.hooksPath scripts/git-hooks
```

The font is [Gabarito](site/assets/gabarito-OFL.txt), under the SIL Open Font License.
