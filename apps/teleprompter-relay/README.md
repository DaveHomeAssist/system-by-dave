# Teleprompter relay

Carries teleprompter remote messages between a reader and a phone on different
networks. Design and message contract: `docs/teleprompter-remote.md`.

- `room.mjs`: shared rules (rooms, origins, frames, limits)
- `worker.mjs`, `wrangler.toml`: Cloudflare Worker plus one Durable Object per room
- `dev-server.mjs`: the same rules on Node for local work and tests

## Run it locally

```sh
npm run relay:teleprompter:dev -- --port 8787 --origins http://127.0.0.1:8080
```

Then serve the site on port 8080 and, in a local copy only, set
`window.TELEPROMPTER_RELAY_URL = 'ws://127.0.0.1:8787'` in
`js/teleprompter-remote-config.js` and add `ws://127.0.0.1:8787` to
`connect-src` in `teleprompter.html`. `npm run probe:teleprompter-remote` does
all of this by itself.

## Deploy and switch on (one time)

The Workers free plan covers this relay (SQLite-backed Durable Objects).

1. Open https://dash.cloudflare.com/sign-up and create a free account, or log
   in if you already have one.
2. In the left sidebar, click **Workers & Pages**. If Cloudflare asks you to
   choose a `workers.dev` subdomain, type any short name (for example
   `avbydave`) and save it. Write the name down.
3. On your Mac, open **Terminal** and go to your system-by-dave folder, for
   example `cd ~/Code/system-by-dave`.
4. Run `git checkout main && git pull` to get the latest code.
5. Run `npm ci` to install the tools.
6. Run `npx --yes wrangler@4 login`. A browser tab opens; click **Allow**, then
   return to Terminal.
7. Run `npm run relay:teleprompter:deploy`. When it finishes it prints a
   line like `https://teleprompter-relay.avbydave.workers.dev`. Copy that
   address.
8. Open that address with `/health` on the end (for example
   `https://teleprompter-relay.avbydave.workers.dev/health`) in your browser.
   It should show `ok`.
9. Open `js/teleprompter-remote-config.js` and change the last line to your
   address with `wss://` in place of `https://`:
   `window.TELEPROMPTER_RELAY_URL = 'wss://teleprompter-relay.avbydave.workers.dev';`
10. Run `git commit -am "Turn on the teleprompter phone remote"` and then
    `git push origin main`. (Or give Claude the address from step 7 and ask it
    to do steps 9 and 10.)
11. Wait for the **Deploy site to Pages** run to finish on GitHub (about 15
    minutes), then open https://avbydave.com/teleprompter.html on your laptop
    and click **Remote**. The dialog should show a QR code and **Connected**.
12. Turn off Wi-Fi on your phone, scan the code with the camera, and open the
    link. Check that both screens show the same code, then press **Play /
    Pause** on the phone. The laptop should start scrolling.

To turn it off again, set the URL back to `''` and push. The relay can stay
deployed; with no URL the page never connects to it.
