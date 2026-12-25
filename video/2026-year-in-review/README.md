# 2026 year in review video

`scenes.js` draws the video and `render.mjs` films it, a frame at a time, in headless Chromium. The finished file is `out/video.mp4`. Upload it to Blossom as it is and put its address in the post.

The footage is too big for this repo. Rebuild a footage folder with these parts, then run `render.mjs` with `FOOTAGE` set to its path:

- `rec/`: `record.mjs` films our live sites (Ditto's themes, Agora, the relay's home page, Shakespeare, Treasures, Polaroids, Surveil, and RangerStar). The page's clock moves one frame per picture, so the motion is smooth.
- `rec/` also holds what `record-ditto.mjs` films: eight real Ditto profiles, the theme picker, the games feed, and Bookstr's Books page. Scale phones to 560 pixels wide and save each as `clips/p_<name>`, `clips/themes2`, `clips/games`, and `clips/books`.
- `rec/` also holds what `record-din.mjs` films: Ditto in light themes (`clips/l_*`) and the snowboarder from the DinOS page (`clips/ride`). `clips/din` and `clips/hack` are the two films on that page.
- `still/x_*.jpg` are pictures of live Shakespeare apps, named in `wallnames.json`. `still/c_*.png` are community contributors' profile pictures. Look at each one before adding it.
- `foot/`: recordings the team posted on Nostr this year, plus Ditto's promo video, an Agora phone recording from `~/Documents/Soapbox`, and the DinOS film from `public/assets/din/film.mp4`.
- `clips/` and `still/`: `prep.py` cuts these from the two folders above.
- `icons/`: logos of other projects, from their own sites and GitHub pages. The ones shown in the post are in `public/assets/blog/soapbox-2026-year-in-review/apps`.

Paths in `prep.py` and `record.mjs` point at the folder used the first time, `/tmp/yir`.

The music is "Digital Lemonade" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0. The song runs at 120 BPM from the first sample, so cuts land on half seconds. Pass the file as `--music` and the credit line as `--credit`. A song at another tempo needs ffmpeg's `atempo` first.

`still/f_<name>.png` are the team's profile pictures from the Team Soapbox follow pack, and `still/g_<place>.jpg` are the cover photos of the Agora fundraisers.

## Recordings from Nostr

| Clips | Posted recording |
| --- | --- |
| feed | https://blossom.ditto.pub/a6eec26e5d2a29fd452442664efb1a1c5f5f10b9c9d54dad9011b2a54b10fe18.mp4 |
| knight | https://blossom.ditto.pub/034ba8a878a65511e35e311c335674f34ba6e0611d06ef30ff18d0d89a24e119.mp4 |
| gm | https://blossom.primal.net/cdee6f6310cdc7b7768ad64f26fda9b2920d677ca9e8759c878b61f3356dc72b.mp4 |
| badge | https://blossom.ditto.pub/900ca7ef0832d5140349a368658bcb1ac3f9119052f0ade888b0ba89a3b2b3e1.mp4 |
| sail,wave,call,colors | https://blossom.ditto.pub/01354f3f1347fc7fdf0ca88b5bd03f92170b72bf9a51aa8070da08e33b876c53.mp4 |
| tr1,tr2 | https://blossom.ditto.pub/e95c4829826579188241c1cc413c8169a3314a126f782e7f00a0b9c0e8d27c70.mp4 |
| birds | https://blossom.ditto.pub/809ec0fdf477b10cff27900ee15d6182ffe15716e82f68bf2ba8ec89241342eb.mp4 |
| lief | https://blossom.dreamith.to/4020df6c63413b1b77fcb86643ef73986a3191a4d706448b095d245461ae1ef0.mp4 |
| oota | https://blossom.dreamith.to/35b23014c8340db87481c636e0efb205608c31e327825d1e3d7b99f653ef023d.mp4 |
| espy | https://blossom.primal.net/78dcdd50d45b54398d26c489c12e3845a633a9c64a9bca0745814398ecd2d286.mp4 |
