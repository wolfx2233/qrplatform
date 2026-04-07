import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const SessionContext = createContext();

export const SessionProvider = ({ children }) => {
    const [sessionId, setSessionId] = useState(localStorage.getItem('session_id'));
    const [restaurantId, setRestaurantId] = useState(null);
    const [restaurant, setRestaurant] = useState(null); // Holds name and logo
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const initializeSession = async () => {
            try {
                setLoading(true);

                // 1. Check for token in URL first (New Scan)
                const params = new URLSearchParams(window.location.search);
                const token = params.get('token');

                if (token) {
                    console.log("[Session] Token detected in URL. Starting session...");
                    let sessionData;
                    try {
                        const response = await api.startSession(token);
                        sessionData = response.data || response;
                    } catch (e) {
                        console.warn("[Session] startSession failed:", e);
                        // If session already exists (409), try to use the existing one
                        if (e.status === 409 && e.details?.existing_session_id) {
                            console.log("[Session] Active session exists. Falling back to ID:", e.details.existing_session_id);
                            const response = await api.getSession(e.details.existing_session_id);
                            sessionData = response.data || response;
                        } else {
                            throw e;
                        }
                    }

                    if (sessionData) {
                        // Store vital IDs in localStorage
                        localStorage.setItem('session_id', sessionData.id);
                        localStorage.setItem('restaurant_id', sessionData.restaurant_id);

                        // Update State
                        setSessionId(sessionData.id);
                        setRestaurantId(sessionData.restaurant_id);

                        // If restaurant details are in session, use them; otherwise fetch
                        if (sessionData.restaurant) {
                            setRestaurant(sessionData.restaurant);
                        } else {
                            const restaurantResponse = await api.getHotelDetails(sessionData.restaurant_id);
                            setRestaurant(restaurantResponse.data || restaurantResponse);
                        }

                        // Store table data if available in nested session object
                        if (sessionData.qrToken?.table) {
                            localStorage.setItem('table_number', sessionData.qrToken.table.table_number);
                        }

                        // Clean URL
                        window.history.replaceState({}, document.title, window.location.pathname);
                        setLoading(false);
                        return;
                    }
                }

                // 2. Check for existing session in localStorage
                const storedSessionId = localStorage.getItem('session_id');

                if (storedSessionId && storedSessionId !== 'undefined' && storedSessionId !== 'null') {
                    console.log("[Session] Attempting to restore session:", storedSessionId);
                    try {
                        const response = await api.getSession(storedSessionId);

                        // Handle both { data: { ... } } and direct payload { id, restaurant, ... }
                        // The api interceptor already unwraps .data if it exists
                        const sessionData = response?.data || response;

                        console.log("[Session] Restoration response:", response);

                        if (sessionData && (sessionData.id || sessionData.success)) {
                            // If it's the wrapper, unwrap it
                            const actualData = sessionData.data || (sessionData.id ? sessionData : null);

                            if (actualData && actualData.id) {
                                console.log("[Session] Found valid session:", actualData.id);
                                setSessionId(actualData.id);

                                const rid = actualData.restaurant_id || actualData.restaurant?.id;
                                console.log("[Session] Restaurant ID detected:", rid);
                                if (rid) {
                                    setRestaurantId(rid);
                                    // Fetch/Set restaurant details
                                    if (actualData.restaurant) {
                                        setRestaurant(actualData.restaurant);
                                    } else {
                                        const restaurantResponse = await api.getHotelDetails(rid);
                                        setRestaurant(restaurantResponse.data || restaurantResponse);
                                    }
                                }

                                if (actualData.qrToken?.table) {
                                    localStorage.setItem('table_number', actualData.qrToken.table.table_number);
                                }
                            } else {
                                console.error("[Session] Payload structure invalid:", sessionData);
                            }
                        } else {
                            console.warn("[Session] Restoration returned no data. Check if session expired.");
                        }
                    } catch (e) {
                        console.error("[Session] Restoration error:", e);
                        // ONLY clear if it's a definitive "Gone" or "Forbidden"
                        if (e.status === 404 || e.status === 401 || e.status === 403) {
                            console.warn("[Session] Clearing invalid session");
                            localStorage.removeItem('session_id');
                            localStorage.removeItem('restaurant_id');
                            localStorage.removeItem('table_number');
                        }
                    }
                } else {
                    console.log("[SessionContext] No stored session found.");
                    console.warn("No QR token found. Running in demo mode.");
                }
            } catch (err) {
                console.error('[SessionContext] initialization crashed:', err);
                setError("Failed to connect to the restaurant.");
            } finally {
                setLoading(false);
            }
        };

        initializeSession();
    }, []);

    return (
        <SessionContext.Provider value={{ sessionId, restaurantId, restaurant, loading, error }}>
            {children}
        </SessionContext.Provider>
    );
};

export const useSession = () => useContext(SessionContext);