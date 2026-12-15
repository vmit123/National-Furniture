import {
  FALLBACK_ARTICLES,
  FALLBACK_CATEGORIES,
  FALLBACK_COLLECTIONS,
  FALLBACK_PRODUCTS,
} from '../data/fallbackData';

const DEFAULT_API_BASE =
  typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')
    ? 'https://national-furniture-3.onrender.com/api'
    : '/api';

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || DEFAULT_API_BASE).replace(/\/$/, '');
const API_BASE_URL = rawApiBase.endsWith('/api') ? rawApiBase : `${rawApiBase}/api`;

const TOKEN_STORAGE_KEY = 'nfi_admin_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage restriction
  }
}

async function request(path, options = {}) {
  const { method = 'GET', body, auth = false, signal } = options;

  const headers = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    const error = new Error(payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.errors = payload?.errors;
    throw error;
  }

  return payload;
}

export const api = {
  health: () => request('/health'),

  // Categories
  getCategories: async () => {
    try {
      return await request('/categories');
    } catch {
      return { success: true, data: FALLBACK_CATEGORIES };
    }
  },

  // Products
  getProducts: async (params = {}) => {
    const filterFallback = () => {
      let items = [...FALLBACK_PRODUCTS];
      if (params.category) items = items.filter((p) => p.category?.slug === params.category);
      if (params.collection) items = items.filter((p) => p.collection === params.collection);
      if (params.search) {
        const q = String(params.search).toLowerCase();
        items = items.filter((p) => p.name.toLowerCase().includes(q) || p.shortDescription.toLowerCase().includes(q));
      }
      if (params.sort === 'price_asc') items.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
      if (params.sort === 'price_desc') items.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
      if (params.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
      const page = Math.max(1, Number(params.page) || 1);
      const limit = Math.max(1, Number(params.limit) || 12);
      const total = items.length;
      const paged = items.slice((page - 1) * limit, page * limit);
      return { success: true, data: { items: paged, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } };
    };

    try {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          searchParams.set(key, String(val));
        }
      });
      const qs = searchParams.toString();
      const res = await request(`/products${qs ? `?${qs}` : ''}`);
      if (res?.data?.items?.length > 0) {
        return res;
      }
      const fb = filterFallback();
      return fb.data.items.length > 0 ? fb : res;
    } catch {
      return filterFallback();
    }
  },
  getFeaturedProducts: async (limit = 6) => {
    try {
      return await request(`/products/featured?limit=${limit}`);
    } catch {
      return { success: true, data: FALLBACK_PRODUCTS.slice(0, limit) };
    }
  },
  getProductBySlug: async (slug) => {
    try {
      return await request(`/products/${encodeURIComponent(slug)}`);
    } catch {
      const found = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
      if (!found) throw new Error('Product not found.');
      return { success: true, data: found };
    }
  },

  // Collections & Journal
  getCollections: async () => {
    try {
      return await request('/collections');
    } catch {
      return { success: true, data: FALLBACK_COLLECTIONS };
    }
  },
  getArticles: async () => {
    try {
      return await request('/articles');
    } catch {
      return { success: true, data: FALLBACK_ARTICLES };
    }
  },
  getArticleBySlug: async (slug) => {
    try {
      return await request(`/articles/${encodeURIComponent(slug)}`);
    } catch {
      const found = FALLBACK_ARTICLES.find((a) => a.slug === slug);
      if (!found) throw new Error('Article not found.');
      return { success: true, data: found };
    }
  },

  // Enquiries & Newsletter
  submitEnquiry: (data) => request('/enquiries', { method: 'POST', body: data }),
  subscribeNewsletter: (data) => request('/newsletter/subscribe', { method: 'POST', body: data }),
  unsubscribeNewsletter: (data) => request('/newsletter/unsubscribe', { method: 'POST', body: data }),

  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  me: () => request('/auth/me', { auth: true }),
  logout: () => request('/auth/logout', { method: 'POST', auth: true }),

  // Admin
  adminOverview: () => request('/admin/overview', { auth: true }),
  adminGetProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/products${qs ? `?${qs}` : ''}`, { auth: true });
  },
  adminCreateProduct: (data) => request('/admin/products', { method: 'POST', body: data, auth: true }),
  adminUpdateProduct: (id, data) => request(`/admin/products/${id}`, { method: 'PUT', body: data, auth: true }),
  adminDeleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE', auth: true }),

  adminGetCategories: () => request('/admin/categories', { auth: true }),
  adminCreateCategory: (data) => request('/admin/categories', { method: 'POST', body: data, auth: true }),
  adminUpdateCategory: (id, data) => request(`/admin/categories/${id}`, { method: 'PUT', body: data, auth: true }),
  adminDeleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE', auth: true }),

  adminGetCollections: () => request('/admin/collections', { auth: true }),
  adminCreateCollection: (data) => request('/admin/collections', { method: 'POST', body: data, auth: true }),
  adminUpdateCollection: (id, data) => request(`/admin/collections/${id}`, { method: 'PUT', body: data, auth: true }),
  adminDeleteCollection: (id) => request(`/admin/collections/${id}`, { method: 'DELETE', auth: true }),

  adminGetArticles: () => request('/admin/articles', { auth: true }),
  adminCreateArticle: (data) => request('/admin/articles', { method: 'POST', body: data, auth: true }),
  adminUpdateArticle: (id, data) => request(`/admin/articles/${id}`, { method: 'PUT', body: data, auth: true }),
  adminDeleteArticle: (id) => request(`/admin/articles/${id}`, { method: 'DELETE', auth: true }),

  adminGetEnquiries: (status = '') =>
    request(`/admin/enquiries${status ? `?status=${encodeURIComponent(status)}` : ''}`, { auth: true }),
  adminUpdateEnquiry: (id, data) => request(`/admin/enquiries/${id}`, { method: 'PATCH', body: data, auth: true }),

  adminGetSubscribers: (status = '') =>
    request(`/admin/newsletter${status ? `?status=${encodeURIComponent(status)}` : ''}`, { auth: true }),
  adminUpdateSubscriber: (id, data) => request(`/admin/newsletter/${id}`, { method: 'PATCH', body: data, auth: true }),

  // Notification System (/api/v1)
  getNotifications: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/v1/notifications${qs ? `?${qs}` : ''}`, { auth: Boolean(getAuthToken()) });
  },
  markNotificationRead: (id) =>
    request(`/v1/notifications/${id}/read`, { method: 'PATCH', auth: Boolean(getAuthToken()) }),
  markAllNotificationsRead: () =>
    request('/v1/notifications/read-all', { method: 'PATCH', auth: Boolean(getAuthToken()) }),
  getNotificationPreferences: () => request('/v1/notification-preferences'),
  updateNotificationPreferences: (data) => request('/v1/notification-preferences', { method: 'PATCH', body: data }),
  adminGetCampaigns: () => request('/v1/admin/notifications/campaigns', { auth: true }),
  adminCreateCampaign: (data) => request('/v1/admin/notifications/campaigns', { method: 'POST', body: data, auth: true }),

  // Orders & Revenue
  createOrder: (data) => request('/orders', { method: 'POST', body: data }),
  adminGetOrders: () => request('/admin/orders', { auth: true }),
  adminUpdateOrderStatus: (orderId, data) => request(`/admin/orders/${orderId}`, { method: 'PATCH', body: data, auth: true }),

  // Admin Credentials & Recovery
  updateAdminCredentials: (data) => request('/auth/credentials', { method: 'PATCH', body: data, auth: true }),
  recoverAdminCredentials: (data) => request('/auth/recover', { method: 'POST', body: data }),

  // Razorpay Live Gateway
  createRazorpayOrder: (data) => request('/create-order', { method: 'POST', body: data }),

  // Customer Auth (/api/users)
  userRegister: (data) => request('/users/register', { method: 'POST', body: data }),
  userLogin: (data) => request('/users/login', { method: 'POST', body: data }),
  userGoogleAuth: (credential) => request('/users/google', { method: 'POST', body: { credential } }),
  userMe: (token) =>
    request('/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  getMyEnquiries: (email) => request(`/enquiries/mine?email=${encodeURIComponent(email)}`),
  verifyRazorpayPayment: (data) => request('/verify-payment', { method: 'POST', body: data }),

  // Cloudinary Image Upload
  adminUploadImage: (imageData) => request('/admin/upload', { method: 'POST', body: { imageData }, auth: true }),

  // Order Tracking, Reviews & Coupons
  trackOrder: (orderId, contact) =>
    request(`/orders/track?orderId=${encodeURIComponent(orderId)}&contact=${encodeURIComponent(contact)}`),
  getProductReviews: (slug) => request(`/products/${encodeURIComponent(slug)}/reviews`),
  createProductReview: (slug, data) =>
    request(`/products/${encodeURIComponent(slug)}/reviews`, { method: 'POST', body: data }),
  validateCoupon: (code, subtotal) => request('/coupons/validate', { method: 'POST', body: { code, subtotal } }),
  adminGetCoupons: () => request('/admin/coupons', { auth: true }),
  adminCreateCoupon: (data) => request('/admin/coupons', { method: 'POST', body: data, auth: true }),
  adminToggleCoupon: (id, active) => request(`/admin/coupons/${id}`, { method: 'PATCH', body: { active }, auth: true }),
};
