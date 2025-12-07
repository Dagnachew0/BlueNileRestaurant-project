// script.js — Blue Nile Restaurant
// Purpose: Controls client-side interactivity for the menu and site-wide dialogs (tabs, item details, cart/checkout, reservation, contact, placing options)
// Important: This is a demo front-end. Do NOT collect or store real payment card data in production; integrate a PCI-compliant payment provider.


// ------------------------------
// Bootstrap detector (IIFE)
// Runs immediately to confirm the script executed and capture global JS errors/rejections.
// Writes simple messages to the #map-debug panel and console for quick troubleshooting.
// ------------------------------
(function() {
  function write(msg) {
    try {
      const el = document.getElementById('map-debug');
      const time = new Date().toLocaleTimeString();
      if (el) el.textContent = time + ' - ' + msg + '\n' + el.textContent;
    } catch (e) {
      // ignore
    }
    try { console.log(msg); } catch (e) {}
  }

  write('script.js loaded (bootstrap)');

  // Global error handler: surface errors to debug panel and console
  window.addEventListener('error', function (e) {
    try {
      write('Window error: ' + (e && e.message ? e.message : String(e)));
      console.error(e.error || e.message || e);
    } catch (ex) {
      console.error('Error writing window error to debug panel', ex);
    }
  });

  // Global promise rejection handler: surface unhandled rejections
  window.addEventListener('unhandledrejection', function (ev) {
    try {
      write('Unhandled promise rejection: ' + (ev.reason && ev.reason.message ? ev.reason.message : String(ev.reason)));
      console.error('Unhandled rejection', ev.reason);
    } catch (ex) {
      console.error('Error writing rejection to debug panel', ex);
    }
  });
})();

// ------------------------------
// Simple debug logger for the map panel
// A small helper to write timestamped lines to #map-debug and console.
// ------------------------------
function logDebug(msg, extra) {
  try {
    const el = document.getElementById('map-debug');
    const time = new Date().toLocaleTimeString();

    let line = time + ' - ' + msg;
    if (typeof extra !== 'undefined') {
      try {
        line += ' ' + JSON.stringify(extra);
      } catch (e) {
        line += ' ' + String(extra);
      }
    }

    if (el) {
      el.textContent = line + '\n' + el.textContent;
    }
  } catch (e) {
    // ignore debug UI errors
  }

  try {
    console.log(msg, extra || '');
  } catch (e) {
    // ignore
  }
}

// === TAB LOGIC (Cuisine switching) ===
// Accessible tabs pattern: keyboard navigation, aria state and showing/hiding panels.
// Activates first tab by default on DOMContentLoaded.
document.addEventListener("DOMContentLoaded", () => {
  console.log("JS loaded, initializing tabs...");

  // tabs: a simple accessible tabs pattern. Each .tab has data-tab matching a section id: panel-{data-tab}
  const tabs = document.querySelectorAll(".tabs .tab");
  const panels = document.querySelectorAll('section[role="tabpanel"]');

  // activateTab: set aria-selected, tabindex and toggle visibility for panels
  function activateTab(tab) {
    const target = tab.dataset.tab; // e.g. "ethiopian"
    const panelId = `panel-${target}`;
    const panel = document.getElementById(panelId);

    // 1. Reset all tabs
    tabs.forEach(t => {
      t.setAttribute("aria-selected", "false");
      t.classList.remove("tab--active");
      t.setAttribute("tabindex", "-1");
    });

    // 2. Hide all panels
    panels.forEach(p => {
      p.hidden = true;
    });

    // 3. Activate clicked tab
    tab.setAttribute("aria-selected", "true");
    tab.classList.add("tab--active");
    tab.setAttribute("tabindex", "0");

    // 4. Show matching panel
    if (panel) {
      panel.hidden = false;
    }
  }

  // keyboard + click handling for tabs (ArrowLeft/Right/Home/End/Enter)
  if (tabs.length > 0) {
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        activateTab(tab);
      });

      tab.addEventListener("keydown", (e) => {
        const currentIndex = Array.from(tabs).indexOf(tab);
        let newIndex = currentIndex;

        switch (e.key) {
          case "ArrowRight":
          case "Right":
            newIndex = (currentIndex + 1) % tabs.length;
            e.preventDefault();
            break;

          case "ArrowLeft":
          case "Left":
            newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
            e.preventDefault();
            break;

          case "Home":
            newIndex = 0;
            e.preventDefault();
            break;

          case "End":
            newIndex = tabs.length - 1;
            e.preventDefault();
            break;

          case "Enter":
          case " ":
          case "Spacebar":
            activateTab(tab);
            e.preventDefault();
            return;

          default:
            return;
        }

        const newTab = tabs[newIndex];
        if (newTab) {
          newTab.focus();
          activateTab(newTab);
        }
      });
    });

    // Default: activate the first tab on load
    activateTab(tabs[0]);
  }

  // === Simple cart + checkout logic (demo only) ===
  // In-memory cart used only for demo: no persistence, no server calls.
  // cartItems: array of { name: string, price: number }
  let cartItems = [];
  window.cartItems = cartItems; // expose for debugging if needed

  // Adds an item to the in-memory cart and updates the simple cart display (#cart)
  // Demo: shows an alert to confirm the action.
  window.addToCart = function (name, price) {
    cartItems.push({ name, price });
    console.log("Cart:", cartItems);
    const cartDiv = document.getElementById("cart");
    if (cartDiv) {
      const total = cartItems.reduce((sum, item) => sum + item.price, 0);
      cartDiv.textContent =
        "Items: " +
        cartItems.map(i => i.name).join(", ") +
        " | Total: $" +
        total.toFixed(2);
    }
    // Demo feedback — in a real storefront you might open checkout or update a cart panel
    alert(name + " added to cart (demo).");
  };

  // === Item details dialog ===
  // viewDetails(name): finds the .menu-card by (flexible) name match and fills the #details dialog
  window.viewDetails = function (name) {
    // Normalize helper: remove parenthetical notes, punctuation, and collapse spaces to make matching robust
    function normalize(s) {
      if (!s) return '';
      return s
        .toString()
        .toLowerCase()
        .replace(/\(.*?\)/g, '') // remove parenthetical
        .replace(/[’'`‘“”".,]/g, '') // remove common punctuation
        .replace(/[^a-z0-9\s-]/g, '') // remove any remaining non-alphanumeric
        .replace(/\s+/g, ' ') // collapse spaces
        .trim();
    }

    const normName = normalize(name);

    // Find the article with matching h3 text (flexible matching)
    const articles = document.querySelectorAll('.menu-card');
    let found = null;

    for (const a of articles) {
      const h3 = a.querySelector('h3');
      if (!h3) continue;
      const normH3 = normalize(h3.textContent);

      // Match if either string includes the other
      if (normH3 === normName || normH3.includes(normName) || normName.includes(normH3)) {
        found = a;
        break;
      }
    }

    if (!found) {
      // fallback: show a simple alert if we couldn't find the element
      alert('Details for ' + name + ' (demo).');
      return;
    }

    // Extract description from data-description on the article or fallback to .notice inside the card
    let descHtml = '';
    if (found.dataset && found.dataset.description) {
      descHtml = found.dataset.description;
    } else {
      const descEl = found.querySelector('.notice');
      descHtml = descEl ? descEl.innerHTML.trim() : 'No description available.';
    }

    // Extract image
    const img = found.querySelector('img.menu-thumb');
    let imgSrc = img ? img.getAttribute('src') : '';
    const imgAlt = img ? img.getAttribute('alt') : name;

    // Normalize Windows backslashes in the src before setting it
    if (imgSrc) imgSrc = imgSrc.replace(/\\/g, '/');

    // Populate dialog
    const dialog = document.getElementById('details');
    const title = document.getElementById('details-title');
    const detailsDesc = document.getElementById('details-desc');
    const detailsThumb = document.getElementById('details-thumb');

    if (title) title.textContent = name;
    if (detailsDesc) detailsDesc.innerHTML = descHtml;
    if (detailsThumb) {
      detailsThumb.src = imgSrc;
      detailsThumb.alt = imgAlt;
    }

    if (dialog) {
      dialog.style.display = 'flex';
    }
  };

  // Close details dialog
  window.closeDetails = function () {
    const dialog = document.getElementById('details');
    if (dialog) dialog.style.display = 'none';
  };

  // === Checkout modal show/hide ===
  // Simple show/hide helpers for the checkout dialog element.
  window.openCheckout = function () {
    const dialog = document.getElementById("checkout");
    if (dialog) {
      dialog.style.display = "flex";
    }
  };

  window.closeCheckout = function () {
    const dialog = document.getElementById("checkout");
    if (dialog) {
      dialog.style.display = "none";
    }
  };

  // Demo payment handler: accepts optional last4 digits for friendly confirmation.
  // IMPORTANT: demo only — do not accept/store real card data in production.
  window.fakePay = function (last4) {
    // INFORMATIVE: This is a demo. Do NOT collect or store real card data here in production.
    const masked = last4 ? '**** **** **** ' + last4 : '';
    alert('Payment successful (demo only). ' + (masked ? ('Charged card ' + masked) : ''));

    // Clear cart client-side state only (demo)
    cartItems = [];
    const cartDiv = document.getElementById('cart');
    if (cartDiv) cartDiv.textContent = 'Cart is empty.';

    // Close checkout modal
    window.closeCheckout();
  };

  // ------------------------------
  // Basic card utilities for client-side validation (demo-only)
  // - luhnCheck: validates card numbers with the Luhn algorithm
  // - parseExpiry: accepts MM/YY or MM/YYYY and checks expiry is in the future
  // - validateCVV: checks 3-4 digit CVV
  // NOTE: Client-side validation is for UX only — use server-side checks and a PCI provider in production.
  // ------------------------------
  function luhnCheck(num) {
    // num should be digits only
    let sum = 0;
    let alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let n = parseInt(num.charAt(i), 10);
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alt = !alt;
    }
    return sum % 10 === 0;
  }

  function parseExpiry(str) {
    // Accept MM/YY or MM/YYYY
    const m = str.trim().match(/^(\d{1,2})\s*\/\s*(\d{2,4})$/);
    if (!m) return null;
    let month = parseInt(m[1], 10);
    let year = parseInt(m[2], 10);
    if (month < 1 || month > 12) return null;
    if (m[2].length === 2) {
      // convert 2-digit year to 20xx (reasonable assumption for demo)
      const full = 2000 + year;
      year = full;
    }
    // Check not expired (end of month allowed)
    const now = new Date();
    const exp = new Date(year, month); // first day of following month
    if (exp <= now) return null;
    return { month, year };
  }

  function validateCVV(cvv) {
    return /^\d{3,4}$/.test(cvv);
  }

  // Checkout form handling: validate cardholder name, card number (Luhn), expiry, CVV
  // On success uses window.fakePay to simulate a payment and resets the form.
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = (document.getElementById('card-name') || {}).value || '';
      let number = (document.getElementById('card-number') || {}).value || '';
      const expiry = (document.getElementById('card-expiry') || {}).value || '';
      const cvv = (document.getElementById('card-cvv') || {}).value || '';

      // Basic checks
      if (!name.trim()) { alert('Please enter the cardholder name.'); return; }

      // Remove spaces/dashes from number
      number = number.replace(/[^0-9]/g, '');
      if (!/^\d{13,19}$/.test(number)) { alert('Please enter a valid card number (13-19 digits).'); return; }
      if (!luhnCheck(number)) { alert('Invalid card number (failed Luhn check).'); return; }

      if (!parseExpiry(expiry)) { alert('Please enter a valid expiry date in MM/YY or MM/YYYY and ensure it is in the future.'); return; }

      if (!validateCVV(cvv)) { alert('Please enter a valid 3 or 4 digit CVV.'); return; }

      // For demo: do not store card details. Only provide masked feedback.
      const last4 = number.slice(-4);
      // proceed with demo payment
      window.fakePay(last4);
      // Reset form fields client-side
      checkoutForm.reset();
    });
  }

  // ------------------------------
  // Reservation & Contact modal controls + form handlers
  // Simple show/hide helpers and client-side validation for demo confirmations.
  // ------------------------------
  window.openReservation = function () {
    const dialog = document.getElementById('reservation');
    if (dialog) dialog.style.display = 'flex';
  };

  window.closeReservation = function () {
    const dialog = document.getElementById('reservation');
    if (dialog) dialog.style.display = 'none';
  };

  window.openContact = function () {
    const dialog = document.getElementById('contact');
    if (dialog) dialog.style.display = 'flex';
  };

  window.closeContact = function () {
    const dialog = document.getElementById('contact');
    if (dialog) dialog.style.display = 'none';
  };

  // --- Reservation form: now sends data to backend /api/reservations ---
  const resForm = document.getElementById('reservation-form');
  if (resForm) {
    resForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = (document.getElementById('res-name') || {}).value || '';
      const contact = (document.getElementById('res-contact') || {}).value || '';
      const date = (document.getElementById('res-date') || {}).value || '';
      const time = (document.getElementById('res-time') || {}).value || '';
      const party = (document.getElementById('res-party') || {}).value || '';

      // Basic client-side validation
      if (!name || !contact || !date || !time || !party) {
        alert('Please complete all reservation fields.');
        return;
      }

      const payload = {
        name: name,
        contact: contact,
        date: date,
        time: time,
        partySize: Number(party)
      };

      fetch('http://localhost:8080/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(r => r.json())
        .then(data => {
          alert(data.message || 'Reservation submitted!');
          resForm.reset();
          window.closeReservation();
        })
        .catch(err => {
          console.error(err);
          alert('Could not send reservation. Please try again later.');
        });
    });
  }

  // --- Contact form: now sends data to backend /api/contact ---
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = (document.getElementById('contact-name') || {}).value || '';
      const email = (document.getElementById('contact-email') || {}).value || '';
      const message = (document.getElementById('contact-message') || {}).value || '';

      if (!name || !email || !message) {
        alert('Please complete all contact fields.');
        return;
      }

      const payload = { name, email, message };

      fetch('http://localhost:8080/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(r => r.json())
        .then(data => {
          alert('Message sent successfully. Thank you!');
          contactForm.reset();
          window.closeContact();
        })
        .catch(err => {
          console.error(err);
          alert('Could not send message. Please try again later.');
        });
    });
  }

  // keep a compatibility helper used elsewhere
  window.makeReservation = function () {
    window.openReservation();
  };

  // ------------------------------
  // Placing options (Dining / Delivery / Pickup)
  // Manage a small group of toggle buttons, persist selection to localStorage, and add keyboard support.
  // ------------------------------
  function initPlacingOptions() {
    const group = document.querySelector('.options');
    if (!group) return;

    const buttons = Array.from(group.querySelectorAll('.option'));
    if (buttons.length === 0) return;

    // setActive updates visual state, aria-pressed, and persists selection to localStorage
    function setActive(value, persist = true) {
      buttons.forEach(b => {
        const val = b.dataset.value;
        const isActive = val === value;
        b.classList.toggle('option--active', isActive);
        b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
      // Save selection for later
      if (persist && window.localStorage) localStorage.setItem('placingOption', value);
    }

    // Restore previous selection or default to 'dining'
    let saved = null;
    try { saved = localStorage.getItem('placingOption'); } catch (e) { saved = null; }
    const defaultVal = saved || 'dining';
    setActive(defaultVal, false);

    // Click handling + keyboard support
    buttons.forEach(b => {
      b.addEventListener('click', () => {
        const val = b.dataset.value;
        setActive(val, true);
      });

      // keyboard: allow Enter / Space to toggle
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          b.click();
        }
      });
    });
  }

  // initialize placing options after DOM ready
  initPlacingOptions();
});

// Also write a DOMContentLoaded marker so the debug panel updates after the DOM is parsed
// (Small helper to show that DOM is ready in the debug panel)
document.addEventListener('DOMContentLoaded', function() {
  try {
    const el = document.getElementById('map-debug');
    const time = new Date().toLocaleTimeString();
    if (el) el.textContent = time + ' - DOMContentLoaded (debug panel ready)\n' + el.textContent;
    console.log('DOMContentLoaded - debug panel updated');
  } catch (e) {
    console.warn('Failed to update debug panel on DOMContentLoaded', e);
  }
});

// === Google Maps + Places integration ===
// Globals used by the Google Maps callback and map helpers. These store map state and marker lists.
let _bn_map = null;
// Combined view kept for backwards compatibility (updated by updateCombinedMarkers)
let _bn_markers = [];
// Separate arrays for persistent sample markers (added on init) and temporary search markers
let _bn_sampleMarkers = [];
let _bn_searchMarkers = [];
let _bn_infoWindow = null;

// Store last known user location (set when geolocation succeeds)
let _bn_lastLocation = null;

// Remove all temporary (search) markers from the map and reset the list
function clearMarkers() {
  if (_bn_searchMarkers && _bn_searchMarkers.length) {
    _bn_searchMarkers.forEach(m => {
      if (m && m.setMap) m.setMap(null);
    });
  }
  _bn_searchMarkers = [];
  updateCombinedMarkers();
}

// Helper to update the combined _bn_markers view (keeps console / external code working)
function updateCombinedMarkers() {
  _bn_markers = [];
  if (Array.isArray(_bn_sampleMarkers)) _bn_markers = _bn_markers.concat(_bn_sampleMarkers);
  if (Array.isArray(_bn_searchMarkers)) _bn_markers = _bn_markers.concat(_bn_searchMarkers);
}

// Approx 20 miles in meters (used by fallback search radius)
const _BN_20_MILES_METERS = 32187;

// Global fallback center (downtown Columbus) used when geolocation or Maps fails
const BN_FALLBACK_CENTER = { lat: 39.9612, lng: -82.9988 };

// initMap: called by the Google Maps JS API (callback param in script tag)
// Initializes the map, adds sample markers, wires Find Nearby button and auto-runs a search for convenience.
function initMap() {
  logDebug('initMap called');
  // center fallback: Columbus, OH
  const fallback = BN_FALLBACK_CENTER;

  // Create map but don't fail if element missing
  const mapEl = document.getElementById('map');
  if (!mapEl) {
    logDebug('Map element (#map) not found - aborting initMap');
    return;
  }

  _bn_map = new google.maps.Map(mapEl, {
    center: fallback,
    zoom: 10,
  });

  _bn_infoWindow = new google.maps.InfoWindow();

  // Always add our sample restaurant markers so users see locations even if Places API is unavailable
  try { addSampleMarkers(); } catch (e) { console.warn('addSampleMarkers failed on init', e); }

  // ensure map bounds include markers after layout
  try { setTimeout(() => refitMapAfterLayout(300), 400); } catch (e) {}

  // wire the Find near me button
  const btn = document.getElementById('find-nearby');
  if (btn) {
    btn.addEventListener('click', () => {
      logDebug('Find nearby button clicked');
      findNearbyRestaurants();
    });
  }

  // Auto-run once on load to make testing easier (will trigger geolocation prompt)
  try {
    // Small timeout to allow UI to finish mounting
    setTimeout(() => {
      logDebug('Auto-running findNearbyRestaurants');
      findNearbyRestaurants();
    }, 250);
  } catch (e) {
    console.warn('Auto-find failed to run:', e);
    logDebug('Auto-find failed to run: ' + e.message);
  }
}

// Expose initMap for the Google Maps callback when the API script uses &callback=initMap
window.initMap = initMap;

// findNearbyRestaurants: tries geolocation and runs Places Nearby Search (or fallback local search)
function findNearbyRestaurants() {
  const status = document.getElementById('map-status');
  if (navigator.geolocation) {
    status && (status.textContent = 'Locating…');
    logDebug('Requesting geolocation');
    navigator.geolocation.getCurrentPosition(pos => {
      const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      logDebug('Geolocation success', loc);
      _bn_lastLocation = loc; // store user location for directions origin
      _bn_map && _bn_map.setCenter(loc);
      doNearbySearch(loc);
    }, err => {
      console.warn('Geolocation failed, using fallback', err);
      logDebug('Geolocation failed - using fallback', { code: err.code, message: err.message });
      status && (status.textContent = 'Using fallback location (Columbus, OH).');
      const fallback = BN_FALLBACK_CENTER;
      _bn_lastLocation = fallback; // use fallback as fallback origin
      _bn_map && _bn_map.setCenter(fallback);
      doNearbySearch(fallback);
    }, { timeout: 10000 });
  } else {
    status && (status.textContent = 'Geolocation unavailable; using fallback.');
    logDebug('Geolocation not supported by browser');
    const fallback = BN_FALLBACK_CENTER;
    _bn_lastLocation = fallback;
    _bn_map && _bn_map.setCenter(fallback);
    doNearbySearch(fallback);
  }
}

// doNearbySearch: uses local sample restaurants instead of Places API
// For production, call server-side Places REST or updated Places APIs.
function doNearbySearch(center) {
  if (!_bn_map) {
    logDebug('doNearbySearch called but map not initialized');
    return;
  }
  const status = document.getElementById('map-status');
  status && (status.textContent = 'Searching nearby restaurants (local data)...');

  // Clear any existing markers
  clearMarkers();

  // Use the local sample restaurants (Haversine) to find matches within 20 miles
  logDebug('Using local sample restaurants for nearby search', center);
  try {
    fallbackNearby(center);
  } catch (e) {
    console.error('Local fallbackNearby failed', e);
    status && (status.textContent = 'Local search failed. See console.');
  }
}

// ------------------------------
// Distance helper: Haversine formula to compute miles between two lat/lng pairs
// ------------------------------
function _bn_distanceMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8; // miles
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Sample restaurants (mirror the addresses you included in HTML)
// Used as a local fallback dataset when Places API is not available.
const _bn_sampleRestaurants = [
  { name: '123 Blue Nile Ave, Columbus, OH 43210', lat: 39.9612, lng: -82.9988 },
  { name: '550 E Spring St, Columbus, OH 43215', lat: 39.9512, lng: -82.9888 },
  { name: '111 S Grant Ave, Columbus, OH 43215', lat: 39.9412, lng: -82.9788 },
  { name: 'Far Away Eatery (example)', lat: 40.8000, lng: -82.5000 }
];

// ------------------------------
// Info-window builder: returns small HTML for marker info windows including directions links
// Uses the last known user location to set directions origin when available.
// ------------------------------
function makeInfoWindowContent(name, lat, lng, distanceMiles) {
  // origin: if we have last location, include it for directions; otherwise leave origin unset so Google uses device location
  let originParam = '';
  if (_bn_lastLocation && typeof _bn_lastLocation.lat === 'number') {
    originParam = `${_bn_lastLocation.lat},${_bn_lastLocation.lng}`;
  }

  const q = encodeURIComponent(`${lat},${lng}`);
  const label = encodeURIComponent(name);

  // Open location (search) URL
  const openUrl = `https://www.google.com/maps/search/?api=1&query=${q}`;

  // Directions URL (if origin known, include it; otherwise omit origin param to allow Google to use current device location)
  const driving = originParam
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originParam)}&destination=${q}&travelmode=driving`
    : `https://www.google.com/maps/dir/?api=1&destination=${q}&travelmode=driving`;
  const walking = originParam
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originParam)}&destination=${q}&travelmode=walking`
    : `https://www.google.com/maps/dir/?api=1&destination=${q}&travelmode=walking`;

  const distHtml = (typeof distanceMiles === 'number') ? `<div style="margin-top:6px;color:#666">${distanceMiles.toFixed(2)} miles</div>` : '';

  // Return HTML with safe target
  return `
    <div style="min-width:180px">
      <strong>${label}</strong>
      ${distHtml}
      <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
        <a href="${openUrl}" target="_blank" rel="noopener noreferrer" style="font-size:13px">Open location</a>
        <a href="${driving}" target="_blank" rel="noopener noreferrer" style="font-size:13px">Directions (Driving)</a>
        <a href="${walking}" target="_blank" rel="noopener noreferrer" style="font-size:13px">Directions (Walking)</a>
      </div>
    </div>
  `;
}

// ------------------------------
// Marker helpers
// - createSearchMarkerFromCoords: adds temporary search markers (used by fallback)
// - addSampleMarkers: placed on init to show persistent sample markers
// ------------------------------
function createSearchMarkerFromCoords(name, lat, lng, distanceMiles) {
  if (typeof google !== 'undefined' && _bn_map) {
    const marker = new google.maps.Marker({
      map: _bn_map,
      position: { lat: lat, lng: lng },
      title: name
    });

    marker.addListener('click', () => {
      const content = makeInfoWindowContent(name, lat, lng, distanceMiles);
      if (_bn_infoWindow) {
        _bn_infoWindow.setContent(content);
        _bn_infoWindow.open(_bn_map, marker);
      }
    });

    _bn_searchMarkers.push(marker);
    updateCombinedMarkers();
  } else {
    console.debug('Skipping search marker creation (google maps not available) for', name);
  }
}

function addSampleMarkers() {
  if (!_bn_map) {
    logDebug('addSampleMarkers: map not ready');
    return;
  }
  logDebug('addSampleMarkers: placing sample markers');
  try {
    _bn_sampleMarkers = [];
    const bounds = (typeof google !== 'undefined') ? new google.maps.LatLngBounds() : null;
    _bn_sampleRestaurants.forEach(r => {
      try {
        if (typeof google === 'undefined' || !_bn_map) {
          // skip creating markers if google not ready
          return;
        }
        const marker = new google.maps.Marker({
          map: _bn_map,
          position: { lat: r.lat, lng: r.lng },
          title: r.name
        });
        marker.addListener('click', () => {
          const content = makeInfoWindowContent(r.name, r.lat, r.lng, null);
          if (_bn_infoWindow) {
            _bn_infoWindow.setContent(content);
            _bn_infoWindow.open(_bn_map, marker);
          }
        });
        _bn_sampleMarkers.push(marker);
        if (bounds) bounds.extend(marker.getPosition());
      } catch (e) {
        console.warn('addSampleMarkers: failed to create marker for', r.name, e);
      }
    });
    updateCombinedMarkers();
    // Fit map to sample markers so they are visible on init
    try {
      if (bounds && !_bn_map.getBounds()) {
        _bn_map.fitBounds(bounds);
      }
    } catch (e) {
      console.warn('addSampleMarkers: fitBounds failed', e);
    }
  } catch (e) {
    console.error('addSampleMarkers: unexpected error', e);
  }
}

// ------------------------------
// Fallback search: filter sample restaurants by radius (20 miles), add temporary markers and populate the list UI
// ------------------------------
function fallbackNearby(center) {
  const status = document.getElementById('map-status');
  const radiusMiles = 20.0;

  // compute distances and filter
  const results = _bn_sampleRestaurants.map(r => {
    const d = _bn_distanceMiles(center.lat, center.lng, r.lat, r.lng);
    return Object.assign({}, r, { distance: d });
  }).filter(r => r.distance <= radiusMiles)
    .sort((a,b) => a.distance - b.distance);

  // Clear only search markers (keep sample markers visible)
  clearMarkers();

  if (results.length === 0) {
    status && (status.textContent = 'No restaurants within 20 miles.');
    const list = document.getElementById('places-list');
    if (list) list.innerHTML = '<div class="muted">No results.</div>';
    return;
  }

  // add temporary search markers and build list
  const bounds = (typeof google !== 'undefined' && _bn_map) ? new google.maps.LatLngBounds() : null;
  results.forEach(r => {
    createSearchMarkerFromCoords(r.name, r.lat, r.lng, r.distance);
    try { if (bounds) bounds.extend({ lat: r.lat, lng: r.lng }); } catch (e) {}
  });

  // If we created search markers, fit the map to them so they are visible
  try {
    if (bounds && _bn_map) {
      _bn_map.fitBounds(bounds);
    }
  } catch (e) {
    console.warn('fallbackNearby: fitBounds failed', e);
  }

  const list = document.getElementById('places-list');
  if (list) {
    list.innerHTML = '';
    results.forEach(r => {
      const div = document.createElement('div');
      div.className = 'place-item';
      div.style.padding = '8px';
      div.style.borderBottom = '1px solid #eee';
      div.style.cursor = 'pointer';
      div.dataset.lat = r.lat;
      div.dataset.lng = r.lng;

      // Build an open-url for this place so the address text is clickable and opens Google Maps
      const q = encodeURIComponent(`${r.lat},${r.lng}`);
      const openUrl = `https://www.google.com/maps/search/?api=1&query=${q}`;

      // Render address as a clickable link (user clicking it opens Google Maps in a new tab)
      div.innerHTML = `<strong><a class="place-link" href="${openUrl}" target="_blank" rel="noopener noreferrer">${r.name}</a></strong><div class="muted">${r.distance.toFixed(2)} miles</div>`;

      div.addEventListener('click', (evt) => {
        // If the user clicked the anchor link, allow default navigation and don't open the info window again
        const target = evt.target || evt.srcElement;
        if (target && target.tagName && target.tagName.toLowerCase() === 'a') {
          return; // let the anchor handle it
        }

        if (_bn_map) {
          _bn_map.panTo({ lat: r.lat, lng: r.lng });
          _bn_map.setZoom(13);
        }

        // Prepare info window content with links (Open location + Directions)
        const content = makeInfoWindowContent(r.name, r.lat, r.lng, r.distance);

        // If we have a marker for this place, open the infoWindow anchored to it; otherwise position it at coords
        if (_bn_infoWindow) {
          const marker = findMarkerByLatLng(r.lat, r.lng);
          _bn_infoWindow.setContent(content);
          if (marker && marker.getPosition) {
            _bn_infoWindow.open(_bn_map, marker);
          } else if (_bn_map) {
            _bn_infoWindow.setPosition({ lat: r.lat, lng: r.lng });
            _bn_infoWindow.open(_bn_map);
          }
        }
      });

      list.appendChild(div);
    });
  }

  // Friendly status message, singular/plural aware
  if (status) {
    const label = results.length === 1 ? `${results.length} restaurant found near you` : `${results.length} restaurants near you`;
    status.textContent = label;
  }
}

// Helper: find a marker by approximate lat/lng (searches sample and search markers)
function findMarkerByLatLng(lat, lng, tolerance = 1e-6) {
  const all = [].concat(_bn_sampleMarkers || [], _bn_searchMarkers || []);
  for (const m of all) {
    try {
      if (!m || !m.getPosition) continue;
      const pos = m.getPosition();
      if (!pos || !pos.toJSON) continue;
      const p = pos.toJSON();
      if (Math.abs(p.lat - lat) <= tolerance && Math.abs(p.lng - lng) <= tolerance) return m;
    } catch (e) {
      // ignore
    }
  }
  return null;
}

// Compute bounds from all markers (sample + search) and fit the map if possible
function getAllMarkersBounds() {
  if (typeof google === 'undefined' || !_bn_map) return null;
  const bounds = new google.maps.LatLngBounds();
  let has = false;
  const all = [].concat(_bn_sampleMarkers || [], _bn_searchMarkers || []);
  all.forEach(m => {
    try {
      if (m && m.getPosition) {
        bounds.extend(m.getPosition());
        has = true;
      }
    } catch (e) {}
  });
  return has ? bounds : null;
}

// Fit map to all markers, with defensive checks
function fitMapToAllMarkers() {
  try {
    const bounds = getAllMarkersBounds();
    if (bounds && _bn_map) {
      _bn_map.fitBounds(bounds);
      logDebug('fitMapToAllMarkers: fitBounds applied');
    } else {
      logDebug('fitMapToAllMarkers: no bounds to fit');
    }
  } catch (e) {
    console.warn('fitMapToAllMarkers failed', e);
  }
}

// After layout changes (tabs, resize, initial load) sometimes the map needs a resize event
// refitMapAfterLayout triggers google.maps resize and fits bounds after a short delay
function refitMapAfterLayout(delay = 200) {
  try {
    // trigger map resize then fit bounds after a short delay
    if (typeof google !== 'undefined' && _bn_map) {
      try { google.maps.event.trigger(_bn_map, 'resize'); } catch (e) {}
      setTimeout(() => {
        fitMapToAllMarkers();
      }, delay);
    }
  } catch (e) {
    console.warn('refitMapAfterLayout failed', e);
  }
}

// re-fit on window resize so markers remain visible when the container changes
window.addEventListener('resize', () => {
  refitMapAfterLayout(250);
});

// call refit shortly after init to catch layout timing issues
setTimeout(() => {
  if (typeof google === 'undefined' || !google.maps) {
    logDebug('Google Maps script did not load (google is undefined). Check API key, network, and that the script tag includes your key.');
    console.warn('Google Maps script did not load: google is undefined');
    const status = document.getElementById('map-status');
    if (status) status.textContent = 'Maps script failed to load — showing nearby restaurants.';
    // Populate fallback results list so user sees restaurants even when Maps isn't available
    try {
      logDebug('Running fallbackNearby using BN_FALLBACK_CENTER to populate results list');
      fallbackNearby(BN_FALLBACK_CENTER);
    } catch (e) {
      console.error('Failed to run fallbackNearby after maps failure', e);
    }
   } else {
     logDebug('Google Maps script loaded successfully');
   }
}, 3500);

// Detect Google Maps embedded overlay error (the gray box that says "This page didn't load Google Maps correctly")
// If detected, surface a helpful message in the debug panel and #map-status
function detectGoogleMapsOverlayError() {
  try {
    // The Maps API injects a container with class 'gm-err-container' when there's a map error
    const el = document.querySelector('.gm-err-container');
    if (el) {
      const txt = el.innerText || el.textContent || el.innerHTML || 'Google Maps error (unknown)';
      logDebug('Detected Google Maps overlay error: ' + txt);
      const status = document.getElementById('map-status');
      if (status) {
        status.textContent = 'Google Maps failed to load: ' + txt + '. See console for details.';
      }
      // Also write into debug panel for easier copy/paste
      try {
        const debug = document.getElementById('map-debug');
        if (debug) debug.textContent = (new Date().toLocaleTimeString()) + ' - Google Maps overlay error: ' + txt + '\n' + debug.textContent;
      } catch (e) {}
      return true;
    }
  } catch (e) {
    console.warn('detectGoogleMapsOverlayError failed', e);
  }
  return false;
}

// Attach script load/error handlers to the Google Maps script tag so we show clear guidance
// Adds onload/onerror listeners and reports status to the UI
function attachMapsScriptDiagnostics() {
  try {
    const script = Array.from(document.getElementsByTagName('script')).find(s => s.src && s.src.includes('maps.googleapis.com'));
    if (!script) {
      logDebug('No Google Maps script tag found to attach diagnostics');
      return;
    }

    // If the script already errored, onerror may not fire; we still keep a periodic check
    script.addEventListener('error', (ev) => {
      logDebug('Google Maps script failed to load (script.onerror)');
      const status = document.getElementById('map-status');
      if (status) status.textContent = 'Maps script failed to load — check API key and network (see console).';
      // give user a short actionable message in debug
      const debug = document.getElementById('map-debug');
      if (debug) debug.textContent = (new Date().toLocaleTimeString()) + ' - Maps script error: ' + (script.src || 'unknown') + '\n' + debug.textContent;
    });

    // If script loads, still check for overlay errors injected later
    script.addEventListener('load', () => {
      logDebug('Google Maps script load event fired');
      // Give the maps API a moment to initialize and potentially render an overlay
      setTimeout(() => {
        if (detectGoogleMapsOverlayError()) return;
        // If no overlay error, but global google undefined, note that too
        if (typeof google === 'undefined' || !google.maps) {
          logDebug('Maps script loaded but google.maps is undefined');
          const status = document.getElementById('map-status');
          if (status) status.textContent = 'Maps script loaded but google.maps unavailable — check API key and project settings.';
        } else {
          logDebug('Maps script loaded and google.maps present');
        }
      }, 800);
    });
  } catch (e) {
    console.warn('attachMapsScriptDiagnostics failed', e);
  }
}

// Periodically check for the overlay error for first 8 seconds (covers async init paths)
// Useful to catch API key or billing errors that manifest as an overlay
(function monitorMapsErrorOverlay() {
  let checks = 0;
  const maxChecks = 16; // 16 * 500ms = 8s
  const id = setInterval(() => {
    checks++;
    try {
      if (detectGoogleMapsOverlayError()) {
        clearInterval(id);
        return;
      }
      if (checks === 1) attachMapsScriptDiagnostics();
      if (checks >= maxChecks) clearInterval(id);
    } catch (e) {
      clearInterval(id);
    }
  }, 500);
})();
