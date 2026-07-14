// Shared behaviour: mobile nav toggle, footer injection, gallery lightbox.

document.addEventListener('DOMContentLoaded', () => {
  initNavToggle();
  injectFooter();
  initGalleryLightbox();
});

function initNavToggle() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => links.classList.remove('open'))
  );
}

function injectFooter() {
  const el = document.getElementById('site-footer');
  if (!el) return;
  el.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="index.html" class="brand">Cinnamon <span>Cottage</span></a>
          <p style="margin-top:1rem; font-size:0.9rem; max-width:280px;">A five-room riverside cottage in Bentota, Sri Lanka — kayaking, boat safaris and home-cooked curries, just outside your door.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            <li><a href="index.html">Home</a></li>
            <li><a href="about.html">About</a></li>
            <li><a href="reserve.html">Rooms &amp; Reserve</a></li>
            <li><a href="contact.html">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4>Stay Connected</h4>
          <ul>
            <li><a href="https://www.airbnb.com/rooms/4479890" target="_blank" rel="noopener">View on Airbnb</a></li>
            <li><a href="contact.html">WhatsApp / Phone</a></li>
            <li><a href="contact.html">Email us</a></li>
          </ul>
        </div>
        <div>
          <h4>Location</h4>
          <ul>
            <li>Bentota River, Bentota</li>
            <li>Southern Province, Sri Lanka</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; <span id="footerYear"></span> Cinnamon Cottage Bentota. Demo site.</span>
        <span>Not affiliated with or endorsed by Airbnb, Inc.</span>
      </div>
    </div>
  `;
  const y = document.getElementById('footerYear');
  if (y) y.textContent = new Date().getFullYear();
}

function initGalleryLightbox() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  const overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.innerHTML = `<button class="lightbox-close" aria-label="Close">&times;</button><img alt="">`;
  document.body.appendChild(overlay);

  const img = overlay.querySelector('img');
  const close = () => overlay.classList.remove('open');

  grid.querySelectorAll('img').forEach(thumb => {
    thumb.addEventListener('click', () => {
      img.src = thumb.src.replace(/w=\d+/, 'w=1600');
      img.alt = thumb.alt;
      overlay.classList.add('open');
    });
  });

  overlay.addEventListener('click', e => {
    if (e.target === overlay || e.target.classList.contains('lightbox-close')) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
