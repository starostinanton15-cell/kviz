/* ПОЗОВ — зв'язок екрана і телефонів через публічні MQTT-брокери (як у квізі, без сервера) */
const NET = (() => {
  const BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt'
  ];
  const q = new URLSearchParams(location.search);
  const override = q.get('broker'); // для локальних тестів: ?broker=ws://localhost:8888
  const enc = s => JSON.stringify(s);
  const rid = (n = 8) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
  const topic = room => 'vedboi/v1/' + room;

  function connect({ idx = 0, subs = [], onMessage, onStatus, onConnect }) {
    let cur = idx, client = null, done = false, timer = null;
    const api = {
      get idx() { return cur; },
      get online() { return !!(client && client.connected); },
      pub(t, obj, retain = false, qos = 0) {
        if (client && client.connected) client.publish(t, enc(obj), { qos, retain });
      }
    };
    const open = () => {
      const url = override || BROKERS[cur % BROKERS.length];
      onStatus && onStatus('connecting');
      client = mqtt.connect(url, { clientId: 'vb_' + rid(10), keepalive: 20, reconnectPeriod: 1500, connectTimeout: 7000, clean: true, protocolVersion: 4 });
      if (!override) timer = setTimeout(() => { if (done) return; client.end(true); cur = (cur + 1) % BROKERS.length; open(); }, 7000);
      client.on('connect', () => {
        done = true; clearTimeout(timer);
        if (subs.length) client.subscribe(subs, { qos: 0 });
        onStatus && onStatus('online'); onConnect && onConnect(cur);
      });
      client.on('reconnect', () => onStatus && onStatus('connecting'));
      client.on('offline', () => onStatus && onStatus('offline'));
      client.on('message', (t, buf) => {
        if (!buf || !buf.length) return;
        let m; try { m = JSON.parse(new TextDecoder().decode(buf)); } catch (e) { return; }
        onMessage && onMessage(t, m);
      });
    };
    open();
    return api;
  }
  return { connect, topic, rid, BROKERS };
})();
