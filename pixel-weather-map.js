// === 地理投影 ===
const GEO_BOUNDS = { lonMin: 72, lonMax: 136, latMin: 16, latMax: 55 };
const CANVAS_W = 800, CANVAS_H = 600;
const MAP_PADDING = 30;

function lonToX(lon) {
  return MAP_PADDING + (lon - GEO_BOUNDS.lonMin) / (GEO_BOUNDS.lonMax - GEO_BOUNDS.lonMin) * (CANVAS_W - MAP_PADDING * 2);
}
function latToY(lat) {
  return MAP_PADDING + (GEO_BOUNDS.latMax - lat) / (GEO_BOUNDS.latMax - GEO_BOUNDS.latMin) * (CANVAS_H - MAP_PADDING * 2);
}

// === 城市列表 ===
const CITIES = [
  { name: '北京', lat: 39.90, lon: 116.41 },
  { name: '上海', lat: 31.23, lon: 121.47 },
  { name: '广州', lat: 23.13, lon: 113.26 },
  { name: '深圳', lat: 22.54, lon: 114.06 },
  { name: '成都', lat: 30.57, lon: 104.07 },
  { name: '重庆', lat: 29.56, lon: 106.55 },
  { name: '武汉', lat: 30.59, lon: 114.31 },
  { name: '西安', lat: 34.26, lon: 108.94 },
  { name: '杭州', lat: 30.27, lon: 120.15 },
  { name: '南京', lat: 32.06, lon: 118.80 },
  { name: '哈尔滨', lat: 45.75, lon: 126.65 },
  { name: '长春', lat: 43.88, lon: 125.32 },
  { name: '沈阳', lat: 41.80, lon: 123.43 },
  { name: '大连', lat: 38.91, lon: 121.60 },
  { name: '天津', lat: 39.34, lon: 117.36 },
  { name: '济南', lat: 36.65, lon: 116.98 },
  { name: '青岛', lat: 36.07, lon: 120.38 },
  { name: '郑州', lat: 34.75, lon: 113.65 },
  { name: '长沙', lat: 28.23, lon: 112.94 },
  { name: '福州', lat: 26.07, lon: 119.30 },
  { name: '南宁', lat: 22.82, lon: 108.37 },
  { name: '昆明', lat: 25.04, lon: 102.68 },
  { name: '贵阳', lat: 26.65, lon: 106.71 },
  { name: '拉萨', lat: 29.65, lon: 91.13 },
  { name: '乌鲁木齐', lat: 43.82, lon: 87.62 },
  { name: '兰州', lat: 36.06, lon: 103.83 },
  { name: '呼和浩特', lat: 40.84, lon: 111.75 },
  { name: '太原', lat: 37.87, lon: 112.55 },
  { name: '合肥', lat: 31.82, lon: 117.23 },
  { name: '南昌', lat: 28.68, lon: 115.86 },
  { name: '海口', lat: 20.02, lon: 110.35 },
].map(c => ({ ...c, mx: lonToX(c.lon), my: latToY(c.lat) }));

// === 像素天气图标绘制（带动画） ===
const WEATHER_ICONS = {
  sunny: {
    label: '晴天',
    color: '#ffdd57',
    draw: (ctx, x, y, s) => {
      ctx.fillStyle = '#ffdd57';
      ctx.fillRect(x-s, y-s, s*2, s*2);
      ctx.fillStyle = '#ffaa00';
      const angle = animFrame * 0.015;
      const radius = s * 2.5;
      const rays = 8;
      for (let i = 0; i < rays; i++) {
        const a = angle + (i / rays) * Math.PI * 2;
        const rx = x + Math.round(Math.cos(a) * radius);
        const ry = y + Math.round(Math.sin(a) * radius);
        ctx.fillRect(rx - s*0.4, ry - s*0.4, s*0.8, s*0.8);
      }
    }
  },
  partly_cloudy: {
    label: '多云',
    color: '#aaccff',
    draw: (ctx, x, y, s) => {
      const cycle = (Math.sin(animFrame * 0.015) + 1) / 2;
      const sunOffset = -s * 1.5 * cycle;
      ctx.fillStyle = '#ffdd57';
      ctx.fillRect(x - s*2, y - s*2 + sunOffset, s*2, s*2);
      if (cycle > 0.3) {
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(x - s*3, y - s*1.5 + sunOffset, s*0.7, s*0.7);
        ctx.fillRect(x - s*0.5, y - s*3 + sunOffset, s*0.7, s*0.7);
      }
      ctx.fillStyle = '#ddeeff';
      ctx.fillRect(x-s, y-s, s*3, s*2);
      ctx.fillRect(x, y-s*2, s*2, s);
      ctx.fillRect(x-s*2, y, s, s);
    }
  },
  cloudy: {
    label: '阴天',
    color: '#8899aa',
    draw: (ctx, x, y, s) => {
      ctx.fillStyle = '#99aabb';
      ctx.fillRect(x-s*2, y-s, s*4, s*2);
      ctx.fillRect(x-s, y-s*2, s*3, s);
      ctx.fillStyle = '#778899';
      ctx.fillRect(x-s*2, y, s*4, s);
    }
  },
  rain: {
    label: '雨',
    color: '#4488cc',
    draw: (ctx, x, y, s) => {
      ctx.fillStyle = '#667788';
      ctx.fillRect(x-s*2, y-s*2, s*4, s*2);
      ctx.fillStyle = '#4488cc';
      const drops = [[-s*2, 0], [-s*0.5, s*0.5], [s, 0], [s*2.5, s*0.7]];
      const speed = animFrame * 0.06;
      drops.forEach(([dx, phase]) => {
        const fall = ((speed + phase * 10) % 3) * s;
        ctx.fillRect(x + dx, y + fall, s*0.7, s*1.2);
      });
    }
  },
  heavy_rain: {
    label: '大雨',
    color: '#2266aa',
    draw: (ctx, x, y, s) => {
      ctx.fillStyle = '#445566';
      ctx.fillRect(x-s*2, y-s*2, s*4, s*2);
      ctx.fillStyle = '#2266aa';
      const drops = [[-s*2, 0], [-s, 0.4], [0, 0.8], [s, 0.2], [s*2, 0.6]];
      const speed = animFrame * 0.09;
      drops.forEach(([dx, phase]) => {
        const fall = ((speed + phase * 10) % 3) * s;
        ctx.fillRect(x + dx, y + fall, s*0.6, s*1.5);
      });
    }
  },
  snow: {
    label: '雪',
    color: '#ffffff',
    draw: (ctx, x, y, s) => {
      ctx.fillStyle = '#aabbcc';
      ctx.fillRect(x-s*2, y-s*2, s*4, s*2);
      ctx.fillStyle = '#ffffff';
      const flakes = [[-s*2, 0], [-s*0.5, 0.5], [s, 0.3], [s*2, 0.7]];
      const speed = animFrame * 0.06;
      flakes.forEach(([dx, phase]) => {
        const fall = ((speed + phase * 10) % 3) * s;
        const sway = Math.sin(animFrame * 0.05 + phase * 5) * s * 0.5;
        ctx.fillRect(x + dx + sway, y + fall, s*0.7, s*0.7);
      });
    }
  },
  thunderstorm: {
    label: '雷暴',
    color: '#ffaa00',
    draw: (ctx, x, y, s) => {
      ctx.fillStyle = '#445566';
      ctx.fillRect(x-s*2, y-s*2, s*4, s*2);
      const flash = Math.floor(animFrame / 8) % 10 < 2;
      if (flash) {
        ctx.fillStyle = '#ffff88';
        ctx.fillRect(x, y-s, s, s);
        ctx.fillRect(x-s, y, s, s);
        ctx.fillRect(x, y+s, s, s);
        ctx.fillRect(x+s, y+s*2, s, s);
      } else {
        ctx.fillStyle = '#ffdd00';
        ctx.fillRect(x, y, s*0.7, s*0.7);
        ctx.fillRect(x-s*0.5, y+s, s*0.7, s*0.7);
      }
      ctx.fillStyle = '#4488cc';
      const speed = animFrame * 0.18;
      const fall1 = ((speed) % 3) * s;
      const fall2 = ((speed + 5) % 3) * s;
      ctx.fillRect(x-s*2, y + fall1, s*0.5, s);
      ctx.fillRect(x+s*2, y + fall2, s*0.5, s);
    }
  },
  fog: {
    label: '雾',
    color: '#aaaacc',
    draw: (ctx, x, y, s) => {
      const drift = Math.sin(animFrame * 0.03) * s * 0.8;
      ctx.fillStyle = '#aaaabb';
      ctx.fillRect(x-s*2 + drift, y-s, s*4, s);
      ctx.fillStyle = '#9999aa';
      ctx.fillRect(x-s*3 - drift*0.5, y+s, s*5, s);
      ctx.fillStyle = '#8888aa';
      ctx.fillRect(x-s*2 + drift*0.3, y+s*2, s*4, s);
    }
  }
};

// === WMO天气代码映射 ===
function wmoToIcon(code) {
  if (code === 0) return 'sunny';
  if (code <= 2) return 'partly_cloudy';
  if (code === 3) return 'cloudy';
  if (code >= 45 && code <= 48) return 'fog';
  if (code >= 51 && code <= 57) return 'rain';
  if (code >= 61 && code <= 63) return 'rain';
  if (code >= 65 && code <= 67) return 'heavy_rain';
  if (code >= 71 && code <= 77) return 'snow';
  if (code >= 80 && code <= 82) return 'heavy_rain';
  if (code >= 85 && code <= 86) return 'snow';
  if (code >= 95) return 'thunderstorm';
  return 'partly_cloudy';
}

function wmoToText(code) {
  const map = {
    0:'晴空万里',1:'基本晴朗',2:'局部多云',3:'阴天',
    45:'有雾',48:'雾凇',51:'细毛毛雨',53:'毛毛雨',55:'浓毛毛雨',
    56:'冻毛毛雨',57:'浓冻毛毛雨',61:'小雨',63:'中雨',65:'大雨',
    66:'冻雨',67:'大冻雨',71:'小雪',73:'中雪',75:'大雪',77:'雪粒',
    80:'阵雨',81:'中阵雨',82:'大阵雨',85:'小阵雪',86:'大阵雪',
    95:'雷暴',96:'雷暴带冰雹',99:'强雷暴冰雹'
  };
  return map[code] || '未知';
}

// === GeoJSON 加载与绘制 ===
const GEOJSON_URL = 'https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json';

let geoData = null;
let staticMapCanvas = null;

const PROVINCE_COLORS = [
  '#3a7a33', '#2d6a25', '#4a8a3a', '#357a2d', '#2a6020',
  '#5a8a50', '#3d7040', '#4d9040', '#2b5a22', '#468a3e',
  '#3c7535', '#558a48', '#2e6b28', '#4a7a42', '#366a30',
  '#3f8035', '#4b8540', '#327028', '#5a9050', '#2d6530',
  '#448038', '#3b7530', '#529045', '#367530', '#4d8542',
  '#3a7030', '#4a8538', '#2f6a28', '#5a9548', '#3e7a35',
  '#488040', '#346a2c', '#4e8a45', '#3c7832',
];

const PLATEAU_PROVINCES = ['西藏自治区', '青海省'];
const DESERT_PROVINCES = ['新疆维吾尔自治区', '内蒙古自治区', '甘肃省', '宁夏回族自治区'];

function getProvinceColor(name, index) {
  if (PLATEAU_PROVINCES.includes(name)) {
    const colors = ['#7a6a40', '#8b7748', '#6b5e38', '#7d6e42'];
    return colors[index % colors.length];
  }
  if (DESERT_PROVINCES.includes(name)) {
    const colors = ['#6a7a35', '#5a6a30', '#7a8a40', '#6b7538', '#5e6e2e'];
    return colors[index % colors.length];
  }
  return PROVINCE_COLORS[index % PROVINCE_COLORS.length];
}

async function loadGeoJSON() {
  try {
    const resp = await fetch(GEOJSON_URL);
    geoData = await resp.json();
    buildStaticMap();
    document.getElementById('loading').textContent = '加载天气数据中...';
    fetchWeather();
  } catch (e) {
    console.error('GeoJSON 加载失败:', e);
    document.getElementById('loading').textContent = '地图加载失败，请刷新';
  }
}

function drawGeoPolygon(sctx, coordinates, fill, stroke) {
  sctx.fillStyle = fill;
  sctx.strokeStyle = stroke;
  sctx.lineWidth = 1;
  sctx.beginPath();
  coordinates.forEach(ring => {
    for (let i = 0; i < ring.length; i++) {
      const x = lonToX(ring[i][0]);
      const y = latToY(ring[i][1]);
      if (i === 0) sctx.moveTo(x, y);
      else sctx.lineTo(x, y);
    }
    sctx.closePath();
  });
  sctx.fill();
  sctx.stroke();
}

function buildStaticMap() {
  staticMapCanvas = document.createElement('canvas');
  staticMapCanvas.width = CANVAS_W;
  staticMapCanvas.height = CANVAS_H;
  const sctx = staticMapCanvas.getContext('2d');

  sctx.fillStyle = '#1a3355';
  sctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const PIXEL = 8;
  for (let x = 0; x < CANVAS_W; x += PIXEL) {
    for (let y = 0; y < CANVAS_H; y += PIXEL) {
      const hash = ((x * 7919 + y * 104729) % 1000) / 1000;
      if (hash < 0.06) {
        const alpha = 0.15 + (((x * 31 + y * 97) % 100) / 100) * 0.15;
        sctx.fillStyle = `rgba(40, 70, 120, ${alpha})`;
        sctx.fillRect(x, y, PIXEL, PIXEL);
      }
    }
  }

  if (geoData && geoData.features) {
    geoData.features.forEach((feature, idx) => {
      const name = feature.properties.name || '';
      const color = getProvinceColor(name, idx);
      const geom = feature.geometry;
      if (geom.type === 'Polygon') {
        drawGeoPolygon(sctx, geom.coordinates, color, '#1a4a1a');
      } else if (geom.type === 'MultiPolygon') {
        geom.coordinates.forEach(polygon => {
          drawGeoPolygon(sctx, polygon, color, '#1a4a1a');
        });
      }
    });

    sctx.strokeStyle = '#1a4a1a';
    sctx.lineWidth = 1.5;
    geoData.features.forEach(feature => {
      const geom = feature.geometry;
      const drawBorder = (coordinates) => {
        coordinates.forEach(ring => {
          sctx.beginPath();
          for (let i = 0; i < ring.length; i++) {
            const x = lonToX(ring[i][0]);
            const y = latToY(ring[i][1]);
            if (i === 0) sctx.moveTo(x, y);
            else sctx.lineTo(x, y);
          }
          sctx.closePath();
          sctx.stroke();
        });
      };
      if (geom.type === 'Polygon') {
        drawBorder(geom.coordinates);
      } else if (geom.type === 'MultiPolygon') {
        geom.coordinates.forEach(polygon => drawBorder(polygon));
      }
    });
  }

  pixelateCanvas(sctx, 4);
}

function pixelateCanvas(ctx, pixelSize) {
  const w = CANVAS_W, h = CANVAS_H;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  
  for (let y = 0; y < h; y += pixelSize) {
    for (let x = 0; x < w; x += pixelSize) {
      const i = (y * w + x) * 4;
      const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
      for (let dy = 0; dy < pixelSize && y + dy < h; dy++) {
        for (let dx = 0; dx < pixelSize && x + dx < w; dx++) {
          const j = ((y+dy) * w + (x+dx)) * 4;
          data[j] = r; data[j+1] = g; data[j+2] = b; data[j+3] = a;
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

// === 主渲染逻辑 ===
const canvas = document.getElementById('mapCanvas');
const ctx = canvas.getContext('2d');
let weatherData = {};
let hoveredCity = null;
let selectedCity = '北京';
let animFrame = 0;
let panelIconCanvas = null;
let panelIconDraw = null;

function drawCities() {
  const pixelSize = 3;
  CITIES.forEach(city => {
    const weather = weatherData[city.name];
    const isHovered = hoveredCity === city.name;
    const isSelected = selectedCity === city.name;

    if (weather) {
      const icon = WEATHER_ICONS[weather.icon];
      if (icon) {
        const s = (isHovered || isSelected) ? pixelSize + 1 : pixelSize;

        if (isSelected) {
          const glow = Math.sin(animFrame * 0.08) * 0.4 + 0.6;
          ctx.fillStyle = `rgba(255, 221, 87, ${glow * 0.3})`;
          ctx.fillRect(city.mx - s*3, city.my - s*3, s*6, s*6);
          ctx.strokeStyle = `rgba(255, 221, 87, ${glow})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(city.mx - s*2.5, city.my - s*2.5, s*5, s*5);
        }

        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(city.mx - s*2 + 1, city.my - s*2 + 1, s*4, s*4);
        icon.draw(ctx, city.mx, city.my, s);
      }
    } else {
      const pulse = Math.sin(animFrame * 0.1) > 0;
      ctx.fillStyle = pulse ? '#ffdd57' : '#aa8833';
      ctx.fillRect(city.mx - 3, city.my - 3, 6, 6);
    }

    if (isHovered || isSelected) {
      const textWidth = city.name.length * 9 + 12;
      const labelColor = isSelected ? '#ffdd57' : '#cccccc';
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.fillRect(city.mx - textWidth/2, city.my - 24, textWidth, 14);
      ctx.strokeStyle = labelColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(city.mx - textWidth/2, city.my - 24, textWidth, 14);
      ctx.fillStyle = labelColor;
      ctx.font = '8px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.fillText(city.name, city.mx, city.my - 14);
    }

    if (isHovered && !isSelected && weather) {
      const tipX = city.mx + 18;
      const tipY = city.my - 36;
      const tipW = 130;
      const tipH = 48;

      ctx.fillStyle = 'rgba(10, 10, 30, 0.92)';
      ctx.fillRect(tipX, tipY, tipW, tipH);
      ctx.strokeStyle = '#5588aa';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tipX, tipY, tipW, tipH);

      ctx.fillStyle = '#ffdd57';
      ctx.font = '7px "Press Start 2P"';
      ctx.textAlign = 'left';
      ctx.fillText(weather.text, tipX + 6, tipY + 12);

      ctx.fillStyle = '#aaddaa';
      ctx.fillText(`${weather.temp}°C`, tipX + 6, tipY + 26);
      ctx.fillStyle = '#88aacc';
      ctx.fillText(`${weather.humidity}%湿`, tipX + 65, tipY + 26);

      ctx.fillStyle = '#cc9966';
      ctx.fillText(`${getWindDirection(weather.windDir)}${weather.windSpeed}km/h`, tipX + 6, tipY + 40);
    }

    if (isHovered && isSelected && weather) {
      const tipX = city.mx + 18;
      const tipY = city.my - 36;
      const tipW = 130;
      const tipH = 48;

      ctx.fillStyle = 'rgba(10, 10, 30, 0.92)';
      ctx.fillRect(tipX, tipY, tipW, tipH);
      ctx.strokeStyle = '#ffdd57';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tipX, tipY, tipW, tipH);

      ctx.fillStyle = '#ffdd57';
      ctx.font = '7px "Press Start 2P"';
      ctx.textAlign = 'left';
      ctx.fillText(weather.text, tipX + 6, tipY + 12);

      ctx.fillStyle = '#aaddaa';
      ctx.fillText(`${weather.temp}°C`, tipX + 6, tipY + 26);
      ctx.fillStyle = '#88aacc';
      ctx.fillText(`${weather.humidity}%湿`, tipX + 65, tipY + 26);

      ctx.fillStyle = '#cc9966';
      ctx.fillText(`${getWindDirection(weather.windDir)}${weather.windSpeed}km/h`, tipX + 6, tipY + 40);
    }
  });
}

function drawDecorations() {
  const corners = [[8,8],[CANVAS_W-18,8],[8,CANVAS_H-18],[CANVAS_W-18,CANVAS_H-18]];
  ctx.fillStyle = '#ffdd57';
  corners.forEach(([x, y]) => {
    ctx.fillRect(x, y, 4, 4);
    ctx.fillRect(x+6, y, 4, 4);
    ctx.fillRect(x, y+6, 4, 4);
  });

  const month = new Date().getMonth();
  let season, sColor;
  if (month >= 2 && month <= 4) { season = '春'; sColor = '#88dd88'; }
  else if (month >= 5 && month <= 7) { season = '夏'; sColor = '#ffaa33'; }
  else if (month >= 8 && month <= 10) { season = '秋'; sColor = '#dd8844'; }
  else { season = '冬'; sColor = '#aaddff'; }

  ctx.fillStyle = 'rgba(20,20,40,0.85)';
  ctx.fillRect(14, 14, 56, 22);
  ctx.strokeStyle = sColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 56, 22);
  ctx.fillStyle = sColor;
  ctx.font = '10px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText(season, 42, 30);
}

function render() {
  if (!staticMapCanvas) {
    ctx.fillStyle = '#1a3355';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  } else {
    ctx.drawImage(staticMapCanvas, 0, 0);
  }
  drawCities();
  drawDecorations();
  if (panelIconCanvas && panelIconDraw) {
    const pctx = panelIconCanvas.getContext('2d');
    pctx.fillStyle = '#0d0d1a';
    pctx.fillRect(0, 0, 40, 40);
    panelIconDraw(pctx, 20, 20, 4);
  }
  animFrame++;
  requestAnimationFrame(render);
}

// === 天气数据获取 ===
async function fetchWeather() {
  const batchSize = 10;
  for (let i = 0; i < CITIES.length; i += batchSize) {
    const batch = CITIES.slice(i, i + batchSize);
    const promises = batch.map(city => {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,precipitation,cloud_cover,uv_index&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum&timezone=Asia/Shanghai&forecast_days=1`;
      return fetch(url)
        .then(r => r.json())
        .then(data => {
          if (data.current) {
            weatherData[city.name] = {
              temp: data.current.temperature_2m,
              humidity: data.current.relative_humidity_2m,
              feelsLike: data.current.apparent_temperature,
              weatherCode: data.current.weather_code,
              windSpeed: data.current.wind_speed_10m,
              windDir: data.current.wind_direction_10m,
              pressure: data.current.surface_pressure,
              precipitation: data.current.precipitation,
              cloudCover: data.current.cloud_cover,
              uvIndex: data.current.uv_index,
              icon: wmoToIcon(data.current.weather_code),
              text: wmoToText(data.current.weather_code),
              tempMax: data.daily?.temperature_2m_max?.[0],
              tempMin: data.daily?.temperature_2m_min?.[0],
              sunrise: data.daily?.sunrise?.[0],
              sunset: data.daily?.sunset?.[0],
              uvMax: data.daily?.uv_index_max?.[0],
              precipSum: data.daily?.precipitation_sum?.[0],
            };
          }
        })
        .catch(err => console.warn(`获取 ${city.name} 天气失败:`, err));
    });
    await Promise.all(promises);
  }
  document.getElementById('loading').style.display = 'none';
  updateTimeDisplay();
  const defaultCity = CITIES.find(c => c.name === selectedCity);
  if (defaultCity) showCityInfo(defaultCity);
}

// === 交互 ===
function getCityAtPosition(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;
  for (const city of CITIES) {
    if (Math.abs(mx - city.mx) < 15 && Math.abs(my - city.my) < 15) {
      return city;
    }
  }
  return null;
}

canvas.addEventListener('mousemove', (e) => {
  const found = getCityAtPosition(e);
  if (found) {
    hoveredCity = found.name;
    canvas.style.cursor = 'pointer';
  } else {
    hoveredCity = null;
    canvas.style.cursor = 'default';
  }
});

canvas.addEventListener('click', (e) => {
  const found = getCityAtPosition(e);
  if (found) {
    selectedCity = found.name;
    showCityInfo(found);
  }
});

function showCityInfo(city) {
  const weather = weatherData[city.name];
  const nameEl = document.getElementById('cityName');
  const summaryEl = document.getElementById('weatherSummary');
  const detailGrid = document.getElementById('detailGrid');
  const suggestions = document.getElementById('suggestions');
  const iconDisplay = document.getElementById('cityIconDisplay');

  if (weather) {
    const iconInfo = WEATHER_ICONS[weather.icon];
    nameEl.textContent = `${city.name} - ${weather.text}`;
    nameEl.style.color = iconInfo ? iconInfo.color : '#ffdd57';
    summaryEl.textContent = `${weather.temp}°C | 体感 ${weather.feelsLike}°C | ${getWindDirection(weather.windDir)} ${weather.windSpeed}km/h`;

    iconDisplay.innerHTML = '';
    const bigIcon = document.createElement('canvas');
    bigIcon.width = 40; bigIcon.height = 40;
    iconDisplay.appendChild(bigIcon);
    panelIconCanvas = bigIcon;
    panelIconDraw = iconInfo ? iconInfo.draw : null;

    const sunrise = weather.sunrise ? weather.sunrise.split('T')[1] : '--';
    const sunset = weather.sunset ? weather.sunset.split('T')[1] : '--';
    detailGrid.innerHTML = [
      { label: '最高/最低', value: `${weather.tempMax ?? '--'}°C / ${weather.tempMin ?? '--'}°C` },
      { label: '湿度', value: `${weather.humidity}%` },
      { label: '气压', value: `${Math.round(weather.pressure ?? 0)} hPa` },
      { label: '云量', value: `${weather.cloudCover ?? 0}%` },
      { label: '紫外线指数', value: `${weather.uvIndex ?? 0} (峰值 ${weather.uvMax ?? 0})` },
      { label: '降水量', value: `${weather.precipSum ?? 0} mm` },
      { label: '日出/日落', value: `${sunrise} / ${sunset}` },
      { label: '风力', value: `${getWindDirection(weather.windDir)} ${weather.windSpeed} km/h` },
    ].map(d => `<div class="detail-item"><div class="label">${d.label}</div><div class="value">${d.value}</div></div>`).join('');

    const clothing = getClothingSuggestion(weather);
    const travel = getTravelSuggestion(weather);
    suggestions.innerHTML = `
      <div class="suggestion-box">
        <div class="sug-title">👕 穿衣建议</div>
        <div class="sug-content">${clothing}</div>
      </div>
      <div class="suggestion-box">
        <div class="sug-title">🚶 出行建议</div>
        <div class="sug-content">${travel}</div>
      </div>
    `;
  } else {
    nameEl.textContent = `${city.name} - 数据加载中...`;
    summaryEl.textContent = '';
    detailGrid.innerHTML = '';
    suggestions.innerHTML = '';
    iconDisplay.innerHTML = '';
    panelIconCanvas = null;
    panelIconDraw = null;
  }
}

function getClothingSuggestion(w) {
  const temp = w.feelsLike ?? w.temp;
  let base = '';
  if (temp >= 35) base = '酷热！短袖短裤，注意防晒，建议携带遮阳帽和冰袖';
  else if (temp >= 30) base = '炎热，轻薄透气短袖，浅色衣物为佳';
  else if (temp >= 25) base = '温暖舒适，短袖T恤或薄衬衫即可';
  else if (temp >= 20) base = '微凉，可穿长袖衬衫或薄外套';
  else if (temp >= 15) base = '偏凉，建议穿卫衣或轻薄夹克';
  else if (temp >= 10) base = '较冷，需要穿厚外套或风衣';
  else if (temp >= 5) base = '寒冷，建议羽绒服或厚大衣，注意保暖';
  else if (temp >= 0) base = '严寒，厚羽绒服+围巾手套帽子，做好全身保暖';
  else base = '极寒！最厚的羽绒服、保暖内衣全套，减少外出';

  if (w.uvIndex >= 6) base += '。UV强烈，涂抹防晒霜';
  if (w.windSpeed >= 30) base += '。大风天气，穿防风外套';
  if (['rain', 'heavy_rain'].includes(w.icon)) base += '。携带雨具';
  return base;
}

function getTravelSuggestion(w) {
  const code = w.weatherCode;
  const temp = w.feelsLike ?? w.temp;
  let tips = [];

  if (code === 0 || code === 1) {
    tips.push('天气晴好，非常适合户外活动');
  } else if (code === 2) {
    tips.push('多云天气，适合出行');
  } else if (code === 3) {
    tips.push('阴天，适合室内活动或短途出行');
  } else if (code >= 45 && code <= 48) {
    tips.push('有雾，能见度低，驾车需开雾灯慢行');
  } else if (code >= 51 && code <= 57) {
    tips.push('毛毛雨，路面湿滑，出行注意防滑');
  } else if (code >= 61 && code <= 67) {
    tips.push('降雨天气，建议携带雨具，减少户外停留');
  } else if (code >= 71 && code <= 77) {
    tips.push('降雪天气，路面可能结冰，出行需格外小心');
  } else if (code >= 80 && code <= 82) {
    tips.push('阵雨天气，随时可能降雨，务必带伞');
  } else if (code >= 95) {
    tips.push('雷暴天气！建议留在室内，避免户外活动');
  }

  if (w.uvMax >= 8) tips.push('紫外线极强，避免正午暴晒');
  else if (w.uvMax >= 6) tips.push('紫外线较强，注意防晒');

  if (w.windSpeed >= 40) tips.push('强风预警，避免高处和空旷地带');
  else if (w.windSpeed >= 25) tips.push('风力较大，注意防风');

  if (temp >= 37) tips.push('高温预警，避免长时间户外，多补水');
  else if (temp <= -10) tips.push('极端低温，非必要不出门');

  if (w.precipSum > 20) tips.push('降水量大，注意低洼路段积水');

  return tips.join('。') || '适合正常出行';
}

function getWindDirection(deg) {
  const dirs = ['北','东北','东','东南','南','西南','西','西北'];
  return dirs[Math.round(deg / 45) % 8] + '风';
}

function updateTimeDisplay() {
  const now = new Date();
  document.getElementById('timeDisplay').textContent = 
    `数据更新: ${now.toLocaleString('zh-CN')} | 数据源: Open-Meteo + DataV GeoJSON`;
}

// === 图例 ===
function buildLegend() {
  const legend = document.getElementById('legend');
  Object.entries(WEATHER_ICONS).forEach(([key, icon]) => {
    const item = document.createElement('div');
    item.className = 'legend-item';
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 20;
    iconCanvas.height = 20;
    iconCanvas.className = 'legend-icon';
    const ictx = iconCanvas.getContext('2d');
    ictx.fillStyle = '#1a3a1a';
    ictx.fillRect(0, 0, 20, 20);
    icon.draw(ictx, 10, 10, 2);
    const label = document.createElement('span');
    label.textContent = icon.label;
    item.appendChild(iconCanvas);
    item.appendChild(label);
    legend.appendChild(item);
  });
}

// === 启动 ===
buildLegend();
render();
loadGeoJSON();
setInterval(fetchWeather, 600000);
