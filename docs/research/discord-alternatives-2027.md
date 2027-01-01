# Discord alternatives: sources for the 2027 update

Sources for `/blog/best-discord-alternatives-2026`, checked January 1, 2027. The July 2026 notes are in `discord-alternatives-2026.md`, and this file is correct where the two differ.

| App | Fact | Source |
| --- | --- | --- |
| Discord | Worldwide age groups launched in September 2026; more than 90% of users aren't asked to confirm | discord.com/blog/safer-for-teens-same-discord-for-adults |
| Discord | Calls are end-to-end encrypted except stage channels; "no current plans" for text | discord.com/blog/every-voice-and-video-call-on-discord-is-now-end-to-end-encrypted |
| Discord | No public IPO filing; only Form D notices, the latest from March 15, 2023 | data.sec.gov/submissions/CIK0001763840.json |
| Discord | Nitro is $9.99 a month | discord.com/nitro |
| Fluxer | Nothing is end-to-end encrypted today; calls and DMs planned for early 2027 | fluxer.com/help/encryption |
| Fluxer | An account without an email can't send messages | fluxer.com/help/claim-account |
| Fluxer | Federation and scheduled events planned for early 2027 | fluxer.com/roadmap, fluxer.com/help/federation |
| Fluxer | Plutonium is $4.99 a month or $49.99 a year; free limits are 25 MB and 720p at 30 fps | fluxer.com/plutonium |
| Fluxer | GIF picker | `GifPicker.tsx` in github.com/fluxerapp/fluxer |
| Stoat | One million users, March 29, 2026; Gifbox, June 30, 2026 | stoat.chat/updates |
| Stoat | Email required | support.stoat.chat/kb/getting-started/creating-an-account |
| Stoat | Android in early access; no iPhone app yet | stoat.chat/download, stoat.chat/download/ios |
| Stoat | Video and screen sharing | release notes in github.com/stoatchat/for-web |
| GameVox | Encrypted in transit only, including calls | gamevox.com/help/is-gamevox-encrypted |
| GameVox | Self-hosted servers need GameVox's cloud for sign-in | gamevox.com/help/can-members-join-a-self-hosted-server-if-gamevox-is-down |
| GameVox | Power-ups from $3 a month, Silver $4.99, 500 MB uploads, 1080p at 30 fps free | gamevox.com/pricing |
| Flotilla | MIT license; desktop builds for Linux, Windows, and macOS | LICENSE and releases in github.com/coracle-social/flotilla |
| Flotilla | Hosted plans from $5 a month, which include calls | flotilla.social/pricing |
| Flotilla | Screen sharing (1.12.0) and RSVPs (1.11.0) | CHANGELOG.md in the same repo |
| Matrix | matrix.org requires age 18 and a verified email | matrix.org/legal/terms-and-conditions |
| Matrix | No Matrix app fully replaces Discord yet | matrix.org/blog/2026/02/welcome-discord |
| Nerimity | Email required; web, Windows, macOS, Linux, and Android APK; runs on donations | nerimity.com, nerimity.com/register |
| Armada | iPhone beta on TestFlight; macOS app; import and bridge | Armada's CHANGELOG.md, `src/pages/Armada.tsx` |

## Searches

We had no Search Console access to soapbox.pub, so the target searches come from Google's autocomplete: screen share, without age verification, self hosted, open source, end to end encryption, and for gaming. Guides that rank for 2027 open with picks by use, then a table with price, phone apps, and signup.

## Measuring

npanel has no goals or outside-click counts, so each post's button carries `utm_source=soapbox.pub` and `utm_campaign=<slug>`. armada.buzz, ditto.pub, and shakespeare.diy are on npanel, where `visit:utm_campaign` counts the arrivals. Signups from posts get the Mailchimp tag "Blog post signup" (8985102).

Baseline, December 7 to 31, 2026: 1,522 Google visitors to soapbox.pub, 94% of them one-page visits. soapbox.pub sent 147 visitors to armada.buzz and 96 to ditto.pub, counting links from any page.
