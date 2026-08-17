const VERSION = "0.1.1";

const APP_NAMES = {
  "com.google.android.apps.tv.launcherx": "Google TV",
  "com.google.android.tvlauncher": "Google TV",
  "org.jellyfin.androidtv": "Jellyfin",
  "com.netflix.ninja": "Netflix",
  "com.google.android.youtube.tv": "YouTube",
  "com.google.android.videos": "Google TV Filme",
};

function appLabel(pkg) {
  if (!pkg) return "";
  if (APP_NAMES[pkg]) return APP_NAMES[pkg];
  const last = pkg.split(".").pop();
  return last ? last[0].toUpperCase() + last.slice(1) : pkg;
}

class TvRemoteCard extends HTMLElement {
  setConfig(config) {
    if (!config?.remote_entity) throw new Error("Definește remote_entity (integrarea Android TV Remote)");
    this.config = { name: "Telecomandă", room: "", accent: "#4285f4", ...config };
    this.attachShadow({ mode: "open" });
  }

  set hass(hass) { this._hass = hass; this.render(); }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, rows: 10, min_columns: 6, min_rows: 9 }; }

  remoteState() { return this._hass?.states[this.config.remote_entity]; }
  playerState() { return this.config.entity ? this._hass?.states[this.config.entity] : undefined; }

  send(command) {
    return this._hass.callService("remote", "send_command", { entity_id: this.config.remote_entity, command });
  }
  powerOn() { return this._hass.callService("remote", "turn_on", { entity_id: this.config.remote_entity }); }
  powerOff() { return this._hass.callService("remote", "turn_off", { entity_id: this.config.remote_entity }); }

  render() {
    const remote = this.remoteState();
    if (!remote || !this.shadowRoot) return;
    const player = this.playerState();
    const on = player ? !["off", "unavailable", "unknown"].includes(player.state) : remote.state === "on";
    const playing = player?.state === "playing";
    const ACCENT = this.config.accent;
    const app = appLabel(remote.attributes.current_activity);
    const label = !on ? "Oprit" : playing ? "Redă" : player?.state === "paused" ? "Pauză" : app || "Pornit";
    const title = player?.attributes.media_title;
    const image = player?.attributes.entity_picture;

    this.shadowRoot.innerHTML = `<style>
      :host{display:block;height:100%}ha-card{height:100%;box-sizing:border-box;overflow:hidden;position:relative;padding:20px;border-radius:26px;background:linear-gradient(160deg,var(--ha-card-background,var(--card-background-color)) 30%,color-mix(in srgb,${ACCENT} 10%,var(--ha-card-background,var(--card-background-color))));transition:background .5s ease}
      .head,.title,.status,.now,.dpadrow,.row,.facts{display:flex;align-items:center}.head{position:relative;justify-content:space-between}.title{gap:11px}.title ha-icon{--mdc-icon-size:28px;color:${ACCENT}}.title strong{display:block;font-size:17px}.title small{opacity:.62}
      .status{gap:7px;padding:6px 11px;border-radius:99px;font-weight:700;font-size:12px;background:color-mix(in srgb,${on ? ACCENT : "var(--secondary-text-color)"} 15%,transparent);color:${on ? ACCENT : "var(--secondary-text-color)"}}.status i{width:8px;height:8px;border-radius:50%;background:currentColor;animation:${playing ? "pulse 1.5s infinite" : "none"}}@keyframes pulse{70%{box-shadow:0 0 0 8px transparent}0%{box-shadow:0 0 0 0 currentColor}}
      .pwr{border:0;width:36px;height:36px;border-radius:50%;cursor:pointer;background:${on ? ACCENT : "color-mix(in srgb,var(--secondary-text-color) 14%,transparent)"};color:${on ? "#fff" : "var(--primary-text-color)"};font-size:17px}
      .now{gap:10px;margin:12px 0;padding:8px;border-radius:14px;background:color-mix(in srgb,var(--secondary-text-color) 7%,transparent);min-height:44px}
      .now img{width:44px;height:44px;border-radius:8px;object-fit:cover;flex:none}
      .now .placeholder{width:44px;height:44px;border-radius:8px;flex:none;display:grid;place-items:center;background:color-mix(in srgb,${ACCENT} 16%,transparent);color:${ACCENT}}
      .now .meta{overflow:hidden}.now .t1{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.now .t2{font-size:11px;opacity:.62}
      .dpad{width:180px;height:180px;margin:10px auto;display:grid;grid-template-columns:56px 56px 56px;grid-template-rows:56px 56px 56px;gap:6px;place-items:center}
      .dbtn{width:100%;height:100%;border:0;border-radius:16px;background:color-mix(in srgb,var(--secondary-text-color) 9%,transparent);color:var(--primary-text-color);cursor:pointer;display:grid;place-items:center;transition:.15s}
      .dbtn:active{transform:scale(.92);background:color-mix(in srgb,${ACCENT} 20%,transparent)}
      .dbtn.ok{background:${ACCENT};color:#fff;border-radius:50%}
      .dbtn ha-icon{--mdc-icon-size:26px}
      .up{grid-column:2;grid-row:1}.left{grid-column:1;grid-row:2}.ok{grid-column:2;grid-row:2}.right{grid-column:3;grid-row:2}.down{grid-column:2;grid-row:3}
      .row{justify-content:center;gap:9px;margin-bottom:9px}.rbtn{flex:1;border:0;border-radius:14px;padding:11px 6px;background:color-mix(in srgb,var(--secondary-text-color) 9%,transparent);color:var(--primary-text-color);font-weight:700;cursor:pointer;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:3px}.rbtn:active{transform:scale(.95)}.rbtn ha-icon{--mdc-icon-size:20px}
    </style><ha-card>
      <div class="head"><div class="title"><ha-icon icon="mdi:remote-tv"></ha-icon><div><strong>${this.config.name}</strong><small>${this.config.room}</small></div></div>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="status"><i></i>${label}</div>
          <button class="pwr" data-pwr="1"><ha-icon icon="mdi:power" style="--mdc-icon-size:18px"></ha-icon></button>
        </div>
      </div>
      <div class="now">
        ${image ? `<img src="${image}">` : `<div class="placeholder"><ha-icon icon="mdi:television-play"></ha-icon></div>`}
        <div class="meta"><div class="t1">${title || (on ? app || "Pe ecran" : "Ecran oprit")}</div><div class="t2">${title ? app : this.config.room}</div></div>
      </div>
      <div class="dpad">
        <button class="dbtn up" data-cmd="DPAD_UP"><ha-icon icon="mdi:chevron-up"></ha-icon></button>
        <button class="dbtn left" data-cmd="DPAD_LEFT"><ha-icon icon="mdi:chevron-left"></ha-icon></button>
        <button class="dbtn ok" data-cmd="DPAD_CENTER"><ha-icon icon="mdi:circle-medium"></ha-icon></button>
        <button class="dbtn right" data-cmd="DPAD_RIGHT"><ha-icon icon="mdi:chevron-right"></ha-icon></button>
        <button class="dbtn down" data-cmd="DPAD_DOWN"><ha-icon icon="mdi:chevron-down"></ha-icon></button>
      </div>
      <div class="row">
        <button class="rbtn" data-cmd="BACK"><ha-icon icon="mdi:arrow-left"></ha-icon>Înapoi</button>
        <button class="rbtn" data-cmd="HOME"><ha-icon icon="mdi:home"></ha-icon>Acasă</button>
        <button class="rbtn" data-cmd="VOLUME_MUTE"><ha-icon icon="mdi:volume-mute"></ha-icon>Mut</button>
      </div>
      <div class="row">
        <button class="rbtn" data-cmd="VOLUME_DOWN"><ha-icon icon="mdi:volume-minus"></ha-icon>Vol −</button>
        <button class="rbtn" data-cmd="VOLUME_UP"><ha-icon icon="mdi:volume-plus"></ha-icon>Vol +</button>
      </div>
    </ha-card>`;

    this.shadowRoot.querySelectorAll("[data-cmd]").forEach((el) => {
      el.onclick = () => this.send(el.dataset.cmd);
    });
    this.shadowRoot.querySelector("[data-pwr]").onclick = () => (on ? this.powerOff() : this.powerOn());
  }
}

customElements.define("tv-remote-card", TvRemoteCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "tv-remote-card", name: "TV Remote Card", description: "Telecomandă animată pentru Android TV / Google TV, cu D-pad și ce rulează pe ecran" });
console.info(`%c TV-REMOTE-CARD %c v${VERSION} `, "color:white;background:#4285f4;font-weight:700", "color:#4285f4;background:white");
