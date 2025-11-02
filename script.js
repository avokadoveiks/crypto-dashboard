const COINS = ['bitcoin','ethereum','solana'];
const API = 'https://api.coingecko.com/api/v3/coins/markets';
const REFRESH_INTERVAL = 60_000; // 60 seconds

const coinsContainer = document.getElementById('coins');
const statusEl = document.getElementById('status');
const lastUpdatedEl = document.getElementById('lastUpdated');
const refreshBtn = document.getElementById('refreshBtn');

function fmtPrice(n){
  return n >= 1 ? n.toLocaleString('en-US', {style:'currency', currency:'USD', maximumFractionDigits:2}) : n.toLocaleString('en-US', {style:'currency', currency:'USD', maximumFractionDigits:6});
}
function fmtNumber(n){
  return n.toLocaleString('en-US');
}

function createCard(id){
  const el = document.createElement('article');
  el.className = 'card';
  el.id = `coin-${id}`;
  el.innerHTML = `
    <div>
      <div class="coin-name"><div class="coin-title"><strong class="name">${id}</strong><div class="coin-symbol">${id.toUpperCase()}</div></div></div>
      <div class="price" aria-live="polite">—</div>
    </div>
    <div class="meta">
      <div class="change">—</div>
      <div class="marketcap">—</div>
    </div>
  `;
  return el;
}

function renderSkeleton(){
  coinsContainer.innerHTML = '';
  COINS.forEach(c => coinsContainer.appendChild(createCard(c)));
}

async function fetchPrices(){
  try{
    statusEl.textContent = 'Fetching latest prices…';
    const url = `${API}?vs_currency=usd&ids=${COINS.join(',')}&order=market_cap_desc&per_page=100&page=1&sparkline=false`;
    const res = await fetch(url, {cache:'no-store'});
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    updateUI(data);
    const now = new Date();
    lastUpdatedEl.textContent = now.toLocaleTimeString();
    statusEl.textContent = 'Last fetched: ' + now.toLocaleString();
  }catch(err){
    console.error('Fetch error', err);
    statusEl.textContent = 'Error fetching prices — retrying in 60s';
  }
}

function updateUI(data){
  // data is array of coin objects
  data.forEach(coin => {
    const el = document.getElementById(`coin-${coin.id}`);
    if(!el) return;
    const priceEl = el.querySelector('.price');
    const changeEl = el.querySelector('.change');
    const capEl = el.querySelector('.marketcap');

    priceEl.textContent = fmtPrice(coin.current_price);
    const change = coin.price_change_percentage_24h;
    changeEl.textContent = `${change ? change.toFixed(2) : '0.00'}%`;
    changeEl.classList.remove('positive','negative');
    if(change >= 0) changeEl.classList.add('positive'); else changeEl.classList.add('negative');

    capEl.textContent = `MCap: $${fmtNumber(Math.round(coin.market_cap))}`;

    // also update the name nicely
    const nameEl = el.querySelector('.name');
    const symbolEl = el.querySelector('.coin-symbol');
    nameEl.textContent = coin.name;
    symbolEl.textContent = coin.symbol.toUpperCase();
  });
}

let intervalId = null;

function startAutoRefresh(){
  if(intervalId) clearInterval(intervalId);
  intervalId = setInterval(fetchPrices, REFRESH_INTERVAL);
}

refreshBtn.addEventListener('click', () => {
  fetchPrices();
});

// Init
renderSkeleton();
fetchPrices();
startAutoRefresh();
