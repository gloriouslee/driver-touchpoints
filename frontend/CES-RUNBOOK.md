# FPT DCX · CES rehearsal

## On the presentation laptop

Run from the frontend folder after dependencies have been installed. Run the build before the event while online. Keep the build directory on the laptop.

```powershell
npm.cmd run build
npm.cmd run booth
```

Start at [the homepage](http://127.0.0.1:4101/). Check for **Explore 10 solutions** and **Connected Booth**. On phones the latter reads **Booth**. If missing, check the port printed by the booth server and refresh the page. A separate rehearsal copy may still be running on port 4100.

- Open **Solutions** to try a simulation, view FPT services or save a collection. **All solutions** returns to the list.
- Open **Business View** on the homepage to see a sample lead. Use **Business View** inside Marketing Cloud, Agentforce Marketing 1:1 or ChatGPT Apps for Journey Builder, the price objection or the service case.
- Choose **Try the 3-minute tour** for a fresh journey starting at AI search. **AI Agent Journey** and **AI readiness** open directly from the shortcuts. The idle screen links back to Home, Solutions and Booth.

Open http://127.0.0.1:4101/ces for the guided version or http://127.0.0.1:4101/ces?play=1 for a three-minute run. Press the presentation icon for notes, the arrows to navigate and Reset between guests. Audio uses the browser speech synthesizer. Use an installed English voice and rehearse it with Internet disconnected. Captions work without audio.

Open http://127.0.0.1:4101/booth and select Start booth session. Use Open visitor view in a second tab for a same-machine test. The default address is deliberately restricted to the laptop. The development server alone does not provide the pairing API.

## Private LAN rehearsal

Use only a trusted network where the organizer permits device-to-device traffic. This local rehearsal server uses HTTP and is unsuitable for public networks or real customer information. Stop the loopback booth process first. Substitute the actual approved private LAN IPv4 address of the laptop for the example.

```powershell
$env:BOOTH_HOST = "192.168.1.20"
npm.cmd run booth
```

Open the printed address on the laptop and choose Start booth session. Scan the QR from a phone on the same private network. The visitor must join explicitly. The independent chapter QR opens sample records without sharing the current session. Guest devices on cellular data cannot reach a private LAN address.

1. Select the E7 and Pearl white, then confirm a drive. Verify lead TD-101 on the selected display.
2. Complete the drive. Look for the Marketing Cloud journey. Reply Too expensive, then request a quote. Verify the transcript moves to Sales.
3. Report the service charge and verify CS-2048. Select a second guest and confirm their choices are separate.
4. End the session between groups. A disconnected guest must rescan. Stop the server with Ctrl+C after use. Remove the local override with Remove-Item Env:BOOTH_HOST.

Only choice indexes and anonymous session credentials travel to the local server. No CRM data or free text is sent. The display polls the server. Guest choices expire after 15 minutes without a choice. The room expires after 15 minutes without polling. RAM only. Reloading the same tab with session storage restores the current visitor or presenter while the room is alive. The display and phone use versioned long polling. Presenter replies use preset indexes. Other CRM edits are local previews. Use the guided tour on the laptop if networking fails.

## Rehearsing the two-way interaction

- In /ces, choose Show me beside the orb. Follow the highlight. Escape closes it.
- In /booth, open two separate visitor views. Book a drive on the first phone and reload each tab to confirm the selection survives.
- After Ask Sales for a quote, pause before reporting the service charge. In the booth choose Compare prices or Review financing and press Send to visitor. Check that only the selected visitor receives the sales reply.
- Submit the service case and send a second preset from the service desk. Check that the original sales reply remains visible. Each role can send one preset per visitor.
- Reconnect after a short interruption. If an action was not acknowledged, verify the latest step before retrying. A closed room needs a new QR code.
- Run node --test booth.test.cjs for the API tests. The 20 simulated clients exercise the local server only. Use actual phones on the approved LAN before the event.

## Solution Explorer

- Start /ces. Select ON.Optima, then Try it. Enable the family FAQ only and publish the demo. Select Use published FAQ in my search. Verify that Family has an Aurora result and Commuter does not.
- Save two solutions and open Take away. Reload the collection URL in another tab. Print the brief. Only product IDs travel in the URL. Use a visitor-accessible HTTPS host for a persistent link after the event. Local links stop working away from the booth.
- Run npm.cmd test -- --watchAll=false --runInBand src/data/ces.test.js src/data/solutions.test.js and node --test booth.test.cjs before a release.
- Approved media only. Keep originals and unapproved files outside public. Store a reviewed local MP4, poster, English WebVTT captions and optional WebVTT chapters under public/media. Add one item under media in src/data/solutions.js keyed by the solution ID, with title, src, poster, captions and optional chapters (paths begin with /media/). Run tests and build. Check captions, audio, fullscreen, touch playback, exit and resume offline. Remove the entry and public assets if rights expire.
- Review ../CES-ASSETS.csv before publishing. The inventory covers the current images and icons only. Verify all marks, product claims, typefaces and footage separately. Keep approvals outside the public directory.

## Release boundary

The static build can run the solo tour with a fallback to index.html for client routes. Connected mode requires booth.cjs or a separately provisioned backend. No production hosting, real lead intake, account system, analytics collection, LLM or CRM integration is configured. The 30-guest limit is a guardrail, not a tested capacity claim.

## Remaining delivery plan

- Test with the actual display, phone, network and audio before committing to a booth layout. Check local assets with external connections disabled.
- Extend the scripted highlights to the full journey, six personas, product video chapters, interactive vehicle and city. Use approved footage and architecture only.
- Add the approved lead destination, consent and retention policy, then authenticated administration and reporting. Keep real contact information isolated from all demo data.
- Validate concurrent load, pitch authoring, event controls, printable reports and deployment cost before public launch.
