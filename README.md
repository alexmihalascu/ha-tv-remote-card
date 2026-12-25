# TV Remote Card

Animated Home Assistant Lovelace card that behaves like a real Google TV /
Android TV remote: a D-pad, back/home/mute, volume, and a "now playing" strip
showing the current app and media (title + artwork) when the screen is on.

![TV remote card with D-pad and now playing strip, with demo data](screenshot.png)

## Installation

Add this repository to HACS as a custom **Dashboard** repository and install it.

```yaml
type: custom:tv-remote-card
remote_entity: remote.bedroom_chromecast
entity: media_player.bedroom_chromecast
name: Chromecast
room: Dormitor
accent: "#4285f4"
```

`remote_entity` (required) must come from the **Android TV Remote** integration
- it's what sends D-pad/back/home/volume key events via `remote.send_command`.
`entity` (optional) is the matching `media_player` - when set, the card shows
live "now playing" info (title, artwork, paused/playing) and uses its state to
decide on/off instead of the remote entity's own state.

## License

MIT
