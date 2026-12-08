const express = require('express');
const mqtt = require('mqtt');
const http = require('http');
const path = require('path');
const { WebSocketServer } = require('ws');

const config = {
  mqttHost: process.env.MQTT_HOST || 'pi4',
  mqttPort: Number(process.env.MQTT_PORT || 1883),
  mqttUsername: process.env.MQTT_USERNAME || '',
  mqttPassword: process.env.MQTT_PASSWORD || '',
  topicPrefix: process.env.MQTT_TOPIC_PREFIX || 'bedside_controller',
  httpPort: Number(process.env.HTTP_PORT || 3000),
};

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const values = new Map();
let mqttState = 'connecting';
let mqttError = '';

const entityCatalog = new Map([
  ['device_status', {
    id: 'device_status',
    name: 'Gerätestatus',
    group: 'Status',
    icon: '◉',
    value: null,
    receivedAt: null,
  }],
  ['blue_status_led', {
    id: 'blue_status_led',
    name: 'Blaue Status-LED',
    group: 'LED',
    icon: '●',
    value: null,
    receivedAt: null,
  }],
  ['room_temperature', {
    id: 'room_temperature',
    name: 'Raumtemperatur',
    group: 'Sensor',
    icon: '°C',
    unit: '°C',
    value: null,
    receivedAt: null,
  }],
  ['apds_clear', {
    id: 'apds_clear',
    name: 'Umgebungshelligkeit',
    group: 'Sensor',
    icon: '☀',
    unit: '%',
    value: null,
    receivedAt: null,
  }],
  ...['Rot', 'Grün', 'Blau'].map((color) => {
    const id = `apds_${color === 'Rot' ? 'red' : color === 'Grün' ? 'green' : 'blue'}`;
    return [id, {
      id,
      name: `Umgebungsfarbe ${color}`,
      group: 'Sensor',
      icon: '●',
      unit: '%',
      value: null,
      receivedAt: null,
    }];
  }),
  ['apds_proximity', {
    id: 'apds_proximity',
    name: 'Näherung',
    group: 'Sensor',
    icon: '↔',
    unit: '%',
    value: null,
    receivedAt: null,
  }],
  ...['oben', 'unten', 'links', 'rechts'].map((direction) => {
    const id = `gesture_${direction}`;
    return [id, {
      id,
      name: `Geste nach ${direction}`,
      group: 'Sensor',
      icon: '↔',
      value: 'OFF',
      receivedAt: null,
    }];
  }),
  ...Array.from({ length: 8 }, (_, index) => {
    const number = index + 1;
    return [`tm1638_key_${number}`, {
      id: `tm1638_key_${number}`,
      name: `Taste ${number}`,
      group: 'TM1638',
      kind: 'key',
      icon: String(number),
      value: 'OFF',
      receivedAt: null,
    }];
  }),
  ...Array.from({ length: 8 }, (_, index) => {
    const number = index + 1;
    return [`tm1638_led_${number}`, {
      id: `tm1638_led_${number}`,
      name: `LED ${number}`,
      group: 'TM1638',
      kind: 'led',
      icon: '●',
      value: 'OFF',
      receivedAt: null,
      commandTopic: `${config.topicPrefix}/switch/tm1638_led_${number}/command`,
    }];
  }),
  ['tm1638_display', {
    id: 'tm1638_display',
    name: 'TM1638 Anzeige',
    group: 'TM1638',
    kind: 'display',
    icon: '8',
    value: '',
    receivedAt: null,
    commandTopic: `${config.topicPrefix}/tm1638_display/set`,
  }],
  ['tm1638_brightness', {
    id: 'tm1638_brightness',
    name: 'Helligkeit',
    group: 'TM1638',
    kind: 'brightness',
    icon: '☼',
    value: '5',
    receivedAt: null,
    commandTopic: `${config.topicPrefix}/number/tm1638_helligkeit/command`,
  }],
  ['display_image_url', {
    id: 'display_image_url',
    name: 'Bild-URL',
    group: 'Display',
    kind: 'image_url',
    icon: 'URL',
    value: 'http://192.168.178.5:8080/display.jpg',
    receivedAt: null,
    commandTopic: `${config.topicPrefix}/display/image_url/set`,
  }],
  ['display_image_refresh', {
    id: 'display_image_refresh',
    name: 'Bild aktualisieren',
    group: 'Display',
    kind: 'image_refresh',
    icon: '↻',
    value: null,
    receivedAt: null,
    commandTopic: `${config.topicPrefix}/display/refresh`,
  }],
  ['display_image_status', {
    id: 'display_image_status',
    name: 'Bildstatus',
    group: 'Display',
    kind: 'image_status',
    icon: '●',
    value: 'Warte auf Update',
    receivedAt: null,
  }],
]);

function topicData(topic, payload, retained = false) {
  return {
    topic,
    value: payload.toString(),
    receivedAt: new Date().toISOString(),
    retained,
  };
}

function topicEntity(topic) {
  const suffix = topic.startsWith(`${config.topicPrefix}/`)
    ? topic.slice(config.topicPrefix.length + 1)
    : topic;
  const lower = suffix.toLowerCase();

  if (lower === 'status') return 'device_status';
  if (lower.includes('blue_status_led') && lower.endsWith('/state')) return 'blue_status_led';
  if (lower.includes('raumtemperatur') && lower.endsWith('/state')) return 'room_temperature';
  if (lower.includes('room_temperature') && lower.endsWith('/state')) return 'room_temperature';
  if (lower.includes('umgebungshelligkeit') && lower.endsWith('/state')) return 'apds_clear';
  if (lower.includes('umgebungsfarbe_rot') && lower.endsWith('/state')) return 'apds_red';
  if (lower.includes('umgebungsfarbe_gruen') && lower.endsWith('/state')) return 'apds_green';
  if (lower.includes('umgebungsfarbe_blau') && lower.endsWith('/state')) return 'apds_blue';
  if (lower.includes('naeherung') && lower.endsWith('/state')) return 'apds_proximity';
  if (lower.includes('geste_nach_oben') && lower.endsWith('/state')) return 'gesture_oben';
  if (lower.includes('geste_nach_unten') && lower.endsWith('/state')) return 'gesture_unten';
  if (lower.includes('geste_nach_links') && lower.endsWith('/state')) return 'gesture_links';
  if (lower.includes('geste_nach_rechts') && lower.endsWith('/state')) return 'gesture_rechts';
  if (lower === 'tm1638_display/set') return 'tm1638_display';
  if (lower.includes('tm1638_helligkeit') && lower.endsWith('/state')) return 'tm1638_brightness';
  if (lower === 'display/image_url/set') return 'display_image_url';
  if (lower === 'display/refresh') return 'display_image_refresh';
  if (lower === 'display/image_status/state') return 'display_image_status';

  const keyMatch = lower.match(/tm1638_taste_(\d+)\/state$/);
  if (keyMatch) return `tm1638_key_${keyMatch[1]}`;

  const ledMatch = lower.match(/tm1638_led_(\d+)\/state$/);
  if (ledMatch) return `tm1638_led_${ledMatch[1]}`;
  return null;
}

function updateEntity(topic, payload, retained) {
  const id = topicEntity(topic);
  if (!id || !entityCatalog.has(id)) return null;

  const entity = entityCatalog.get(id);
  let value = payload.toString();
  try {
    const parsed = JSON.parse(value);
    if (typeof parsed.state === 'string') value = parsed.state;
  } catch (_) {}
  entity.value = value;
  entity.receivedAt = new Date().toISOString();
  entity.retained = retained;
  entity.topic = topic;
  entityCatalog.set(id, entity);
  return entity;
}

function broadcast(event, data) {
  const message = JSON.stringify({ event, data });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(message);
  });
}

app.get('/api/status', (_req, res) => {
  res.json({
    mqtt: {
      state: mqttState,
      broker: `${config.mqttHost}:${config.mqttPort}`,
      topicPrefix: config.topicPrefix,
      error: mqttError,
    },
    entities: Array.from(entityCatalog.values()),
  });
});

app.get('/api/config', (_req, res) => {
  res.json({
    mqttHost: config.mqttHost,
    mqttPort: config.mqttPort,
    topicPrefix: config.topicPrefix,
  });
});

app.post('/api/publish', (req, res) => {
  const { id, value } = req.body || {};
  const entity = entityCatalog.get(id);
  if (!entity || !entity.commandTopic) {
    res.status(400).json({ error: 'Unbekannte oder nicht steuerbare Entität.' });
    return;
  }

  let payload = typeof value === 'string' ? value : String(value ?? '');
  if (entity.kind === 'display' && payload.length > 8) {
    res.status(400).json({ error: 'Die TM1638-Anzeige erlaubt maximal 8 Zeichen.' });
    return;
  }
  if (entity.kind === 'brightness' && (!Number.isInteger(Number(payload)) || Number(payload) < 0 || Number(payload) > 8)) {
    res.status(400).json({ error: 'Die Helligkeit muss eine ganze Zahl von 0 bis 8 sein.' });
    return;
  }
  if (entity.kind === 'image_url') {
    try {
      const url = new URL(payload);
      if (!/^https?:$/.test(url.protocol)) throw new Error('invalid protocol');
    } catch (_) {
      res.status(400).json({ error: 'Die Bild-URL muss mit http:// oder https:// beginnen.' });
      return;
    }
  }
  if (entity.kind === 'led' && !/^(ON|OFF)$/i.test(payload)) {
    res.status(400).json({ error: 'LED-Befehle müssen ON oder OFF sein.' });
    return;
  }

  if (mqttState !== 'connected') {
    res.status(503).json({ error: 'MQTT ist derzeit nicht verbunden.' });
    return;
  }

  payload = entity.kind === 'led' ? payload.toUpperCase() : payload;
  mqttClient.publish(entity.commandTopic, payload, { qos: 0, retain: false }, (error) => {
    if (error) {
      res.status(500).json({ error: `MQTT-Publish fehlgeschlagen: ${error.message}` });
      return;
    }
    if (entity.kind === 'image_url' || entity.kind === 'image_refresh') {
      entity.value = payload;
      entity.receivedAt = new Date().toISOString();
      entityCatalog.set(entity.id, entity);
      broadcast('entity', entity);
    }
    res.status(204).end();
  });
});

const mqttOptions = {
  clientId: `mqtt-status-viewer-${Math.random().toString(16).slice(2, 10)}`,
  clean: true,
  reconnectPeriod: 3000,
  connectTimeout: 10000,
};

if (config.mqttUsername) {
  mqttOptions.username = config.mqttUsername;
  mqttOptions.password = config.mqttPassword;
}

const mqttUrl = `mqtt://${config.mqttHost}:${config.mqttPort}`;
const mqttClient = mqtt.connect(mqttUrl, mqttOptions);

mqttClient.on('connect', () => {
  mqttState = 'connected';
  mqttError = '';
  broadcast('mqtt', { state: mqttState, error: mqttError });

  mqttClient.subscribe(`${config.topicPrefix}/#`, { qos: 0 }, (error) => {
    if (error) {
      mqttState = 'subscription-error';
      mqttError = error.message;
      broadcast('mqtt', { state: mqttState, error: mqttError });
      return;
    }
    broadcast('mqtt', { state: mqttState, error: '', subscribed: `${config.topicPrefix}/#` });
  });
});

mqttClient.on('message', (topic, payload, packet) => {
  const item = topicData(topic, payload, Boolean(packet.retain));
  values.set(topic, item);
  const entity = updateEntity(topic, payload, Boolean(packet.retain));
  if (entity) broadcast('entity', entity);
});

mqttClient.on('reconnect', () => {
  mqttState = 'reconnecting';
  mqttError = '';
  broadcast('mqtt', { state: mqttState, error: mqttError });
});

mqttClient.on('close', () => {
  if (mqttState !== 'reconnecting') mqttState = 'disconnected';
  broadcast('mqtt', { state: mqttState, error: mqttError });
});

mqttClient.on('offline', () => {
  mqttState = 'offline';
  broadcast('mqtt', { state: mqttState, error: mqttError });
});

mqttClient.on('error', (error) => {
  mqttState = 'error';
  mqttError = error.message;
  broadcast('mqtt', { state: mqttState, error: mqttError });
});

wss.on('connection', (socket) => {
  socket.send(JSON.stringify({
    event: 'snapshot',
    data: {
      mqtt: { state: mqttState, broker: `${config.mqttHost}:${config.mqttPort}`, topicPrefix: config.topicPrefix, error: mqttError },
      entities: Array.from(entityCatalog.values()),
    },
  }));
});

server.listen(config.httpPort, '0.0.0.0', () => {
  console.log(`MQTT Viewer: http://0.0.0.0:${config.httpPort}`);
  console.log(`MQTT Broker: mqtt://${config.mqttHost}:${config.mqttPort}`);
  console.log(`Topic: ${config.topicPrefix}/#`);
});

function shutdown() {
  mqttClient.end(true, () => server.close(() => process.exit(0)));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
