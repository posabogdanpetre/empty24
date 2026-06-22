const SAMPLE_DATA = [
  {
    name: "Transferul e în pericol! Gigi Becali a aflat pretențiile fotbalistului dorit la FCSB",
    description: "FCSB transfer saga as Gigi Becali discovers the demands of his target player.",
    image_url: "https://www.sport.ro/img/2026/06/14/201318/becali-9.png?fm=jpg&q=80&fit=crop&crop=1920%2C1080%2C0%2C0&w=1280",
    category: "Liga 1"
  },
  {
    name: "Egipt, cu Mohamed Salah în formă, a reușit prima sa victorie la Campionatul Mondial",
    description: "Egypt achieves its first-ever World Cup victory with Mohamed Salah in top form against New Zealand.",
    image_url: "https://www.sport.ro/img/2026/06/10/063241/cm-2026.jpg?fm=jpg&q=80&fit=crop&crop=456%2C456%2C114%2C0&w=200",
    category: "CM 2026"
  }
];

const PALETTE = ['#109e49'];
const CARD_COLORS = ['#378ef0','#9256d9','#0fb5ae','#e68619','#d83790','#2dca72','#4046ca','#72b340'];

function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0,2),16), parseInt(hex.slice(2,4),16), parseInt(hex.slice(4,6),16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s=c/255; return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4); };
  const relLum = (r,g,b) => 0.2126*lum(r)+0.7152*lum(g)+0.0722*lum(b);
  if (relLum(r,g,b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo=0, hi=1;
  for (let i=0; i<20; i++) {
    const m=(lo+hi)/2;
    if (relLum(Math.round(r*m),Math.round(g*m),Math.round(b*m)) > 0.12) hi=m; else lo=m;
  }
  const dr=Math.round(r*lo), dg=Math.round(g*lo), db=Math.round(b*lo);
  return { bg:`#${dr.toString(16).padStart(2,'0')}${dg.toString(16).padStart(2,'0')}${db.toString(16).padStart(2,'0')}`, fg:'#ffffff' };
}

export default async function decorate(block, bridge) {
  let item;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      item = SAMPLE_DATA[0];
    } else {
      const _result = await bridge.toolResult;
      item = (_result?.structuredContent || _result) || {};
    }
  } else {
    item = SAMPLE_DATA[0];
  }

  block.textContent = '';
  renderArticle(block, item, bridge);

  if (bridge) {
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  }
}

function renderArticle(block, item, bridge) {
  const card = document.createElement('div');
  card.className = 'article-card';

  const imageContainer = document.createElement('div');
  imageContainer.className = 'article-image-container';

  const fallbackColor = CARD_COLORS[0];
  const createColorDiv = () => {
    const d = document.createElement('div');
    d.className = 'image-fallback';
    d.style.cssText = `background-color:${fallbackColor};`;
    return d;
  };

  if (item.image_url) {
    const img = document.createElement('img');
    img.src = item.image_url;
    img.alt = item.name || 'Article image';
    img.onerror = () => {
      if (img.parentNode) {
        img.parentNode.replaceChild(createColorDiv(), img);
      }
    };
    imageContainer.appendChild(img);
  } else {
    imageContainer.appendChild(createColorDiv());
  }

  const cta = document.createElement('button');
  cta.className = 'article-cta';
  cta.textContent = 'More Details';
  if (bridge && item.url) {
    cta.addEventListener('click', () => {
      bridge.openLink(item.url);
    });
  } else if (bridge) {
    cta.addEventListener('click', () => {
      bridge.sendMessage(`Tell me more about ${item.name || 'this article'}`);
    });
  }
  imageContainer.appendChild(cta);

  const content = document.createElement('div');
  content.className = 'article-content';

  if (item.category) {
    const category = document.createElement('span');
    category.className = 'article-category';
    category.textContent = item.category;
    content.appendChild(category);
  }

  const title = document.createElement('h3');
  title.className = 'article-title';
  title.textContent = item.name || 'Untitled';
  content.appendChild(title);

  if (item.description) {
    const desc = document.createElement('p');
    desc.className = 'article-description';
    desc.textContent = item.description;
    content.appendChild(desc);
  }

  card.appendChild(imageContainer);
  card.appendChild(content);
  block.appendChild(card);
}