const grid = document.querySelector('#topicGrid');
const searchInput = document.querySelector('#searchInput');
const scopeFilter = document.querySelector('#scopeFilter');
const clearButton = document.querySelector('#clearButton');
const mqttBadge = document.querySelector('#mqttBadge');
const mqttStateLabel = document.querySelector('#mqttState');
const brokerLabel = document.querySelector('#broker');
const topicPrefixLabel = document.querySelector('#topicPrefix');
const entityGrid = document.querySelector('#entityGrid');
const lastUpdate = document.querySelector('#lastUpdate');
const activeEntityCount = document.querySelector('#activeEntityCount');
const errorBox = document.querySelector('#errorBox');
const tm1638KeyGrid = document.querySelector('#tm1638KeyGrid');
const tm1638LedGrid = document.querySelector('#tm1638LedGrid');
const displayForm = document.querySelector('#displayForm');
const displayInput = document.querySelector('#displayInput');
const brightnessInput = document.querySelector('#brightnessInput');
const brightnessValue = document.querySelector('#brightnessValue');
const brightnessButton = document.querySelector('#brightnessButton');
const imageForm = document.querySelector('#imageForm');
const imageUrl = document.querySelector('#imageUrl');
const imageRefreshButton = document.querySelector('#imageRefreshButton');
const imageStatus = document.querySelector('#imageStatus');

let prefix = '';
let reconnectTimer = null;
let entities = new Map();

function formatValue(entity) {
  if (entity.value === null || entity.value === undefined) return 'Warte auf Wert';
  const value = String(entity.value).trim();
  if (/^(true|on|online)$/i.test(value)) return 'AN';
  if (/^(false|off|offline)$/i.test(value)) return 'AUS';
  if (entity.unit) return `${value} ${entity.unit}`;
  return value || '—';
}

function relativeTime(iso) {
  if (!iso) return 'noch kein Update';
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff) || diff < 1000) return 'gerade eben';
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `vor ${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `vor ${minutes}m`;
  return `vor ${Math.floor(minutes / 60)}h`;
}

function setMqtt(state) {
  const name = state.state || 'unknown';
  mqttBadge.className = `badge ${name}`;

  const labels = {
    connected: 'MQTT verbunden',
    connecting: 'Verbinde…',
    reconnecting: 'Reconnect…',
    disconnected: 'Getrennt',
    offline: 'Offline',
    error: 'MQTT-Fehler',
  };
  mqttStateLabel.textContent = labels[name] || name;

  if (state.error) {
    errorBox.textContent = state.error;
    errorBox.classList.remove('hidden');
  } else {
    errorBox.classList.add('hidden');
  }
}

function setSnapshot(snapshot) {
  prefix = snapshot.mqtt.topicPrefix || '';
  brokerLabel.textContent = snapshot.mqtt.broker || '–';
  topicPrefixLabel.textContent = prefix || '–';
  setMqtt(snapshot.mqtt);

  entities = new Map();
  (snapshot.entities || []).forEach((entity) => entities.set(entity.id, entity));
  render();
}

function render() {
  entityGrid.replaceChildren();
  tm1638KeyGrid.replaceChildren();
  tm1638LedGrid.replaceChildren();
  let newest = null;
  let activeCount = 0;

  for (const entity of entities.values()) {
    if (entity.receivedAt) activeCount++;
    if (entity.kind === 'key') {
      renderKey(entity);
      continue;
    }
    if (entity.kind === 'led') {
      renderLed(entity);
      continue;
    }
    if (entity.kind === 'display') {
      if (document.activeElement !== displayInput) displayInput.value = entity.value || '';
      continue;
    }
    if (entity.kind === 'brightness') {
      if (document.activeElement !== brightnessInput) {
        brightnessInput.value = entity.value ?? '5';
        brightnessValue.value = brightnessInput.value;
      }
      continue;
    }
    if (entity.kind === 'image_url') {
      if (document.activeElement !== imageUrl && entity.value) imageUrl.value = entity.value;
      continue;
    }
    if (entity.kind === 'image_status') {
      imageStatus.textContent = `${entity.value || 'unbekannt'}${entity.receivedAt ? ` · ${relativeTime(entity.receivedAt)}` : ''}`;
      continue;
    }
    if (entity.kind === 'image_refresh') continue;
    const card = document.createElement('article');
    card.className = `entity-card ${entity.group.toLowerCase()}`;

    const head = document.createElement('div');
    head.className = 'entity-head';

    const icon = document.createElement('span');
    icon.className = 'entity-icon';
    icon.textContent = entity.icon || '•';

    const title = document.createElement('div');
    title.innerHTML = `<span class="entity-group">${entity.group}</span><strong>${entity.name}</strong>`;

    head.append(icon, title);

    const value = document.createElement('div');
    value.className = 'entity-value';
    value.textContent = formatValue(entity);

    const meta = document.createElement('div');
    meta.className = 'entity-meta';
    meta.textContent = relativeTime(entity.receivedAt);

    card.append(head, value, meta);
    entityGrid.append(card);

    if (entity.receivedAt && (!newest || new Date(entity.receivedAt) > new Date(newest))) {
      newest = entity.receivedAt;
    }
  }

  lastUpdate.textContent = newest ? relativeTime(newest) : 'noch kein Wert';
  activeEntityCount.textContent = String(activeCount);
}

function isOn(value) {
  return /^(true|on|online|1)$/i.test(String(value));
}

function renderKey(entity) {
  const active = isOn(entity.value);
  const key = document.createElement('div');
  key.className = `tm1638-key ${active ? 'pressed' : ''}`;
  key.innerHTML = `<strong>${entity.icon}</strong><span>${active ? 'GEDRÜCKT' : 'FREI'}</span>`;
  key.title = entity.receivedAt ? `Taster ${entity.icon}: ${relativeTime(entity.receivedAt)}` : `Taster ${entity.icon}`;
  tm1638KeyGrid.append(key);
}

function renderLed(entity) {
  const active = isOn(entity.value);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `tm1638-led ${active ? 'active' : ''}`;
  button.innerHTML = `<span class="led-lamp"></span><span>${entity.icon} ${entity.name}</span>`;
  button.setAttribute('aria-pressed', String(active));
  button.addEventListener('click', () => publishEntity(entity.id, active ? 'OFF' : 'ON'));
  tm1638LedGrid.append(button);
}

async function publishEntity(id, value) {
  try {
    const response = await fetch('/api/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, value }),
    });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'MQTT-Befehl fehlgeschlagen.');
    }
    errorBox.classList.add('hidden');
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove('hidden');
  }
}

displayForm.addEventListener('submit', (event) => {
  event.preventDefault();
  publishEntity('tm1638_display', displayInput.value);
});

brightnessInput.addEventListener('input', () => {
  brightnessValue.value = brightnessInput.value;
});

brightnessButton.addEventListener('click', () => {
  publishEntity('tm1638_brightness', brightnessInput.value);
});

imageForm.addEventListener('submit', (event) => {
  event.preventDefault();
  publishEntity('display_image_url', imageUrl.value);
});

imageRefreshButton.addEventListener('click', () => {
  publishEntity('display_image_refresh', String(Date.now()));
});

function connectWebSocket() {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const socket = new WebSocket(`${protocol}//${location.host}/ws`);

  socket.addEventListener('open', () => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  });

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.event === 'snapshot') {
      setSnapshot(message.data);
    } else if (message.event === 'mqtt') {
      setMqtt(message.data);
    } else if (message.event === 'entity') {
      entities.set(message.data.id, message.data);
      render();
    }
  });

  socket.addEventListener('close', () => {
    mqttBadge.className = 'badge disconnected';
    mqttStateLabel.textContent = 'Viewer getrennt';
    reconnectTimer = setTimeout(connectWebSocket, 2000);
  });
}

fetch('/api/status')
  .then((response) => response.json())
  .then((snapshot) => setSnapshot(snapshot))
  .catch(() => {
    errorBox.textContent = 'API nicht erreichbar.';
    errorBox.classList.remove('hidden');
  });

setInterval(render, 10000);
connectWebSocket();
