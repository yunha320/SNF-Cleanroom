# SNF Cleanroom

[Play SNF Cleanroom](https://cleanroom-club.firmwaxwing5.chatgpt.site/)

Choose a suit and a name, meet friends in the Main Hall, and take a wafer through nine randomized challenges. This unofficial game draws inspiration from the Stanford Nanofabrication Facility in Allen L107. The layout and process sequence are fictionalized for play. Never use the game to operate equipment.

## Stockroom

![The Stockroom counter with the service robot and equipment shelves](bay6.png)

Collect Wafer Coins in the Main Hall and earn two per minigame win, including replays. Select **Stockroom** to preview an item. **Buy & equip** spends coins and puts the item on your character. Use **My kit** to switch or remove any owned item for free. Other players in the room can see your gear. It changes your appearance only.

| Category | Choices and Wafer Coin prices |
| --- | --- |
| Wafer cases | Ocean (2), Berry (4), Solar (6) |
| Wafers | Si (100) (2), Si (111) (4), Oxidized Si (6) |
| Tweezers | Steel (1), Ceramic (3), Carbon (5) |
| Safety glasses | Glacier (2), Amber (4), Orchid (6) |

Coins, purchases, equipment and progress are stored under your display name in this browser on this site. Players with saved progress from before the shop opened receive two coins per cleared step once. Use a distinct name on shared devices. Clearing site data removes the save.

## Explore

Move with WASD, arrow keys or a tap on the floor. Use **M** for the map, **E** for the next step or the Stockroom counter, and **B** for My kit. Press **Enter** for room chat, **Esc** to close it, and **1–5** for reactions. Chat shows up to ten minutes of messages from the current room since you entered. Use a nickname and keep personal information out of chat.

| Room | Challenges |
| --- | --- |
| Litho A | Resist coating, soft bake, Heidelberg maskless exposure |
| Litho B | Post-exposure bake, development, hard bake |
| Metal Lab | AJA2 metal deposition |
| Wet Lab | Lift-off |
| Dry Etch | Ox-gen plasma etching |

## Run locally

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To test multiplayer, open two tabs with different names. To serve the compiled game locally, run the commands below and visit [localhost](http://127.0.0.1:3000/).

```sh
npm test
npm run build
npm start
```

The hosted game uses a managed database. This standalone version runs the room logic against in-memory SQLite in a single Node.js process. Chat and presence reset when the process restarts. Local players have a separate room and browser save from the hosted game.

The server defaults to 127.0.0.1 and port 3000. Set HOST and PORT as needed. Use HTTPS for remote players. A static file host alone cannot run multiplayer or chat.

## Source guide

- `page.tsx`, `chat.tsx` and `art.tsx` handle the lobby, movement, chat and suits.
- `process.tsx` and `rounds.ts` define the map, games and changing patterns.
- `inventory.ts`, `stockroom.tsx` and `gear.tsx` implement the shop, wallet and wearable pixel art.
- `room.ts`, `schema.sql`, `database.mjs` and `api.mjs` handle shared rooms.
