import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useSession } from './SessionContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    // 🟢 1. Bring in the reactive sessionId from SessionContext
    const { sessionId } = useSession();

    const [cartItems, setCartItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [lastOrderId, setLastOrderId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 2. Fetch Cart: Depends on the reactive sessionId
    const fetchCart = useCallback(async () => {
        if (!sessionId) return; // 🟢 Don't fetch if there's no session!

        try {
            setLoading(true);
            const response = await api.cart.get();
            setCartItems(response?.data?.items || []);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch cart:', err);
            // Ignore 403s in the UI, they just mean session isn't ready
            if (err?.status !== 403) {
                setError(err.message || 'Failed to load cart');
            }
        } finally {
            setLoading(false);
        }
    }, [sessionId]);

    // 3. Fetch Orders: Depends on the reactive sessionId
    const fetchOrders = useCallback(async () => {
        if (!sessionId) return; // 🟢 Don't fetch if there's no session!

        try {
            const response = await api.getSessionOrders();
            setOrders(response?.data || []);
        } catch (err) {
            console.error('Failed to load orders', err);
        }
    }, [sessionId]);

    // 4. Initial Load: 🟢 Only fires WHEN sessionId becomes available
    useEffect(() => {
        if (sessionId) {
            fetchCart();
            fetchOrders();
        } else {
            // Clear frontend data if session doesn't exist
            setCartItems([]);
            setOrders([]);
        }
    }, [sessionId, fetchCart, fetchOrders]);

    const addToCart = async (product, quantity = 1) => {
        try {
            setLoading(true);
            await api.cart.addItem(product.id, quantity);
            await fetchCart(); // Refresh cart from server to get accurate state
        } catch (err) {
            console.error('Add to cart error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const removeFromCart = async (cartItemId) => {
        try {
            setLoading(true);
            await api.cart.removeItem(cartItemId);
            await fetchCart();
        } catch (err) {
            console.error('Remove item error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const updateQuantity = async (cartItemId, newQuantity) => {
        try {
            if (newQuantity <= 0) {
                await removeFromCart(cartItemId);
                return;
            }
            setLoading(true);
            await api.cart.updateItem(cartItemId, newQuantity);
            await fetchCart();
        } catch (err) {
            console.error('Update quantity error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const clearOrders = () => {
        setOrders([]);
    };

    // Place Order: Calls API, backend handles cart-to-order logic
    // In CartContext.jsx
    const placeOrder = async () => {
        try {
            setLoading(true);

            // Send the payload! Pass the sessionId, the items, and the total.
            const orderPayload = {
                session_id: sessionId,
                total_amount: totalPrice,
                items: cartItems.map(item => ({
                    menu_item_id: item.menuItem?.id || item.menu_item_id,
                    quantity: item.quantity,
                    price: item.menuItem?.price || item.price
                }))
            };

            const response = await api.placeOrder(orderPayload);
            const orderData = response.data;

            await fetchOrders();
            setLastOrderId(orderData.id);
            clearCart();

            return orderData;
        } catch (err) {
            console.error('Place order error:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const totalItems = cartItems.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
    );

    const totalPrice = cartItems.reduce(
        (sum, item) =>
            sum +
            Number(
                (item.menuItem?.price ?? item.price ?? 0)
            ) *
            Number(item.quantity || 0),
        0
    );

    return (
        <CartContext.Provider
            value={{
                cartItems,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                placeOrder,
                totalItems,
                totalPrice,
                lastOrderId,
                orders,
                clearOrders,
                loading,
                error,
                fetchCart,
                fetchOrders
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within CartProvider');
    }
    return context;
};