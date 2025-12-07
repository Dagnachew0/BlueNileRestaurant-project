// Simple frontend script that talks to /api endpoints to demonstrate a full-stack flow

async function findNearby(lat, lng, radius) {
  const url = new URL('/api/restaurants/nearby', window.location.origin);
  url.searchParams.set('lat', lat);
  url.searchParams.set('lng', lng);
  url.searchParams.set('radiusMiles', radius);
  const res = await fetch(url);
  return res.json();
}

function renderRestaurants(list) {
  const results = document.getElementById('results');
  results.innerHTML = '';
  if (!list || list.length === 0) {
    results.innerHTML = '<p>No restaurants found within the chosen radius.</p>';
    return;
  }
  list.forEach(r => {
    const div = document.createElement('div');
    div.className = 'restaurant';
    div.innerHTML = `<h3>${r.name}</h3>
      <p>Location: ${r.latitude.toFixed(4)}, ${r.longitude.toFixed(4)}</p>
      <p>Menu preview: ${r.menuItems.slice(0,4).join(', ')}${r.menuItems.length>4? '...':''}</p>
      <button onclick="showReservationForm('${escapeHtml(r.name)}')">Make Reservation</button>`;
    results.appendChild(div);
  });
}

function escapeHtml(s) { return s.replace(/'/g, "&#39;").replace(/"/g, '&quot;'); }

window.showReservationForm = function(restaurantName) {
  const section = document.getElementById('reservationResult');
  section.innerHTML = `
    <h2>Reserve at ${restaurantName}</h2>
    <form id="resForm">
      <label>Your Name: <input name="name" required></label>
      <label>Contact: <input name="contact"></label>
      <label>Date: <input name="date" type="date" required></label>
      <label>Time: <input name="time" type="time" required></label>
      <label>Party: <input name="party" type="number" min="1" value="2"></label>
      <button type="submit">Reserve</button>
    </form>
    <div id="resStatus"></div>
  `;
  document.getElementById('resForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      name: fd.get('name'),
      contact: fd.get('contact'),
      date: fd.get('date'),
      time: fd.get('time'),
      party: parseInt(fd.get('party') || '1', 10)
    };
    const resp = await fetch('/api/reservations', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
    const json = await resp.json();
    document.getElementById('resStatus').textContent = json.message || JSON.stringify(json);
  });
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('findBtn').addEventListener('click', async () => {
    const radius = parseFloat(document.getElementById('radius').value) || 20;
    // Try to get geolocation; fallback to downtown Columbus
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async pos => {
        const list = await findNearby(pos.coords.latitude, pos.coords.longitude, radius);
        renderRestaurants(list);
      }, async () => {
        const list = await findNearby(39.9612, -82.9988, radius);
        renderRestaurants(list);
      });
    } else {
      const list = await findNearby(39.9612, -82.9988, radius);
      renderRestaurants(list);
    }
  });

  // Contact form
  document.getElementById('contactForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = { name: fd.get('name'), email: fd.get('email'), message: fd.get('message') };
    const resp = await fetch('/api/contact', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
    const j = await resp.json();
    document.getElementById('contactStatus').textContent = j.status || 'sent';
  });

  // If the page is Menu.html, populate the menu list from the in-memory service by querying nearby with radius=100
  if (window.location.pathname.endsWith('/Menu.html')) {
    (async () => {
      const list = await findNearby(39.9612, -82.9988, 100);
      const menuSet = new Set();
      list.forEach(r => r.menuItems.forEach(m => menuSet.add(m)));
      const ul = document.getElementById('menuList');
      menuSet.forEach(item => { const li = document.createElement('li'); li.textContent = item; ul.appendChild(li); });
    })();
  }
});