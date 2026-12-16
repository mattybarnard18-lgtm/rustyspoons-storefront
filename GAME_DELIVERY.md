# Custom kit delivery (Discord bot API)

Custom kit builder orders are delivered in game by the Discord bot's claim command.

1. A player buys a kit at `/custom`. Tip4Serv sends the payment webhook, and the site stores the kit against the
   player's Discord ID and in-game name.
2. The player runs the bot's claim command. The bot calls `POST /api/game-delivery/claim`.
3. The site checks the kit is paid for, not expired or refunded, and off cooldown. It then returns the console
   commands to run on the server.
4. The bot runs the commands over RCON and reports the result. A failed delivery gives the cooldown back.

Monthly kits last 31 days from payment and are extended on each renewal. Lifetime kits never expire. Refunded kits
stop working straight away. If a payment is lower than the price the builder quoted, the kit is set to `review` and
can't be claimed until staff sort it out.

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
