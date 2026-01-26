const API_URL = 'http://localhost:3001/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Une erreur est survenue');
  }
  return data;
};

// Auth
export const authAPI = {
  registerUser: (data) =>
    fetch(`${API_URL}/auth/register/user`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  registerPartner: (data) =>
    fetch(`${API_URL}/auth/register/partner`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  loginUser: (data) =>
    fetch(`${API_URL}/auth/login/user`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  loginPartner: (data) =>
    fetch(`${API_URL}/auth/login/partner`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  getProfile: () =>
    fetch(`${API_URL}/auth/me`, {
      headers: getHeaders(),
    }).then(handleResponse),
};

// Categories
export const categoriesAPI = {
  getAll: () =>
    fetch(`${API_URL}/categories`, {
      headers: getHeaders(),
    }).then(handleResponse),

  getById: (id) =>
    fetch(`${API_URL}/categories/${id}`, {
      headers: getHeaders(),
    }).then(handleResponse),
};

// Partners
export const partnersAPI = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_URL}/partners${queryString ? `?${queryString}` : ''}`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  getPopular: () =>
    fetch(`${API_URL}/partners/popular`, {
      headers: getHeaders(),
    }).then(handleResponse),

  getById: (id) =>
    fetch(`${API_URL}/partners/${id}`, {
      headers: getHeaders(),
    }).then(handleResponse),

  getStats: (id) =>
    fetch(`${API_URL}/partners/${id}/stats`, {
      headers: getHeaders(),
    }).then(handleResponse),

  updateProfile: (id, data) =>
    fetch(`${API_URL}/partners/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  changeSubscription: (id, planId) =>
    fetch(`${API_URL}/partners/${id}/subscription`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ planId }),
    }).then(handleResponse),

  getSubscriptionPlans: () =>
    fetch(`${API_URL}/partners/subscription/plans`, {
      headers: getHeaders(),
    }).then(handleResponse),
};

// Bookings
export const bookingsAPI = {
  create: (data) =>
    fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  getUserBookings: () =>
    fetch(`${API_URL}/bookings/user`, {
      headers: getHeaders(),
    }).then(handleResponse),

  getPartnerBookings: () =>
    fetch(`${API_URL}/bookings/partner`, {
      headers: getHeaders(),
    }).then(handleResponse),

  updateStatus: (id, status) =>
    fetch(`${API_URL}/bookings/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    }).then(handleResponse),

  cancel: (id) =>
    fetch(`${API_URL}/bookings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    }).then(handleResponse),
};
