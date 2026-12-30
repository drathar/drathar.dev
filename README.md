# drathar.dev

My business card on the web: who I am, how to reach me, and the apps I'm working on.

The board on the card is Conway's Game of Life with Cellmate's two-sided rules. Visitors can add their own cells and press Play.

Everything the server needs is in `site/`. It's plain HTML, CSS and JavaScript, with no build step and no third-party requests. Open `site/index.html` in a browser to preview it.

## Cellmate playtest

`site/cellmate/` is the sign-up page for Cellmate's playtest, at https://drathar.dev/cellmate/, with a Hungarian version in `hu/`. When you change one language, change the other too. Testers first join the game's Google Group, then get the game from its closed test on Google Play. The page never sees their address. It can't tell whether someone joined either, so it only remembers the last step in their browser.

The group must let anyone join, and let only owners and managers see the members and their email addresses, because the page promises that other testers can't.

## Ciphermate playtest

`site/ciphermate/` is the same for Ciphermate, at https://drathar.dev/ciphermate/. It has its own group and its own closed test.

What both pages say about the testers' data must match the privacy policies of [Cellmate](https://drathar.github.io/cellmate-privacy/) and [Ciphermate](https://drathar.github.io/ciphermate-privacy/).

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
