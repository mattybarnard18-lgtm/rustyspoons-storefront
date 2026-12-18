# Custom kit delivery (Discord bot API)

Custom kit builder orders are delivered in game by the Discord bot's claim command.

## Built-in Discord bot

The site runs the bot itself, so there's nothing extra to host. Discord sends slash commands to
`https://rustyspoons-store.uk/api/discord/interactions`, and the site delivers kits straight to the Rust Console
server over WebRcon. The server address and RCON password are read from Nitrado with `NITRADO_API_TOKEN` and
`NITRADO_SERVICE_ID`.

- `/kits` lists the player's kits, their status, and when each can next be claimed.
- `/claim [kit] [gamertag]` checks that the player is online, runs the give commands and reports the result.
  If the server is unreachable, the player is offline or nothing could be given, the cooldown isn't used. If only
  some items arrive, the cooldown is kept so nothing gets duplicated, and the player is asked to open a ticket.
  All replies are only visible to the person who ran the command.

**Setup:** in the Discord Developer Portal, open the application whose token is in `DISCORD_BOT_TOKEN`. Under
General Information, set **Interactions Endpoint URL** to the URL above and save. Discord checks the URL straight
away, and the site then creates the `/kits` and `/claim` commands on its own. The public key is read from Discord
with the bot token. `DISCORD_PUBLIC_KEY` can be set to override it.

The HTTP endpoints below are still available for any other bot or tool.

1. A player buys a kit at `/custom`. Tip4Serv sends the payment webhook, and the site stores the kit against the
   player's Discord ID and in-game name.
2. The player runs the bot's claim command. The bot calls `POST /api/game-delivery/claim`.
3. The site checks the kit is paid for, not expired or refunded, and off cooldown. It then returns the console
   commands to run on the server.
4. The bot runs the commands over RCON and reports the result. A failed delivery gives the cooldown back.

Monthly kits last 31 days from payment and are extended on each renewal. Lifetime kits never expire. Refunded kits
stop working straight away. If a payment is lower than the price the builder quoted, the kit is set to `review` and
can't be claimed until staff sort it out.

## Item Store (`/item-store`)

The Item Store sells every custom kit builder item one-off, in any amount. Each order is delivered once with the same
`/claim` command.

1. The player fills a basket on `/item-store` and logs in with Discord. Checkout calls `POST /api/item-store/orders`,
   which prices the basket on the server and saves it against their Discord account and gamertag with a code like
   `RSI-AB12CD34`.
2. The site adds the Tip4Serv product `item-store-order` to the cart, with the order total as the donation amount.
3. When the payment webhook arrives, the payment is matched to the order (see below) and the order is marked paid. If the payment is lower than
   the order total, the order is held for staff review. Refunds stop it being claimed.
4. `/kits` lists the player's orders. `/claim` delivers every ready order (and ready kit); `/claim order:<number>` claims
   just one. If nothing could be given (player offline, server down), the order stays ready. If only some items
   arrived, it is marked delivered so nothing is given twice, and the player is asked to open a ticket.

**Tip4Serv setup (done):** the products `item-store-order` (#112, donation, £2 minimum) and `custom-kit` (#113,
donation, monthly subscription that can also be bought once) are in the Tip4Serv category "Website checkout". The site
leaves that category out of its shop lists. Don't hide the category in Tip4Serv: Tip4Serv refuses checkout for products
in a hidden category. Neither product has Tip4Serv delivery commands, because the bot does the delivery.

**How payments are matched:** Tip4Serv only allows custom fields on its paid Pro plan, so the order code and kit
contents can't travel with the payment. Instead, the site saves the basket (Item Store) or the kit
(`POST /api/custom-kit/checkouts`) against the player's Discord account before checkout, and the checkout sends that
Discord ID to Tip4Serv. When the webhook arrives, each Item Store or Custom kit line is matched to the player's
pending order or kit for the same amount. If no amount matches, the newest one is used and the underpayment check
holds it for review. Gift card, coupon and loyalty point discounts count towards the amount, and `payment.free` is
handled. If the store moves to Tip4Serv Pro and an `order_code` field is added, codes are used first.

Monthly custom kits renew at the builder's price. Each `subscription.renewed` event adds 31 days. A kit with 20 or more
days left isn't extended again.

**Tip4Serv webhook events to enable:** `payment.success`, `payment.free`, `payment.refund` and `subscription.renewed`,
all sent to `https://rustyspoons-store.uk/api/webhooks/tip4serv`.
**Tip4Serv "Store specials":** the plain Tip4Serv products in the ITEM STORE category (1x Supply Signal, 1x Test
Generator, 50x Rockets, 25x Timed Explosive Charge, 500k Wood/Stones/Metal Fragments, 75k High Quality Metal) have no
Tip4Serv delivery commands. When one is paid, the webhook saves it as a ready Item Store order for the buyer's Discord
account, and they receive it with `/claim`. The mapping from Tip4Serv product to game items is in
`lib/store-specials.ts`; add a line there when you add a new item product. If the payment carries no gamertag, `/claim`
asks the player for one. ALL KIT TIMERS RESET is not handled by the site.

**Tip4Serv setup:** create a product with the slug `item-store-order`. Make it a **donation** product (with a minimum of £2 or
less), not a subscription, and add one text custom field with the marker `order_code`. Put it in any category: the
site hides it from the shop grid. Delivery is done by the bot, so give it no Tip4Serv commands.

Prices, bulk discounts, bundles and the minimum order are in `lib/item-store.ts` (`ITEM_STORE_MULTIPLIER` is the
markup over the kit builder's per-claim price).

## Prize Spins (`/prize-spins`)

Paid spins are bought on the site and every prize is claimed with the same `/claim` command.

1. The player logs in with Discord, picks a tier (£3, £5 or £7 a spin), the number of spins (1 to 20) and their
   gamertag. Checkout saves a pending spin order against their Discord account and adds the Tip4Serv product
   `prize-spins` to the cart, with the total as the donation amount.
2. The payment webhook matches the payment to that order by Discord ID and amount, the same way as Item Store orders,
   and the spins show up on the page. Underpaid orders are held for staff review. A refund cancels unused spins and
   any prizes from them that haven't been handed out.
3. Each spin is picked on the server. A player's first 2 spins each wipe use the boosted odds. Every win gets a code
   like `PS-1A2B3C4D`.
4. `/claim` (with no kit or order picked) hands out the wins:
   - **Item prizes** (wood, stones, metal, HQM, C4, rockets, supply signal, test generator) are given in game over
     RCON. The player has to be online, just like Item Store orders.
   - **Lifetime Elitekits and VIP** get the same Discord roles Tip4Serv gives for that product (read from the
     product's delivery actions). This only works when `/claim` is run in the server, and the bot needs the
     **Manage Roles** permission with its own role above the kit roles. If Discord refuses, the player is asked to
     screenshot the reply and open a ticket.
   - **One-time Elitekits and ALL KIT TIMERS RESET** are handed out by staff. `/claim` shows the prize with the win
     code and the player's Discord name, and asks them to screenshot it and open a ticket.
   `/kits` lists every win and its status.

**Tip4Serv setup (needed):** create a product with the slug `prize-spins` named "Prize spins". Make it a **donation**
product with a minimum of £3, in the "Website checkout" category, with no custom fields and no Tip4Serv delivery
commands. Until it exists, the page shows "Spin checkout opens soon" and demo spins still work.

## Settings

| Variable | Purpose |
| --- | --- |
| `GAME_DELIVERY_API_KEY` | Shared secret. The bot sends it as `Authorization: Bearer <key>`. Required. |
| `GAME_GIVE_COMMAND` | Optional. Command template, one per item. Default: `inventory.giveto "{player}" {item} {amount}` |

## Endpoints

All requests need the `Authorization: Bearer <GAME_DELIVERY_API_KEY>` header. Look players up by `discord_id` or by
`player` (in-game name, not case-sensitive).

### `GET /api/game-delivery/kits?discord_id=123456789012345678`

Lists the player's kits. `status` is `active`, `cooldown`, `expired`, `review` or `revoked`.

```json
{ "kits": [{ "kit_id": 4, "kit_name": "Raid kit", "plan": "monthly", "cooldown_hours": 12,
  "status": "cooldown", "claimable": false, "next_claim_at": "2026-12-17T08:00:00.000Z",
  "expires_at": "2027-01-16T20:00:00.000Z", "player_name": "Gamertag", "test_purchase": false,
  "items": [{ "code": "explosive.timed", "name": "Timed Explosive Charge", "quantity": 4 }] }] }
```

### `POST /api/game-delivery/claim`

```json
{ "discord_id": "123456789012345678", "kit_id": 4, "deliver_to": "Gamertag" }
```

`kit_id` is optional: leave it out to claim every ready kit. `deliver_to` is optional and overrides the name given
at checkout. The response lists the commands to run for each claimed kit, and which kits weren't ready:

```json
{ "claims": [{ "claim_id": 17, "kit_id": 4, "kit_name": "Raid kit", "player_name": "Gamertag",
  "commands": ["inventory.giveto \"Gamertag\" explosive.timed 4"], "next_claim_at": "..." }],
  "not_ready": [], "owned": 1 }
```

### `POST /api/game-delivery/claims/{claim_id}`

Report the result after running the commands:

```json
{ "status": "delivered" }
{ "status": "failed", "error": "Player is offline" }
```
