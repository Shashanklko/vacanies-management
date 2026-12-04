const API_URL =
  window.location.origin.startsWith('http') && window.location.port === '5000'
    ? '/api'
    : 'http://localhost:5000/api';


const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginBox = document.getElementById('login-box');
const registerBox = document.getElementById('register-box');
const authMessage = document.getElementById('auth-message');
const dashboardMessage = document.getElementById('dashboard-message');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegisterLink = document.getElementById('show-register');
const showLoginLink = document.getElementById('show-login');
const logoutBtn = document.getElementById('logout-btn');

const usernameSpan = document.getElementById('username');
const cityFilter = document.getElementById('city-filter');
const vacancyList = document.getElementById('vacancy-list');
const myBookingsList = document.getElementById('my-bookings-list');

let bookedVacancyIds = new Set();


function showMessage(element, text, type) {
  element.textContent = text;
  element.className = `message ${type}`;
}

function hideMessage(element) {
  element.textContent = '';
  element.className = 'message hidden';
}

async function authFetch(url, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    Authorization: `Bearer ${token}`
  };

  return fetch(url, { ...options, headers });
}


showRegisterLink.addEventListener('click', (e) => {
  e.preventDefault();
  hideMessage(authMessage);
  loginBox.classList.add('hidden');
  registerBox.classList.remove('hidden');
});

showLoginLink.addEventListener('click', (e) => {
  e.preventDefault();
  hideMessage(authMessage);
  registerBox.classList.add('hidden');
  loginBox.classList.remove('hidden');
});


registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage(authMessage);

  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(authMessage, data.message, 'error');
      return;
    }

    registerForm.reset();
    registerBox.classList.add('hidden');
    loginBox.classList.remove('hidden');
    showMessage(authMessage, data.message, 'success');
  } catch (error) {
    showMessage(authMessage, 'Unable to connect to server.', 'error');
  }
});


loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage(authMessage);

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(authMessage, data.message, 'error');
      return;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    loginForm.reset();
    showDashboard(data.user);
  } catch (error) {
    showMessage(authMessage, 'Unable to connect to server.', 'error');
  }
});


logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  bookedVacancyIds.clear();
  vacancyList.innerHTML = '';
  myBookingsList.innerHTML = '';
  hideMessage(dashboardMessage);
  dashboardSection.classList.add('hidden');
  authSection.classList.remove('hidden');
});


cityFilter.addEventListener('change', () => {
  loadVacancies(cityFilter.value);
});


async function showDashboard(user) {
  usernameSpan.textContent = user.name;
  authSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');
  hideMessage(dashboardMessage);

  await loadCities();
  await loadMyBookings();
  await loadVacancies(cityFilter.value);
}

async function loadCities() {
  try {
    const res = await authFetch(`${API_URL}/vacancies/cities`);
    if (!res.ok) return;

    const cities = await res.json();
    cityFilter.innerHTML = '<option value="all">All Cities</option>';
    cities.forEach((city) => {
      const option = document.createElement('option');
      option.value = city;
      option.textContent = city;
      cityFilter.appendChild(option);
    });
  } catch (error) {
    console.error('Error loading cities:', error);
  }
}


async function loadVacancies(city = 'all') {
  try {
    const query = city && city !== 'all' ? `?city=${encodeURIComponent(city)}` : '';
    const res = await authFetch(`${API_URL}/vacancies${query}`);
    const vacancies = await res.json();

    if (!res.ok) {
      showMessage(dashboardMessage, vacancies.message || 'Failed to load vacancies.', 'error');
      return;
    }

    renderVacancies(vacancies);
  } catch (error) {
    showMessage(dashboardMessage, 'Error loading vacancies.', 'error');
  }
}

function renderVacancies(vacancies) {
  vacancyList.innerHTML = '';

  if (vacancies.length === 0) {
    vacancyList.innerHTML = '<p class="empty-text">No vacancies found for this city.</p>';
    return;
  }

  vacancies.forEach((vacancy) => {
    const card = document.createElement('div');
    card.className = 'vacancy-card';

    const alreadyBooked = bookedVacancyIds.has(vacancy._id);
    const noSeats = vacancy.availableSeats <= 0;

    let buttonText = 'Book Seat';
    if (alreadyBooked) {
      buttonText = 'Already Booked';
    } else if (noSeats) {
      buttonText = 'No Seats Available';
    }

    const title = document.createElement('h3');
    title.textContent = vacancy.title;

    const company = document.createElement('p');
    company.innerHTML = `<strong>Company:</strong> `;
    company.append(vacancy.company);

    const city = document.createElement('p');
    city.innerHTML = `<strong>City:</strong> `;
    city.append(vacancy.city);

    const seats = document.createElement('p');
    seats.innerHTML = `<strong>Available Seats:</strong> `;
    seats.append(String(vacancy.availableSeats));

    const button = document.createElement('button');
    button.textContent = buttonText;
    button.disabled = alreadyBooked || noSeats;
    button.addEventListener('click', () => bookSeat(vacancy._id));

    card.append(title, company, city, seats, button);
    vacancyList.appendChild(card);
  });
}


async function bookSeat(vacancyId) {
  hideMessage(dashboardMessage);

  try {
    const res = await authFetch(`${API_URL}/bookings/${vacancyId}`, {
      method: 'POST'
    });
    const data = await res.json();

    if (!res.ok) {
      showMessage(dashboardMessage, data.message, 'error');
      return;
    }

    showMessage(dashboardMessage, data.message, 'success');
    await loadMyBookings();
    await loadVacancies(cityFilter.value);
  } catch (error) {
    showMessage(dashboardMessage, 'Error booking seat.', 'error');
  }
}


async function loadMyBookings() {
  try {
    const res = await authFetch(`${API_URL}/bookings/my`);
    const bookings = await res.json();

    if (!res.ok) {
      return;
    }

    bookedVacancyIds = new Set(
      bookings.filter((b) => b.vacancy).map((b) => b.vacancy._id)
    );

    renderMyBookings(bookings);
  } catch (error) {
    console.error('Error loading bookings:', error);
  }
}

function renderMyBookings(bookings) {
  myBookingsList.innerHTML = '';

  const validBookings = bookings.filter((b) => b.vacancy);
  if (validBookings.length === 0) {
    myBookingsList.innerHTML = '<p class="empty-text">You have not booked any seats yet.</p>';
    return;
  }

  validBookings.forEach((booking) => {
    const v = booking.vacancy;
    const card = document.createElement('div');
    card.className = 'vacancy-card';

    const title = document.createElement('h3');
    title.textContent = v.title;

    const company = document.createElement('p');
    company.innerHTML = `<strong>Company:</strong> `;
    company.append(v.company);

    const city = document.createElement('p');
    city.innerHTML = `<strong>City:</strong> `;
    city.append(v.city);

    const status = document.createElement('p');
    status.innerHTML = `<strong>Status:</strong> 1 Seat Booked`;

    card.append(title, company, city, status);
    myBookingsList.appendChild(card);
  });
}


async function checkAuthOnLoad() {
  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    const res = await authFetch(`${API_URL}/auth/me`);
    if (!res.ok) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return;
    }

    const data = await res.json();
    localStorage.setItem('user', JSON.stringify(data.user));
    showDashboard(data.user);
  } catch (error) {
    console.error('Auth check failed:', error);
  }
}

checkAuthOnLoad();
