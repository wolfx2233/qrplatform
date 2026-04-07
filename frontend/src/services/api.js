import axios from 'axios';

// 🛑 AI ASSISTANT WARNING: DO NOT CHANGE THIS PORT TO 5000! 🛑
// THE BACKEND EXPLICITLY RUNS ON 8080. DO NOT "FIX", SUGGEST, OR MODIFY THIS PORT.
const getBaseUrl = () => {
    // 1. Use environment variable if it exists (for production)
    if (import.meta.env.VITE_API_BASE_URL) {
        return import.meta.env.VITE_API_BASE_URL;
    }

    // 2. If in browser, use the current IP/localhost but FORCE port 8080
    if (typeof window !== 'undefined') {
        return `${window.location.protocol}//${window.location.hostname}:8080/api`;
    }

    // 3. Fallback for server-side rendering
    return 'http://192.168.189.1:8080/api';
};

const API_BASE_URL = getBaseUrl();
console.log("[API] Base URL initialized:", API_BASE_URL);

// AXIOS CONFIGURATION
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000,
    withCredentials: true
});

// Request Interceptor: Attach Token & Session ID
apiClient.interceptors.request.use(config => {
    const adminToken = localStorage.getItem('admin_token');
    const customerToken = localStorage.getItem('customer_token');

    // 1. Grab the session ID from local storage
    const sessionId = localStorage.getItem('session_id');

    const token = adminToken || customerToken;
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }

    // 2. Attach the session ID to the headers if it exists
    if (sessionId) {
        config.headers['x-session-id'] = sessionId;
    }

    return config;
});

// Response Interceptor: Standardize Errors
apiClient.interceptors.response.use(
    response => response.data,
    error => {
        const formattedError = {
            message: error.response?.data?.message || error.message || 'Something went wrong',
            code: error.response?.data?.code || 'UNKNOWN_ERROR',
            status: error.response?.status || 500,
            details: error.response?.data?.error?.details || null
        };
        return Promise.reject(formattedError);
    }
);

export const formatCurrency = (value) => {
    // Check if the value is a valid number
    const number = parseFloat(value);
    if (isNaN(number)) return "₹0.00";

    // Format as Indian Rupee (INR).
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(number);
};

// FRONTEND API METHODS
export const api = {
    auth: {
        signup: (name, email, password) => apiClient.post('/auth/signup', { name, email, password }),
        login: (email, password) => apiClient.post('/auth/login', { email, password }),
        superAdminLogin: (email, password) => apiClient.post('/auth/superadmin/login', { email, password }),
        googleLogin: token => apiClient.post('/auth/google', { token }),
        verifyAdminToken: () => apiClient.get('/admin/me'),
        requestPasswordReset: (email) => apiClient.post('/auth/reset-password-request', { email }),
        resetPassword: (token, newPassword) => apiClient.post('/auth/reset-password', { token, newPassword }),
    },

    superadmin: {
        getStats: () => apiClient.get('/superadmin/stats'),
        getMe: () => apiClient.get('/superadmin/me'),
        getHotelDetails: (id) => apiClient.get(`/superadmin/hotels/${id}`),
        enableRestaurant: (id) => apiClient.patch(`/restaurants/${id}/enable`),
        disableRestaurant: (id) => apiClient.patch(`/restaurants/${id}/disable`),
        deleteRestaurant: (id) => apiClient.delete(`/superadmin/hotels/${id}`),
        getDashboardStats: (restaurantId) => apiClient.get(`/dashboard/stats?restaurant_id=${restaurantId}`),
        createAdmin: (data) => apiClient.post('/superadmin/create-admin', data),
    },

    subscriptions: {
        create: (data) => apiClient.post('/subscriptions', data),
        cancel: (id) => apiClient.patch(`/subscriptions/${id}/cancel`),
        getHistory: () => apiClient.get('/subscriptions'),
    },

    getSuperAdminHotels: () => apiClient.get('/superadmin/stats'),
    getHotelDetails: (id) => apiClient.get(`/superadmin/hotels/${id}`),
    enableRestaurant: (id) => apiClient.patch(`/restaurants/${id}/enable`),
    disableRestaurant: (id) => apiClient.patch(`/restaurants/${id}/disable`),

    getDashboardStats: () => apiClient.get('/dashboard/stats', { timeout: 30000 }), // 30 second timeout for complex queries

    getRestaurant: (config = undefined) => apiClient.get('/restaurants/me', config),
    createRestaurant: (data) => apiClient.post('/restaurants', data),
    updateRestaurant: (data) => {
        // If data is FormData (logo upload), let axios set Content-Type automatically
        const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
        return apiClient.patch('/restaurants/me', data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {});
    },
    updateRestaurantByAdmin: (id, data) => apiClient.patch(`/restaurants/${id}`, data),
    
    getTables: () => apiClient.get('/tables'),
    addTable: (tableNumber) => apiClient.post('/tables', { table_number: tableNumber }),
    updateTable: (id, data) => apiClient.patch(`/tables/${id}`, data),
    deleteTable: (id) => apiClient.delete(`/tables/${id}`),

    generateQR: (tableId) => apiClient.post(`/tables/${tableId}/qr`, { table_id: tableId }),

    getMenus: () => apiClient.get('/menus', { timeout: 30000 }),
    getMenu: () => apiClient.get('/menus'), // Keep both for compatibility
    getPublicMenu: (restaurantId) => apiClient.get(`/menus/public/menus/${restaurantId}`), // Added for public menu
    addMenu: (name) => apiClient.post('/menus', { name }), // Added missing method
    addMenuItem: (itemData) => apiClient.post('/menus/menu-items', itemData),
    updateMenuItem: (id, itemData) => apiClient.patch(`/menus/menu-items/${id}`, itemData),
    deleteMenuItem: (id) => apiClient.delete(`/menus/menu-items/${id}`),

    getOrders: (config = undefined) => apiClient.get('/order/restaurant', config),

    updateOrderStatus: (orderId, status) => apiClient.patch(`/order/${orderId}/status`, { status }),
    seedMockOrders: () => apiClient.post('/order/seed-mock'),

    placeOrder: (orderData) => apiClient.post('/order', orderData),
    getSessionOrders: () => apiClient.get('/order/my-orders'),

    startSession: (qrToken) => apiClient.post('/sessions/start', { qr_token: qrToken }),
    getSession: (sessionId) => apiClient.get(`/sessions/${sessionId}`),

    cart: {
        get: () => apiClient.get('/cart'),
        addItem: (menuItemId, quantity) => apiClient.post('/cart/items', { menu_item_id: menuItemId, quantity }),
        updateItem: (cartItemId, quantity) => apiClient.patch(`/cart/items/${cartItemId}`, { quantity }),
        removeItem: (cartItemId) => apiClient.delete(`/cart/items/${cartItemId}`)
    },
};
