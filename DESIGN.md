# Soapbox website design

## The idea

Soapbox's logo is four dots joined by lines. The site is that logo, drawn large. A dot is something we make, and a line is a real connection between two of them. Visitors should leave knowing that Soapbox makes a lot of things and that they work together.

Audience: people who have heard of one project (usually Ditto, Agora, or Shakespeare) and don't know about the rest; funders and press; developers. Most have never heard of Nostr, so say what a thing does before naming a protocol.

Tone: bright, plain, sure of itself. Flat poster colors, very large type, short sentences.

## The rules

1. Flat color only. No gradients, shadows, glows, blurs, or glass.
2. Sections are full-width bands of one color, placed directly against each other. Neighboring bands never share a color. White and `mist` give the eye a rest: use one at least every third band.
3. Circles are for things: products, people, steps, places. Lines join them, 8 to 34 px thick, white or yellow on color and blue on white. Never draw a line between two things that have nothing to do with each other.
4. Everything that isn't a circle has big round corners: 2rem for panels, 1.75rem for screenshots, full for buttons. Screenshots get a thick plain rim (`Shot`).
5. Type is left-aligned. No centered heroes, no small uppercase labels above headings, no badges as decoration, no check marks in front of every list item, no icon in a tinted square above a blurb.
6. Outfit for headings (weight 800, 700 for small ones), because its letters are built from the same circles as the logo. Figtree for text. Monospace only for code.
7. Body text is 18px or larger on bands. Use `text-soap-ink` on yellow, pink, cyan, lime, mist, and white. White text on blue and orange has to be 24px, or 18.7px bold, or larger. Where a page needs smaller text on those, put it in a white or mist `Panel`.
8. Motion belongs to the network (dots drift and pull on each other) and to scenes (see below). Text and layout don't animate on scroll. Everything stops for `prefers-reduced-motion`.
9. No emoji. Icons come from Lucide, and only where they tell you something.

## Colors

| Token | Hex | Used for |
|---|---|---|
| `soap-blue` | `#0a8cf0` | Soapbox itself, the map |
| `soap-line` | `#0668c4` | Lines in the distance on blue; links on white |
| `soap-violet` | `#7c52e0` | Ditto |
| `soap-orange` | `#ed4c18` | Agora |
| `soap-night` | `#100b15` | Dark mockups |
| `soap-green` | `#2ee66b` | Din |
| `soap-pink` | `#ff4f98` | Armada |
| `soap-amber` | `#ff8a1f` | npanel |
| `soap-magenta` | `#d227ec` | Shakespeare |
| `soap-yellow` | `#ffd234` | Highlights, hover, money |
| `soap-cyan` | `#19e0ea` | Infrastructure, Nostrify |
| `soap-lime` | `#a6db3c` | Toybox, play |
| `soap-ink` | `#1d0f30` | Text, footer, dark bands |
| `soap-mist` | `#e9f4ff` | Quiet bands and panels |

A product page leads with its own color. Its other bands use the rest of the palette.

## Din

Din had no official identity, so this site gives it one. The mark is the emoticon `:D`, Din's initial, stood upright: the colon is a pair of eyes and the D is an open mouth. Din never sits on a green background, because the face disappears into the page: use cyan, yellow, blue, or ink behind it. It's always ink on green with a yellow tongue. `DinFace` (`src/components/din/`) is the live version, whose eyes follow the pointer and whose mouth moves with `talking`; `/assets/network/din.svg` is the still one. Din's audience is mostly men who have never coded and want to build something big, so its pictures show ambitious ideas made real. The DinOS header plays `/assets/din/film.mp4` on a drawn laptop (`LaptopFilm`), and `hack.mp4` shows Din changing its own desktop. Both are recordings of Din's demo with made-up projects. The page sells a way of life: work should look as fun as the games, so its scenes (`WorkBlocks`, `RemoteRide`, `Stories`, drawn with `Scene`) move, celebrate, and end on a win. Never lead with an empty desktop, a calendar, or an inbox. Elsewhere, use `/assets/din/film-still.webp` or `/assets/din/build.webp` (a bike tour company's website on the Earth theme), and keep pastel or hacker-style themes for the theme picker. Version 1 is coming in 2027, and version 0.1 is out now as the early preview. Buttons say "Try the early preview", never "Download DinOS". Call the product DinOS, and call the desktop and its assistant Din.

## Ditto

Ditto is violet, and its header wears real themes. `ThemeStage` shows ditto.pub in eight of them, and each one spreads out from the dot that was pressed. Six ship with the app, and two (Cherry Blossom and Distant Worlds) were published by people who use Ditto. The app pictures in `/assets/ditto/app` are the same page of ditto.pub in each theme, so retake all nine together. `HomeStreet`, `FriendParty`, and `MovingDay` share the people and homes in `src/components/ditto/cast.ts`: a home stands for a profile, gray means a platform that sells ads, and the red-haired painter is the reader. The pets are Ditto's own Blobbis (`/assets/ditto/blobbi`). The posts in `ToyBox` have to work when pressed.

## Armada

Armada is pink. Its logo has a black sail and white waves on pink (`/assets/network/armada.svg`). On a pink background, use the original pink-on-black logo (`armada-dark.svg`, `ARMADA_ON_PINK` in `ecosystem.ts`) so the mark stands out.

## About and Get Involved

Both pages take place in one public square, drawn in `src/components/about/square.ts`. It has the neighbors, the wooden soapbox, and the Warden, a suit with a padlock for a head who wants quiet and always ends up joining in. About is yellow, and Get Involved is lime. Numbers in `TugOfWar` and `PaperPlane` are real counts from 2026, so update the drawing, its label, and the text together. The notes on `IssueBoard` come from our issue trackers. Anybody can open an issue, so `useOpenIssues` shows only hand-picked ones and new ones from reporters we know.

## MKStack

MKStack is blue, and its world is a soapbox derby: the kit is a cart, setup work is a pile of paper to jump, and the finish line is a live app. `src/components/mkstack/derby.ts` draws the carts, drivers, and Dork. Dork is the kit's AI agent, and his face comes from his terminal prompt, `<[o_o]>`. The parts named in the scenes have to be in the template's source, and the commands on the page have to work, so run them before changing them.

## Toolbox

The Toolbox is yellow, and each developer tool is drawn as a real one on a pegboard (`src/components/toolbox/art.ts`): npanel is a switch box, Mostr is a pair of jumper cables, and Nostrbook is a manual. A new tool in `showcaseApps.ts` needs a drawing in `art.ts`, a place in `links.ts`, and a job in `PegWall`. The nails in `NailRace` come from the benchmark in Ditto Relay's README.

## The main four

DinOS, npanel, Ditto, and Armada lead the home page, the navigation, and the share image. They sit in a square like the logo, and each side of it is a real connection. Agora, Shakespeare, and the rest have pages and places on the map.

## Product pages sell a life

The DinOS page (`src/pages/Din.tsx`) sets the bar for all product pages. Read it, and look at it running, before changing another one.

1. Lead with the reader's life, then the feature that makes it possible. "Run your business from a mountaintop" is Din Remote. "Finish your week by noon on Monday" is the assistant.
2. Zoom out. A page of narrow features or errands reads like a manual. Each section is one big promise, one short paragraph, and one thing worth watching.
3. Show the product full of life. Never show an empty screen, a settings page, or a list of mail as the main picture. When a real screenshot is dull, record the real product doing something exciting, or draw a scene.
4. Scenes tell a story with a win at the end: work falls like arcade blocks until the week is cleared, a snowboarder closes a deal mid-jump, a show sells out. They have characters, objects, numbers that climb, and a celebration. A scene explains the section by itself, with the sound off and the text covered.
5. Use live data when there is some. Each car on the home page's bridge (`BridgeTraffic`) is a real event on our relays.
6. No two neighboring sections use the same kind of picture. Pages mix scenes, real screenshots or film in a device, something to press, and a rest.
7. Keep the facts exact. Made-up people and amounts are fine inside a drawing. Claims in the text have to be true of the product today, checked in its code.

`src/components/scene/`

- `Scene` runs a canvas drawing. It handles size, pixel density, pausing off screen, and `prefers-reduced-motion` (one frame, at `still` seconds). Always give it a `label` that tells the story in words.
- `draw.ts` has the palette and shared shapes: `circle`, `box`, `text`, `din`, `confetti`, `dice` (repeatable random numbers), and the easing functions.
- `usePointer` tells a scene where the pointer is, for toys that visitors drag or press. Wrap the `Scene` in an element with its `shell` ref.
- `useCalm` is true for readers who ask for less motion. Hide controls that only move a scene.
- `LaptopFilm` plays a silent, looping video on a drawn laptop.
- Examples: `din/WorkBlocks`, `din/RemoteRide`, `din/Stories`, and `home/BridgeTraffic`.

## Toybox and Ecosystem

Toybox is a toy box. All 18 apps are toys drawn in `toybox/drawToys.ts`, with a shape for `toybox/physics.ts` and a trick for when they're poked. A new app in `showcaseApps.ts` needs a toy there too. Ecosystem follows one golden key (`ecosystem/shapes.ts`) through doors into each app's world.

## The parts

`src/components/site.tsx`

- `Band` is a section: `tone`, `inner` (column width), `id`.
- `Heading` is a title and its opening paragraph. `size="xl" | "lg" | "md"`.
- `Pill` is a button-shaped link: `look="ink" | "white" | "yellow" | "line"`, `size="md" | "sm"`. `Pills` wraps a row of them.
- `TextLink` is a link in running text. It takes the band's text color.
- `Panel` is a rounded block inside a band.
- `StepLine` shows steps in order as dots on a line. Across on wide screens, down on phones; `down` keeps it vertical.
- `Shot` is a screenshot with a rim.

`src/components/network/`

- `ProductHero` is a product page's first band. It puts the product in the middle of the circles it is tied to.
- `PageHero` is the same for other pages. Pass any `NetworkField` (or nothing) as `art`.
- `ConnectsTo` lists what a product is tied to, from the data. Use it on developer tool pages. On pages for everyday readers, show what they can connect in place of our plumbing, as the DinOS page does with `OneLogin` and `EverydayApps`.
- `NetworkField` draws any set of circles and lines. Coordinates are in its own `width` and `height`. Circles can hold a logo, a photo, or anything (`inside`), and can link somewhere. `lively` turns on the springs.
- `EcosystemMap`, `Journeys`, `ProductDot`, `ProductLink`, and `ConnectionList` are the rest.

`src/lib/ecosystem.ts` holds every product and connection. Only add a connection you can point to in code, in the app, or in a post.

`src/components/blog/PostEnd.tsx`

- `NextStep` is the one action after a post, in the color of the product it opens. Set `nextStep` in the post's `meta`. Links to our other sites get utm tags with the post's slug, so npanel can count the readers each post sends.
- `NewsletterSignup` follows every post, so posts don't need a newsletter form of their own.

Pages use `Layout`, which adds the navigation and footer.

## Copy

Headings name their subject. "It" is banned in headings and buttons (`npm run check-headings` looks for it), and so are "this", "that", "people", "things", or "everything" standing in for one, and nothing folksy: "Free public internet infrastructure", "Encrypted chats for groups", "Tools built for freedom".

Plain words, short sentences, Oxford commas. No em dashes. Don't set up a contrast ("not X, it's Y") or end a section on a slogan. Say what a thing does and let people judge it. Never write "in plain English" or "the way you'd tell a friend"; say what the reader can ask for. Never invent a number, a quote, or a feature.
