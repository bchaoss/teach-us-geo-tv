const L = window.L;

const BOUNDARY_TYPES = ['countries', 'states', 'metros'];
const BOUNDARY_SOURCES = {
  countries:
    'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_boundary_lines_land.geojson',
  states:
    'https://raw.githubusercontent.com/EricDalnas/leaflet.us-states/main/src/us-states.geojson',
};

const STATE_NAMES_ZH = {
  AL: '阿拉巴马州',
  AK: '阿拉斯加州',
  AZ: '亚利桑那州',
  AR: '阿肯色州',
  CA: '加利福尼亚州',
  CO: '科罗拉多州',
  CT: '康涅狄格州',
  DE: '特拉华州',
  FL: '佛罗里达州',
  GA: '佐治亚州',
  HI: '夏威夷州',
  ID: '爱达荷州',
  IL: '伊利诺伊州',
  IN: '印第安纳州',
  IA: '艾奥瓦州',
  KS: '堪萨斯州',
  KY: '肯塔基州',
  LA: '路易斯安那州',
  ME: '缅因州',
  MD: '马里兰州',
  MA: '马萨诸塞州',
  MI: '密歇根州',
  MN: '明尼苏达州',
  MS: '密西西比州',
  MO: '密苏里州',
  MT: '蒙大拿州',
  NE: '内布拉斯加州',
  NV: '内华达州',
  NH: '新罕布什尔州',
  NJ: '新泽西州',
  NM: '新墨西哥州',
  NY: '纽约州',
  NC: '北卡罗来纳州',
  ND: '北达科他州',
  OH: '俄亥俄州',
  OK: '俄克拉何马州',
  OR: '俄勒冈州',
  PA: '宾夕法尼亚州',
  RI: '罗得岛州',
  SC: '南卡罗来纳州',
  SD: '南达科他州',
  TN: '田纳西州',
  TX: '得克萨斯州',
  UT: '犹他州',
  VT: '佛蒙特州',
  VA: '弗吉尼亚州',
  WA: '华盛顿州',
  WV: '西弗吉尼亚州',
  WI: '威斯康星州',
  WY: '怀俄明州',
};

function buildMetroQuery(names) {
  const query = new URL(
    'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Current/MapServer/93/query',
  );
  query.search = new URLSearchParams({
    where: names.map((name) => `BASENAME LIKE '%${name.replaceAll("'", "''")}%' `).join(' OR '),
    outFields: 'BASENAME,NAME,GEOID',
    returnGeometry: 'true',
    outSR: '4326',
    f: 'geojson',
  }).toString();
  return query.toString();
}

export function createMap({
  elementId,
  cartoKey = '',
  center = [39.5, -96.5],
  zoom = 4,
  minZoom = 2,
  maxZoom = 12,
  metroNames = [],
  channelName = 'shared-learning-map',
  popupName = 'sharedLearningMapWindow',
  mapWindowParam = 'mapWindow',
  controlRootId = '',
  initialBoundaryVisibility = {},
  getLessonState = () => ({}),
  applyLessonState = () => {},
}) {
  const isMapWindow = new URLSearchParams(window.location.search).get(mapWindowParam) === '1';
  const windowRole = isMapWindow ? 'popup' : 'main';
  const controlRoot = controlRootId ? document.getElementById(controlRootId) || document : document;
  const boundaryVisibility = Object.fromEntries(
    BOUNDARY_TYPES.map((type) => [type, Boolean(initialBoundaryVisibility[type])]),
  );
  const boundaryLayers = {};
  const boundaryRequests = {};
  let applyingRemoteState = false;

  const map = L.map(elementId, {
    center,
    zoom,
    minZoom,
    maxZoom,
  });

  L.tileLayer(
    `https://basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png?key=${cartoKey}`,
    {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    },
  ).addTo(map);

  const channel = new BroadcastChannel(channelName);

  function updateBoundaryButtons() {
    controlRoot.querySelectorAll('[data-boundary]').forEach((button) => {
      const active = Boolean(boundaryVisibility[button.dataset.boundary]);
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function isLessonMetro(feature) {
    const name = (feature.properties?.BASENAME || feature.properties?.NAME || '').toLowerCase();
    return metroNames.some((city) => name.includes(city.toLowerCase()));
  }

  async function loadBoundaryLayer(type) {
    if (boundaryLayers[type]) {
      return boundaryLayers[type];
    }
    if (!boundaryRequests[type]) {
      const url = type === 'metros' ? buildMetroQuery(metroNames) : BOUNDARY_SOURCES[type];
      boundaryRequests[type] = fetch(url)
        .then((response) => {
          if (!response.ok) {
            throw new Error('HTTP ' + response.status);
          }
          return response.json();
        })
        .then((data) => {
          if (data.error) {
            throw new Error(data.error.message || 'Boundary query failed');
          }
          if (!Array.isArray(data.features)) {
            throw new Error('Boundary service returned no GeoJSON features');
          }

          const features =
            type === 'metros'
              ? data.features.filter(isLessonMetro)
              : type === 'states'
                ? data.features.filter(
                    (feature) => !['AK', 'HI', 'PR'].includes(feature.properties?.STUSPS),
                  )
                : data.features;
          const filteredData = { ...data, features };
          const style =
            type === 'countries'
              ? { color: '#57534e', weight: 1.5, opacity: 0.8 }
              : type === 'states'
                ? { color: '#b8b8b8', weight: 1.1, opacity: 0.75, fill: false }
                : {
                    color: '#2563eb',
                    weight: 2,
                    opacity: 0.85,
                    fillColor: '#60a5fa',
                    fillOpacity: 0.07,
                  };

          boundaryLayers[type] = L.geoJSON(filteredData, {
            style,
            onEachFeature: (feature, layer) => {
              if (type === 'metros') {
                const name = feature.properties?.BASENAME || feature.properties?.NAME;
                if (name) {
                  layer.bindTooltip(name, { sticky: true });
                }
              } else if (type === 'states') {
                const code = feature.properties?.STUSPS;
                const englishName = feature.properties?.name;
                const chineseName = STATE_NAMES_ZH[code];
                if (englishName && chineseName) {
                  layer.bindTooltip(`${englishName} ${chineseName}`, {
                    className: 'state-tooltip',
                    sticky: true,
                    direction: 'top',
                    offset: [12, -8],
                  });
                }
                layer.on('mouseover', () => {
                  layer.setStyle({
                    color: '#92400e',
                    weight: 2.2,
                    fill: true,
                    fillColor: '#f59e0b',
                    fillOpacity: 0.16,
                  });
                  layer.bringToFront();
                });
                layer.on('mouseout', () => boundaryLayers.states.resetStyle(layer));
              }
            },
          });
          return boundaryLayers[type];
        })
        .catch((error) => {
          delete boundaryRequests[type];
          boundaryVisibility[type] = false;
          updateBoundaryButtons();
          console.error('Failed to load ' + type + ' boundary layer:', error);
          throw error;
        });
    }
    return boundaryRequests[type];
  }

  async function renderBoundaryLayers() {
    for (const type of BOUNDARY_TYPES) {
      if (!boundaryVisibility[type]) {
        if (boundaryLayers[type] && map.hasLayer(boundaryLayers[type])) {
          map.removeLayer(boundaryLayers[type]);
        }
        continue;
      }
      try {
        const layer = await loadBoundaryLayer(type);
        if (boundaryVisibility[type] && !map.hasLayer(layer)) {
          layer.addTo(map);
        }
      } catch {
        // Failed layers reset their own toggle; other boundary layers remain available.
      }
    }
  }

  function getMapState() {
    const mapCenter = map.getCenter();
    return {
      type: 'map-state',
      source: windowRole,
      center: [mapCenter.lat, mapCenter.lng],
      zoom: map.getZoom(),
      boundaryVisibility: { ...boundaryVisibility },
      lessonState: getLessonState(),
    };
  }

  function broadcastState() {
    if (!applyingRemoteState) {
      channel.postMessage(getMapState());
    }
  }

  async function applyMapState(state) {
    if (!state || state.type !== 'map-state' || state.source === windowRole) {
      return;
    }
    applyingRemoteState = true;

    if (state.boundaryVisibility && typeof state.boundaryVisibility === 'object') {
      BOUNDARY_TYPES.forEach((type) => {
        if (typeof state.boundaryVisibility[type] === 'boolean') {
          boundaryVisibility[type] = state.boundaryVisibility[type];
        }
      });
    }
    if (Array.isArray(state.center) && Number.isFinite(state.zoom)) {
      map.setView(state.center, state.zoom, { animate: false });
    }

    applyLessonState(state.lessonState || {});
    updateBoundaryButtons();
    await renderBoundaryLayers();
    applyingRemoteState = false;
  }

  channel.addEventListener('message', (event) => {
    const message = event.data;
    if (message?.type === 'request-map-state' && windowRole === 'main') {
      channel.postMessage(getMapState());
    } else if (message?.type === 'map-state') {
      applyMapState(message);
    }
  });

  map.on('moveend', broadcastState);

  controlRoot.querySelectorAll('[data-boundary]').forEach((button) => {
    button.addEventListener('click', () => {
      const type = button.dataset.boundary;
      if (!BOUNDARY_TYPES.includes(type)) {
        return;
      }
      boundaryVisibility[type] = !boundaryVisibility[type];
      updateBoundaryButtons();
      renderBoundaryLayers();
      broadcastState();
    });
  });

  renderBoundaryLayers();

  if (isMapWindow) {
    channel.postMessage({ type: 'request-map-state', source: 'popup' });
  }

  function setView(nextCenter, nextZoom) {
    map.setView(nextCenter, nextZoom);
    broadcastState();
  }

  function openMapWindow() {
    const url = new URL(window.location.href);
    url.searchParams.set(mapWindowParam, '1');
    const popup = window.open(url.toString(), popupName, 'popup=yes,width=1200,height=850');
    if (!popup) {
      alert('浏览器阻止了弹出窗口，请允许此网站打开弹出窗口后重试。');
    }
  }

  return {
    map,
    isMapWindow,
    setView,
    broadcastState,
    openMapWindow,
  };
}
