const COINS = ['bitcoin','ethereum','solana'];
const API = 'https://api.coingecko.com/api/v3/coins/markets';
const REFRESH_INTERVAL = 60_000; // 60 seconds

const coinsContainer = document.getElementById('coins');
const statusEl = document.getElementById('status');
const lastUpdatedEl = document.getElementById('lastUpdated');
const refreshBtn = document.getElementById('refreshBtn');
const tableContainer = document.getElementById('tableContainer');
let pulseTimeout = null;

function fmtPrice(n){
  return n >= 1 ? n.toLocaleString('en-US', {style:'currency', currency:'USD', maximumFractionDigits:2}) : n.toLocaleString('en-US', {style:'currency', currency:'USD', maximumFractionDigits:6});
}
function fmtNumber(n){
  return n.toLocaleString('en-US');
}

function createRow(id){
  const tr = document.createElement('tr');
  tr.id = `coin-${id}`;
  tr.innerHTML = `
    <td class="coin-cell">
      <div class="coin-name">${id}</div>
      <div class="coin-symbol">${id.toUpperCase()}</div>
    </td>
    <td class="price">—</td>
    <td class="change">—</td>
    <td class="marketcap">—</td>
  `;
  return tr;
}

function renderSkeleton(){
  const tbody = document.querySelector('#coinsTable tbody');
  tbody.innerHTML = '';
  COINS.forEach(c => tbody.appendChild(createRow(c)));
}

async function fetchPrices(){
  try{
    statusEl.textContent = 'Fetching latest prices…';
    if (tableContainer) {
      tableContainer.classList.add('updating');
      tableContainer.classList.add('pulse');
      if (pulseTimeout) clearTimeout(pulseTimeout);
      pulseTimeout = setTimeout(() => tableContainer.classList.remove('pulse'), 1000);
    }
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
  } finally {
    tableContainer && tableContainer.classList.remove('updating');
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
    const nameCell = el.querySelector('.coin-name');
    const symCell = el.querySelector('.coin-symbol');

    priceEl.textContent = fmtPrice(coin.current_price);
    const change = coin.price_change_percentage_24h || 0;
    changeEl.textContent = `${change.toFixed(2)}%`;
    changeEl.classList.remove('positive','negative');
    if(change >= 0) changeEl.classList.add('positive'); else changeEl.classList.add('negative');

    capEl.textContent = `$${fmtNumber(Math.round(coin.market_cap))}`;
    nameCell.textContent = coin.name;
    symCell.textContent = coin.symbol.toUpperCase();

    // trigger fade-in on refresh
    el.classList.remove('refreshed');
    // force reflow to restart animation
    void el.offsetWidth;
    el.classList.add('refreshed');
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
