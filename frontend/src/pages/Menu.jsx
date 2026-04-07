import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, UtensilsCrossed, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

import Layout from '../layouts/Layout';
import SearchInput from '../components/SearchInput';
import CategoryNav from '../components/CategoryNav';
import MenuItem from '../components/MenuItem';
import ItemDetail from '../components/ItemDetail';
import CartNotification from '../components/CartNotification';
import { useCart } from '../context/CartContext';
import { useSession } from '../context/SessionContext';
import { categoryImages } from '../config/categoryImages';

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.05 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
};

const Menu = () => {
    // 🟢 1. Bring in the session data from SessionContext
    const { restaurantId, loading: sessionLoading, error: sessionError } = useSession();

    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showNotification, setShowNotification] = useState(false);
    const [notificationData, setNotificationData] = useState({ itemName: '', quantity: 0 });

    const { addToCart, fetchCart } = useCart();

    const fetchMenuData = useCallback(async (currentRestaurantId) => {
        try {
            setLoading(true);
            console.log("[Menu] Fetching menu for restaurant:", currentRestaurantId);
            const response = await api.getPublicMenu(currentRestaurantId);

            // Defensive extraction: look for data property or use payload directly
            const payload = response.data || response;
            let rawItems = [];
            let menus = [];

            if (payload && (payload.menus || payload.allItems)) {
                // New consolidated structure
                rawItems = payload.allItems || [];
                menus = payload.menus || [];
            } else if (Array.isArray(response)) {
                // Legacy array structure
                if (response[0] && (response[0].MenuItems || response[0].menu_items)) {
                    rawItems = response.flatMap(menu => menu.MenuItems || menu.menu_items || []);
                    menus = response;
                } else {
                    rawItems = response;
                }
            } else if (response && typeof response === 'object') {
                if (response.MenuItems || response.menu_items) {
                    rawItems = response.MenuItems || response.menu_items;
                } else if (response.data && Array.isArray(response.data)) {
                    rawItems = response.data;
                }
            }

            if (!Array.isArray(rawItems)) {
                setError("Menu format is unrecognized. Please contact support.");
                return;
            }

            // Map database snake_case to frontend camelCase for UI Badges
            const normalizedItems = rawItems.map(item => ({
                ...item,
                categoryNames: item.category ? [item.category] : (item.categoryNames || ['General']),
                isPopular: item.is_popular !== undefined ? item.is_popular : item.isPopular,
                isSpicy: item.is_spicy !== undefined ? item.is_spicy : item.isSpicy,
                isVeg: item.is_veg !== undefined ? item.is_veg : item.isVeg
            }));

            setItems(normalizedItems);

            // Logic for categories
            if (menus.length > 0) {
                // Map categories from the menu objects
                const mappedCategories = menus.map(m => {
                    const normalizedName = m.name.toLowerCase().trim();
                    return {
                        id: m.name,
                        name: m.name,
                        image: categoryImages[normalizedName] || categoryImages['default']
                    };
                });
                setCategories([{ id: 'all', name: 'All', image: categoryImages['all'] }, ...mappedCategories]);
            } else {
                // Fallback: derive from items
                const uniqueCategories = new Set(['all']);
                normalizedItems.forEach(item => {
                    const cats = item.categoryNames || [];
                    cats.forEach(cat => uniqueCategories.add(cat.toLowerCase()));
                });

                const mappedCategories = Array.from(uniqueCategories)
                    .filter(cat => cat !== 'all')
                    .map(cat => ({
                        id: cat,
                        name: cat.charAt(0).toUpperCase() + cat.slice(1),
                        image: categoryImages[cat.toLowerCase()] || categoryImages['default']
                    }));

                setCategories([{ id: 'all', name: 'All', image: categoryImages['all'] }, ...mappedCategories]);
            }

            setError(null);
        } catch (error) {
            console.error("[Menu] Fetch menu error:", error);
            setError("Failed to load menu. Please try refreshing.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Init Logic: Only fetch data when restaurantId is available from SessionContext
    useEffect(() => {
        if (!sessionLoading && restaurantId) {
            const loadMenu = async () => {
                await fetchMenuData(restaurantId);
                if (fetchCart) await fetchCart(); // Ensure cart is also fetched for this session
            };
            loadMenu();
        } else if (!sessionLoading && sessionError) {
            setLoading(false); // Stop loading if session failed
        }
    }, [restaurantId, sessionLoading, sessionError, fetchMenuData, fetchCart]);

    const handleAddToCart = (item, quantity) => {
        addToCart(item, quantity);
        setNotificationData({ itemName: item.name, quantity });
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 2000);
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [activeCategory]);

    const filteredItems = useMemo(() => {
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            return items.filter(item => {
                const itemCategories = item.categoryNames || (item.categories || []).map(c => typeof c === 'string' ? c : c.name);
                return (item.name || '').toLowerCase().includes(q) ||
                    (item.description || '').toLowerCase().includes(q) ||
                    itemCategories.some(cat => cat.toLowerCase().includes(q));
            });
        }

        const catId = activeCategory.toLowerCase();
        if (catId === 'all') return items;

        return items.filter(item => {
            const itemCategories = item.categoryNames || (item.categories || []).map(c => typeof c === 'string' ? c : c.name);
            return itemCategories.some(name => name.toLowerCase() === catId);
        });
    }, [items, searchQuery, activeCategory]);

    const handleSearchChange = (val) => {
        setSearchQuery(val);
        if (!val) setActiveCategory('all');
    };

    // 🚫 No restaurant → No active session
    if (!sessionLoading && !restaurantId) {
        return (
            <Layout>
                {null}
            </Layout>
        );
    }
    // 🟢 Show session errors if the SessionContext failed
    const displayError = error || sessionError;

    if (displayError) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                    <AlertCircle className="w-16 h-16 text-violet mb-4" />
                    <h2 className="text-xl font-display font-700 text-midnight mb-2">Oops!</h2>
                    <p className="text-midnight/65 font-body">{displayError}</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="sticky top-18 z-20 bg-white/95 backdrop-blur-xl border-b border-periwinkle/25 shadow-sm transition-all duration-300">
                <div className="py-2 px-1">
                    <SearchInput value={searchQuery} onChange={handleSearchChange} />
                </div>

                {!searchQuery && !loading && categories.length > 0 && (
                    <CategoryNav
                        categories={categories}
                        activeCategory={activeCategory}
                        onSelectCategory={setActiveCategory}
                    />
                )}
            </div>

            <div className="divide-y divide-periwinkle/20 min-h-[50vh]">
                <div className="px-4 py-3 bg-whisper border-b border-periwinkle/25">
                    <h2 className="flex items-center justify-between"
                        style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        <span>
                            {searchQuery
                                ? `Search Results for "${searchQuery}"`
                                : (activeCategory === 'all' ? 'All Items' : activeCategory)}
                        </span>
                        {!loading && (
                            <span className="text-[10px] text-midnight/40 font-body font-500">
                                {filteredItems.length} items
                            </span>
                        )}
                    </h2>
                </div>

                {loading || sessionLoading ? (
                    <div className="divide-y divide-periwinkle/20 animate-pulse">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="flex gap-4 p-4 items-center">
                                <div className="w-24 h-24 bg-periwinkle/30 rounded-xl shrink-0" />
                                <div className="flex-1 space-y-3">
                                    <div className="h-4 bg-periwinkle/30 rounded-full w-3/4" />
                                    <div className="h-3 bg-periwinkle/20 rounded-full w-full" />
                                    <div className="flex justify-between items-center mt-4">
                                        <div className="h-5 bg-periwinkle/30 rounded-full w-16" />
                                        <div className="w-8 h-8 bg-periwinkle/30 rounded-full" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <motion.div
                        key={activeCategory + searchQuery}
                        variants={containerVariants}
                        initial="hidden"
                        animate="show"
                        className="divide-y divide-periwinkle/20"
                    >
                        <AnimatePresence>
                            {filteredItems.length > 0 ? (
                                filteredItems.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        variants={itemVariants}
                                        onClick={() => setSelectedItem(item)}
                                    >
                                        <MenuItem item={item} />
                                    </motion.div>
                                ))
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="p-20 text-center"
                                >
                                    <div className="w-16 h-16 bg-whisper rounded-full flex items-center justify-center mx-auto mb-4 border border-periwinkle/25">
                                        <UtensilsCrossed size={24} className="text-periwinkle" />
                                    </div>
                                    <h3 className="font-display font-700 text-midnight mb-1">
                                        {searchQuery ? 'No bites found!' : 'Category Empty'}
                                    </h3>
                                    <p className="text-xs text-midnight/65 font-body mb-6">
                                        {searchQuery
                                            ? 'Try a different keyword or check spelling.'
                                            : 'We are adding fresh dishes soon!'}
                                    </p>
                                    {searchQuery && (
                                        <button
                                            onClick={() => handleSearchChange('')}
                                            className="text-violet font-body font-600 text-sm hover:underline underline-offset-4"
                                        >
                                            Clear search
                                        </button>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>

            <ItemDetail
                item={selectedItem}
                isOpen={!!selectedItem}
                onClose={() => setSelectedItem(null)}
                onAddToCart={handleAddToCart}
            />

            <CartNotification
                show={showNotification}
                itemName={notificationData.itemName}
                quantity={notificationData.quantity}
            />
        </Layout>
    );
};

export default Menu;