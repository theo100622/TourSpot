document.addEventListener('DOMContentLoaded', async () => {
  const navLinks = document.querySelectorAll('.nav-link');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinksContainer = document.querySelector('.nav-links');
  const filterPills = document.querySelector('.filter-pills');
  const spotsGrid = document.querySelector('.spots-grid');
  const contactForm = document.querySelector('.contact-form');
  const formFeedback = document.querySelector('.form-feedback');

  const setActiveNav = (target) => {
    navLinks.forEach((link) => link.classList.toggle('active', link === target));
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      setActiveNav(event.currentTarget);
      if (navLinksContainer.classList.contains('mobile-open')) {
        navLinksContainer.classList.remove('mobile-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  if (menuToggle && navLinksContainer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinksContainer.classList.toggle('mobile-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  const updateActiveNavFromHash = () => {
    const currentHash = window.location.hash || '#';
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (href === currentHash || (currentHash === '' && href === '#')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  };

  window.addEventListener('hashchange', updateActiveNavFromHash);
  updateActiveNavFromHash();

  try {
    const response = await fetch('data/spots.json');
    if (!response.ok) throw new Error('Failed to load spots data.');
    const spots = await response.json();
    updateStats(spots);
    renderFilters(spots);
    renderSpots(spots);
  } catch (error) {
    console.error(error);
    if (spotsGrid) spotsGrid.innerHTML = '<p>Unable to load tourist spots right now.</p>';
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const name = formData.get('name')?.toString().trim();
      const email = formData.get('email')?.toString().trim();
      const message = formData.get('message')?.toString().trim();

      let error = '';
      if (!name) error = 'Please enter your name.';
      else if (!email || !/^\S+@\S+\.\S+$/.test(email)) error = 'Please enter a valid email address.';
      else if (!message) error = 'Please add a message.';

      if (error) {
        formFeedback.textContent = error;
        formFeedback.style.color = '#b91c1c';
        return;
      }

      formFeedback.textContent = 'Thank you! Your message has been sent.';
      formFeedback.style.color = '#0f5212';
      contactForm.reset();
    });
  }

  function renderFilters(spots) {
    const categories = ['All', ...new Set(spots.map((spot) => spot.category))];
    filterPills.innerHTML = categories
      .map((category, index) => `
        <button class="filter-pill${index === 0 ? ' active' : ''}" data-category="${category}">${category}</button>`)
      .join('');

    filterPills.querySelectorAll('.filter-pill').forEach((button) => {
      button.addEventListener('click', () => {
        filterPills.querySelectorAll('.filter-pill').forEach((pill) => pill.classList.remove('active'));
        button.classList.add('active');
        renderSpots(spots, button.dataset.category);
      });
    });
  }

  function updateStats(spots) {
    const totalSpots = spots.length;
    const categories = new Set(spots.map((spot) => spot.category));
    const barangays = new Set(
      spots
        .map((spot) => spot.location?.split(',')[0]?.trim())
        .filter(Boolean)
    );

    const totalSpotsCount = document.getElementById('total-spots-count');
    const totalCategoriesCount = document.getElementById('total-categories-count');
    const totalBarangaysCount = document.getElementById('total-barangays-count');

    if (totalSpotsCount) totalSpotsCount.textContent = String(totalSpots);
    if (totalCategoriesCount) totalCategoriesCount.textContent = String(categories.size);
    if (totalBarangaysCount) totalBarangaysCount.textContent = String(barangays.size);
  }

  function renderSpots(spots, category = 'All') {
    const filtered = category === 'All' ? spots : spots.filter((spot) => spot.category === category);
    spotsGrid.innerHTML = filtered
      .map((spot) => `
        <article class="spot-card">
          <div class="spot-card-inner">
            <img src="${spot.image}" alt="${spot.title}" />
            <span class="spot-badge">${spot.category}</span>
          </div>
          <div class="spot-card-body">
            <h3 class="spot-title">${spot.title}</h3>
            <p class="spot-subtitle">${spot.tagline || ''}</p>
            <p class="spot-description">${spot.summary}</p>
            <div class="spot-location">
              <span class="spot-location-icon">📍</span>
              <span>${spot.location}</span>
            </div>
          </div>
        </article>
      `)
      .join('');
  }
});
