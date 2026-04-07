import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Building2, LogOut, Users, Mail, MapPin,
    ShieldCheck, XCircle, Utensils, LayoutGrid,
    CheckCircle2, Clock, TrendingUp,
    Trash2, Search, X,
    CreditCard, AlertCircle,
    Sparkles, Package, Zap,
    UserPlus, Check, Ban, Eye, Edit2, Save,
    Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, formatCurrency } from '../../services/api';
import { logout } from '../../utils/auth';

/* ─────────────────────────── SINGLE SUBSCRIPTION PLAN ─────────────────────────── */
// Only one plan - no multiple tiers, no discount badges shown anywhere
const SINGLE_PLAN = {
    name: 'Premium Access',
    price: 4999, // INR per month
    features: [
        'Unlimited orders',
        'Advanced analytics & insights',
        'Priority 24/7 support',
        'Menu optimization tools',
        'Table management system',
        'Real-time reporting'
    ],
    icon: <Sparkles size={22} className="text-violet" />
};

// Duration options - discounts used internally for calculation but NEVER displayed in UI
const DURATION_OPTIONS = [
    { value: 1, label: '1 Month', discount: 0 },
    { value: 3, label: '3 Months', discount: 5 },
    { value: 6, label: '6 Months', discount: 10 },
    { value: 12, label: '12 Months', discount: 15 }
];

/* ─────────────────────────── STATUS BADGE ─────────────────────────── */
const StatusBadge = ({ status }) => {
    const cfg = {
        ACTIVE: { label: 'Active', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', dot: 'bg-emerald-500' },
        DISABLED: { label: 'Disabled', cls: 'bg-red-50 text-red-600 ring-1 ring-red-200', dot: 'bg-red-500' },
        PENDING: { label: 'Pending Approval', cls: 'bg-amber-50 text-amber-600 ring-1 ring-amber-200', dot: 'bg-amber-500' },
        EXPIRED: { label: 'Expired', cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-300', dot: 'bg-slate-400' },
    };
    const s = cfg[status?.toUpperCase()] || cfg.PENDING;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${s.cls}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot} animate-pulse`} />
            {s.label}
        </span>
    );
};

/* ──────────────────────────── STAT CARD ───────────────────────────── */
const StatCard = ({ icon, title, value, sub, accent }) => (
    <div className="bg-white shadow-sm rounded-2xl p-4 sm:p-5 border border-periwinkle/20 hover:shadow-md transition-all duration-200 group">
        <div className="flex items-start justify-between">
            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${accent} group-hover:scale-105 transition-transform`}>
                {React.cloneElement(icon, { size: 20, className: "text-violet" })}
            </div>
            <span className="text-[10px] sm:text-[11px] font-bold text-midnight/50 uppercase tracking-wider">{title}</span>
        </div>
        <p className="text-xl sm:text-2xl font-extrabold text-midnight mt-3 tracking-tight">{value}</p>
        {sub && <p className="text-[10px] sm:text-[11px] text-midnight/50 font-medium mt-1 truncate">{sub}</p>}
    </div>
);

/* ─────────────────────────── RESTAURANT CARD ───────────────────────────── */
const RestaurantCard = ({ restaurant, idx, onViewDetails, onEnable, onDisable, onDelete }) => {
    const hasActiveSub = parseInt(restaurant.activeSubCount) > 0;
    const currentStatus = restaurant.status || (hasActiveSub ? 'ACTIVE' : 'DISABLED');

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05, duration: 0.3 }}
            className="group bg-white rounded-2xl border border-periwinkle/30 hover:border-violet/30 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
        >
            <div className="p-4 sm:p-5 flex-1">
                <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                        {restaurant.logo_url ? (
                            <img src={restaurant.logo_url} alt={restaurant.name} className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover ring-1 ring-periwinkle" />
                        ) : (
                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-linear-to-br from-violet to-iris rounded-xl flex items-center justify-center shadow-sm">
                                <span className="text-base sm:text-lg font-bold text-white">{restaurant.name?.charAt(0).toUpperCase() || 'R'}</span>
                            </div>
                        )}
                        <div className="min-w-0">
                            <h3 className="font-bold text-midnight text-sm sm:text-base truncate">{restaurant.name}</h3>
                            <p className="text-[9px] sm:text-[10px] font-mono text-midnight/40 mt-0.5">ID: {restaurant.id}</p>
                        </div>
                    </div>
                    <StatusBadge status={currentStatus} />
                </div>

                <div className="bg-whisper/50 rounded-xl p-3 space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs sm:text-sm">
                        <Users size={14} className="text-violet shrink-0" />
                        <span className="font-medium text-midnight truncate">{restaurant.owner?.name || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs sm:text-sm">
                        <Mail size={14} className="text-violet shrink-0" />
                        <span className="text-midnight/70 text-xs truncate">{restaurant.owner?.email || '—'}</span>
                    </div>
                    {restaurant.address && (
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                            <MapPin size={14} className="text-violet shrink-0" />
                            <span className="text-midnight/70 text-xs truncate">{restaurant.address}</span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="text-center bg-white rounded-lg py-1.5">
                        <p className="text-xs sm:text-sm font-bold text-midnight">{restaurant.totalTables || 0}</p>
                        <p className="text-[8px] sm:text-[9px] text-midnight/40 uppercase">Tables</p>
                    </div>
                    <div className="text-center bg-white rounded-lg py-1.5">
                        <p className="text-xs sm:text-sm font-bold text-midnight">{restaurant.totalDishes || 0}</p>
                        <p className="text-[8px] sm:text-[9px] text-midnight/40 uppercase">Dishes</p>
                    </div>
                    <div className="text-center bg-white rounded-lg py-1.5">
                        <p className="text-xs sm:text-sm font-bold text-midnight">{restaurant.totalOrders || 0}</p>
                        <p className="text-[8px] sm:text-[9px] text-midnight/40 uppercase">Orders</p>
                    </div>
                </div>
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-periwinkle/20 bg-white flex gap-2">
                <button
                    onClick={() => onViewDetails(restaurant.id)}
                    className="flex-1 flex items-center justify-center gap-2 bg-violet hover:bg-iris text-white text-xs font-semibold py-2 rounded-xl transition shadow-sm"
                >
                    <Eye size={14} /> Details
                </button>
                
                {currentStatus === 'PENDING' && (
                    <button
                        onClick={() => onEnable(restaurant.id, restaurant.name)}
                        className="p-2 rounded-xl text-emerald-600 hover:bg-emerald-50 border border-periwinkle/30 transition"
                        title="Approve Restaurant"
                    >
                        <Check size={18} />
                    </button>
                )}
                
                {currentStatus === 'ACTIVE' && (
                    <button
                        onClick={() => onDisable(restaurant.id, restaurant.name)}
                        className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 border border-periwinkle/30 transition"
                        title="Disable Restaurant"
                    >
                        <Ban size={18} />
                    </button>
                )}
                
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(restaurant.id, restaurant.name); }}
                    className="p-2 rounded-xl text-midnight/40 hover:text-red-500 hover:bg-red-50 border border-periwinkle/30 transition"
                    title="Delete Restaurant"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </motion.div>
    );
};

/* ─────────────────────────── SUBSCRIPTION MODAL (SINGLE PLAN - NO DISCOUNTS SHOWN) ─────────────────────────── */
const SubscriptionModal = ({ isOpen, onClose, restaurantId, restaurantName, onSuccess }) => {
    const [selectedDuration, setSelectedDuration] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const calculatePrice = () => {
        const duration = DURATION_OPTIONS.find(d => d.value === selectedDuration);
        if (!duration) return SINGLE_PLAN.price;
        const basePrice = SINGLE_PLAN.price * selectedDuration;
        const discount = (basePrice * duration.discount) / 100;
        return basePrice - discount;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const startsAt = new Date();
            const endsAt = new Date();
            endsAt.setMonth(endsAt.getMonth() + selectedDuration);
            
            await api.subscriptions.create({
                restaurant_id: restaurantId,
                plan: 'PREMIUM',
                starts_at: startsAt.toISOString(),
                ends_at: endsAt.toISOString()
            });
            
            onSuccess();
            onClose();
        } catch (err) {
            setError(err.message || 'Failed to activate subscription.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-midnight/40 backdrop-blur-sm"
            />
            <motion.div
                initial={{ scale: 0.96, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.96, opacity: 0, y: 20 }}
                className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden border border-periwinkle/30"
            >
                <div className="px-5 sm:px-6 py-4 sm:py-5 bg-linear-to-r from-whisper to-white border-b border-periwinkle/20">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet/10 flex items-center justify-center">
                                <ShieldCheck size={22} className="text-violet" />
                            </div>
                            <div>
                                <h2 className="text-base sm:text-lg font-bold text-midnight">Activate Plan</h2>
                                <p className="text-xs text-midnight/60">{restaurantName}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-1 rounded-full hover:bg-periwinkle/20 transition">
                            <X size={20} className="text-midnight/40" />
                        </button>
                    </div>
                </div>

                <div className="p-5 sm:p-6 max-h-[80vh] overflow-y-auto">
                    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
                        {error && (
                            <div className="bg-red-50 rounded-xl p-3 text-sm text-red-600 flex gap-2">
                                <AlertCircle size={16} /> {error}
                            </div>
                        )}

                        {/* Single Plan Card - No Discount Badges */}
                        <div className="bg-whisper/50 rounded-xl border border-periwinkle/30 p-4 sm:p-5 text-center">
                            <div className="flex justify-center mb-3">{SINGLE_PLAN.icon}</div>
                            <h3 className="text-lg sm:text-xl font-black text-midnight">{SINGLE_PLAN.name}</h3>
                            <div className="mt-2 flex items-baseline justify-center gap-1">
                                <span className="text-2xl sm:text-3xl font-black text-violet">{formatCurrency(SINGLE_PLAN.price)}</span>
                                <span className="text-midnight/40 text-xs sm:text-sm font-medium">/month</span>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2 justify-center">
                                {SINGLE_PLAN.features.slice(0, 4).map((f, i) => (
                                    <span key={i} className="text-[10px] sm:text-[11px] bg-white rounded-full px-2.5 py-1 text-midnight/70 flex items-center gap-1">
                                        <CheckCircle2 size={10} className="text-violet shrink-0" /> {f}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Duration Selection - NO DISCOUNT BADGES SHOWN */}
                        <div>
                            <label className="text-[11px] sm:text-xs font-bold text-midnight/60 uppercase tracking-wider block mb-3">Select Duration</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {DURATION_OPTIONS.map((duration) => (
                                    <button
                                        key={duration.value}
                                        type="button"
                                        onClick={() => setSelectedDuration(duration.value)}
                                        className={`py-2.5 sm:py-3 px-2 rounded-xl border text-center transition-all ${
                                            selectedDuration === duration.value
                                                ? 'border-violet bg-violet/5 text-violet ring-2 ring-violet/20'
                                                : 'border-periwinkle/30 bg-white text-midnight/60 hover:border-violet/50'
                                        }`}
                                    >
                                        <div className="font-semibold text-xs sm:text-sm">{duration.label}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Price Summary - Clean, No Discount Lines */}
                        <div className="bg-whisper/30 rounded-xl p-4 border border-periwinkle/20">
                            <div className="flex justify-between items-center">
                                <span className="text-xs sm:text-sm text-midnight/60">
                                    Total for {selectedDuration} {selectedDuration === 1 ? 'Month' : 'Months'}
                                </span>
                                <span className="font-bold text-midnight">{formatCurrency(calculatePrice())}</span>
                            </div>
                            <div className="mt-4 pt-3 border-t border-periwinkle/20 flex justify-between items-center">
                                <span className="text-[10px] sm:text-xs font-semibold text-midnight/40 uppercase">Amount to Pay</span>
                                <span className="text-xl sm:text-2xl font-black text-violet">{formatCurrency(calculatePrice())}</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-midnight hover:bg-violet text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Zap size={18} /> Activate Now
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

/* ─────────────────────────── FOOTER ───────────────────────────────── */
const Footer = () => (
    <footer className="bg-white border-t border-periwinkle/20 py-5 sm:py-6 px-4 sm:px-6 mt-8 sm:mt-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-violet" />
                <p className="text-xs sm:text-[13px] font-semibold text-midnight">
                    Hotel<span className="text-violet">M</span> <span className="text-midnight/40 font-medium">— Super Admin</span>
                </p>
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-midnight/40 uppercase tracking-widest">
                © {new Date().getFullYear()} All Rights Reserved
            </p>
            <div className="flex items-center gap-4">
                <div className="flex flex-col items-end">
                    <p className="text-[9px] sm:text-[10px] font-medium text-midnight/40 uppercase tracking-[0.06em]">System Status</p>
                    <div className="flex items-center gap-1.5 mt-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] sm:text-[11px] font-medium text-emerald-600">All Systems Operational</span>
                    </div>
                </div>
            </div>
        </div>
    </footer>
);

/* ──────────────────────── MAIN COMPONENT ───────────────────────────── */
const SuperAdminDashboard = ({ adminUser = null }) => {
    const navigate = useNavigate();
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
    const [selectedRestaurantData, setSelectedRestaurantData] = useState(null);
    const [fetchingDetails, setFetchingDetails] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
    const [subLoading, setSubLoading] = useState(false);
    
    const [isEditing, setIsEditing] = useState(false);
    const [editFormData, setEditFormData] = useState({ name: '', address: '' });
    const [saving, setSaving] = useState(false);

    // Create Admin state
    const [showCreateAdmin, setShowCreateAdmin] = useState(false);
    const [createAdminForm, setCreateAdminForm] = useState({ ownerName: '', ownerEmail: '', restaurantName: '', address: '' });
    const [createAdminLoading, setCreateAdminLoading] = useState(false);
    const [createAdminError, setCreateAdminError] = useState('');
    const [generatedPassword, setGeneratedPassword] = useState(null); // one-time modal
    const [copiedPassword, setCopiedPassword] = useState(false);

    useEffect(() => {
        const role = adminUser?.role;
        if (role !== 'SUPER_ADMIN') {
            logout(navigate);
            return;
        }
        fetchRestaurants();
    }, [adminUser, navigate]);

    const fetchRestaurants = async () => {
        try {
            const response = await api.getSuperAdminHotels();
            setRestaurants(response.data || []);
        } catch (err) {
            console.error('Failed to fetch restaurants:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchRestaurantDetails = async (id) => {
        setFetchingDetails(true);
        try {
            const response = await api.getHotelDetails(id);
            setSelectedRestaurantData(response.data);
            setEditFormData({
                name: response.data.name || '',
                address: response.data.address || ''
            });
        } catch (err) {
            console.error('Restaurant details error:', err);
        } finally {
            setFetchingDetails(false);
        }
    };

    const handleUpdateRestaurant = async () => {
        if (!editFormData.name.trim()) {
            alert('Restaurant name is required');
            return;
        }
        setSaving(true);
        try {
            await api.updateRestaurantByAdmin(selectedRestaurantId, {
                name: editFormData.name,
                address: editFormData.address
            });
            await fetchRestaurantDetails(selectedRestaurantId);
            await fetchRestaurants();
            setIsEditing(false);
        } catch (err) {
            console.error('Failed to update restaurant:', err);
            alert(err.message || 'Failed to update restaurant.');
        } finally {
            setSaving(false);
        }
    };

    const handleEnableRestaurant = async (id, name) => {
        if (!window.confirm(`Approve "${name}"? This will activate the restaurant.`)) return;
        try {
            await api.superadmin.enableRestaurant(id);
            await fetchRestaurants();
            if (selectedRestaurantId === id) await fetchRestaurantDetails(id);
        } catch (err) {
            console.error('Failed to enable restaurant:', err);
            alert('Failed to enable restaurant.');
        }
    };

    const handleDisableRestaurant = async (id, name) => {
        if (!window.confirm(`Disable "${name}"? The restaurant will be deactivated.`)) return;
        try {
            await api.superadmin.disableRestaurant(id);
            await fetchRestaurants();
            if (selectedRestaurantId === id) await fetchRestaurantDetails(id);
        } catch (err) {
            console.error('Failed to disable restaurant:', err);
            alert('Failed to disable restaurant.');
        }
    };

    const handleDeleteRestaurant = async (id, name) => {
        if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) return;
        try {
            await api.superadmin.deleteRestaurant(id);
            await fetchRestaurants();
            if (selectedRestaurantId === id) handleCloseModal();
        } catch (err) {
            console.error('Failed to delete restaurant:', err);
            alert('Failed to delete restaurant.');
        }
    };

    const handleCreateSubscription = async (restaurantId) => {
        setSelectedRestaurantId(restaurantId);
        setShowSubscriptionModal(true);
    };

    const handleSubscriptionSuccess = async () => {
        await fetchRestaurantDetails(selectedRestaurantId);
        await fetchRestaurants();
    };

    const handleCancelSubscription = async (subId) => {
        if (!window.confirm('Cancel this active subscription immediately?')) return;
        setSubLoading(true);
        try {
            await api.subscriptions.cancel(subId);
            await fetchRestaurantDetails(selectedRestaurantId);
            await fetchRestaurants();
        } catch (err) {
            alert(err.message || 'Failed to cancel subscription.');
        } finally {
            setSubLoading(false);
        }
    };

    const handleViewDetails = (id) => {
        setSelectedRestaurantId(id);
        setIsEditing(false);
        fetchRestaurantDetails(id);
    };

    const handleCloseModal = () => {
        setSelectedRestaurantId(null);
        setSelectedRestaurantData(null);
        setIsEditing(false);
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        setCreateAdminError('');
        setCreateAdminLoading(true);
        try {
            const res = await api.superadmin.createAdmin(createAdminForm);
            const data = res?.data ?? res;
            setGeneratedPassword(data.generatedPassword);
            setCreateAdminForm({ ownerName: '', ownerEmail: '', restaurantName: '', address: '' });
            setShowCreateAdmin(false);
            await fetchRestaurants();
        } catch (err) {
            setCreateAdminError(err.message || 'Failed to create admin.');
        } finally {
            setCreateAdminLoading(false);
        }
    };

    const handleCopyPassword = () => {
        if (!generatedPassword) return;
        navigator.clipboard.writeText(generatedPassword).then(() => {
            setCopiedPassword(true);
            setTimeout(() => setCopiedPassword(false), 2000);
        });
    };

    const filteredRestaurants = restaurants.filter(restaurant => {
        const searchLower = searchTerm.toLowerCase();
        return (
            restaurant.name?.toLowerCase().includes(searchLower) ||
            restaurant.owner?.name?.toLowerCase().includes(searchLower) ||
            restaurant.owner?.email?.toLowerCase().includes(searchLower) ||
            restaurant.id?.toString().includes(searchLower) ||
            restaurant.status?.toLowerCase().includes(searchLower)
        );
    });

    const stats = {
        total: restaurants.length,
        active: restaurants.filter(r => r.status === 'ACTIVE').length,
        pending: restaurants.filter(r => r.status === 'PENDING').length,
        disabled: restaurants.filter(r => r.status === 'DISABLED').length,
        totalTables: restaurants.reduce((acc, r) => acc + (parseInt(r.totalTables) || 0), 0),
        totalDishes: restaurants.reduce((acc, r) => acc + (parseInt(r.totalDishes) || 0), 0),
        totalOrders: restaurants.reduce((acc, r) => acc + (parseInt(r.totalOrders) || 0), 0)
    };

    const activeSubscription = selectedRestaurantData?.subscriptions?.find(s => s.status === 'ACTIVE');

    if (loading) {
        return (
            <div className="min-h-screen bg-whisper flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-periwinkle border-t-violet rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-whisper font-body">
            <header className="bg-white/90 backdrop-blur-sm border-b border-periwinkle/30 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-violet flex items-center justify-center shadow-md">
                            <ShieldCheck size={18} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-sm sm:text-base font-bold text-midnight">HotelM Super Admin</h1>
                            <p className="text-[9px] sm:text-[10px] text-midnight/50 uppercase tracking-wider">Control Panel</p>
                        </div>
                    </div>
                    <button
                        onClick={() => logout(navigate)}
                        className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-whisper text-midnight/70 hover:bg-red-100 hover:text-red-600 transition text-xs sm:text-sm"
                    >
                        <LogOut size={14} /> <span className="hidden sm:inline">Exit</span>
                    </button>
                    <button
                        onClick={() => setShowCreateAdmin(true)}
                        className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-violet text-white hover:bg-iris transition text-xs sm:text-sm font-semibold"
                    >
                        <UserPlus size={14} /> <span className="hidden sm:inline">New Admin</span>
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <div className="mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-midnight">Restaurant Management</h2>
                    <p className="text-midnight/60 text-xs sm:text-sm mt-1">Oversee venues, approvals, and subscriptions</p>
                </div>

                {/* Stats Grid - Responsive */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-8 sm:mb-10">
                    <StatCard icon={<Building2 />} title="Total Venues" value={stats.total} sub={`${stats.active} active · ${stats.pending} pending`} accent="bg-violet/10" />
                    <StatCard icon={<LayoutGrid />} title="Tables" value={stats.totalTables} sub="across all" accent="bg-violet/10" />
                    <StatCard icon={<Utensils />} title="Menu Items" value={stats.totalDishes} sub="total dishes" accent="bg-violet/10" />
                    <StatCard icon={<TrendingUp />} title="Orders" value={stats.totalOrders} sub="lifetime" accent="bg-violet/10" />
                </div>

                {/* Search Bar - Responsive */}
                <div className="relative max-w-full sm:max-w-md mb-6">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-midnight/40" />
                    <input
                        type="text"
                        placeholder="Search by name, owner, email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10! pr-10 py-2.5 sm:py-3 bg-white border border-periwinkle/30 rounded-xl focus:ring-2 focus:ring-violet/20 focus:border-violet text-sm"
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                            <X size={14} className="text-midnight/40" />
                        </button>
                    )}
                </div>

                {/* Status Filter Tabs - Responsive Scrollable */}
                <div className="flex gap-1 sm:gap-2 mb-6 border-b border-periwinkle/30 overflow-x-auto pb-1 no-scrollbar">
                    {['ALL', 'ACTIVE', 'PENDING', 'DISABLED'].map(s => (
                        <button
                            key={s}
                            onClick={() => setSearchTerm(s === 'ALL' ? '' : s.toLowerCase())}
                            className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold transition
                                bg-zinc-50 rounded-lg whitespace-nowrap hover:bg-violet-200 ${
                                ((searchTerm === '' && s === 'ALL') || searchTerm === s.toLowerCase())
                                    ? 'text-violet border-b-2 border-violet'
                                    : 'text-midnight/50 hover:text-midnight'
                            }`}
                        >
                            {s}
                            {s !== 'ALL' && (
                                <span className="ml-1.5 sm:ml-2 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs rounded-full bg-periwinkle/20">
                                    {s === 'ACTIVE' ? stats.active : s === 'PENDING' ? stats.pending : stats.disabled}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Restaurants Grid - Fully Responsive */}
                {filteredRestaurants.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-periwinkle/30">
                        <Building2 size={40} className="mx-auto text-periwinkle mb-3" />
                        <p className="text-midnight/60 text-sm">No restaurants found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {filteredRestaurants.map((r, idx) => (
                            <RestaurantCard
                                key={r.id}
                                restaurant={r}
                                idx={idx}
                                onViewDetails={handleViewDetails}
                                onEnable={handleEnableRestaurant}
                                onDisable={handleDisableRestaurant}
                                onDelete={handleDeleteRestaurant}
                            />
                        ))}
                    </div>
                )}
            </main>

            <Footer />

            {/* Create Admin Modal */}
            <AnimatePresence>
                {showCreateAdmin && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setShowCreateAdmin(false)}
                            className="absolute inset-0 bg-midnight/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.96, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.96, opacity: 0, y: 20 }}
                            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-periwinkle/30"
                        >
                            <div className="px-6 py-5 border-b border-periwinkle/20 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-violet/10 flex items-center justify-center">
                                        <UserPlus size={18} className="text-violet" />
                                    </div>
                                    <h2 className="text-base font-bold text-midnight">Create Restaurant Admin</h2>
                                </div>
                                <button onClick={() => setShowCreateAdmin(false)} className="p-1 rounded-full hover:bg-periwinkle/20 transition">
                                    <X size={18} className="text-midnight/40" />
                                </button>
                            </div>
                            <form onSubmit={handleCreateAdmin} className="p-6 space-y-4">
                                {createAdminError && (
                                    <div className="bg-red-50 rounded-xl p-3 text-sm text-red-600 flex gap-2 items-center">
                                        <AlertCircle size={15} /> {createAdminError}
                                    </div>
                                )}
                                <div>
                                    <label className="block text-xs font-semibold text-midnight/60 uppercase tracking-wider mb-1">Owner Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={createAdminForm.ownerName}
                                        onChange={e => setCreateAdminForm({ ...createAdminForm, ownerName: e.target.value })}
                                        className="w-full border border-periwinkle/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-violet"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-midnight/60 uppercase tracking-wider mb-1">Owner Email</label>
                                    <input
                                        type="email"
                                        required
                                        value={createAdminForm.ownerEmail}
                                        onChange={e => setCreateAdminForm({ ...createAdminForm, ownerEmail: e.target.value })}
                                        className="w-full border border-periwinkle/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-violet"
                                        placeholder="owner@restaurant.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-midnight/60 uppercase tracking-wider mb-1">Restaurant Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={createAdminForm.restaurantName}
                                        onChange={e => setCreateAdminForm({ ...createAdminForm, restaurantName: e.target.value })}
                                        className="w-full border border-periwinkle/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-violet"
                                        placeholder="Grand Cafe"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-midnight/60 uppercase tracking-wider mb-1">Address</label>
                                    <input
                                        type="text"
                                        value={createAdminForm.address}
                                        onChange={e => setCreateAdminForm({ ...createAdminForm, address: e.target.value })}
                                        className="w-full border border-periwinkle/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-violet"
                                        placeholder="123 Main St, City"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={createAdminLoading}
                                    className="w-full py-2.5 bg-violet hover:bg-iris text-white font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {createAdminLoading
                                        ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        : <><UserPlus size={16} /> Create Admin</>
                                    }
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* One-time generated password modal */}
            <AnimatePresence>
                {generatedPassword && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-midnight/50 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.96, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.96, opacity: 0, y: 20 }}
                            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-periwinkle/30 p-6 text-center"
                        >
                            <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-4">
                                <ShieldCheck size={22} className="text-amber-600" />
                            </div>
                            <h3 className="text-base font-bold text-midnight mb-2">Admin Created</h3>
                            <p className="text-sm text-midnight/60 mb-4">
                                Share this password with the restaurant owner. It will not be shown again.
                            </p>
                            <div className="bg-whisper border border-periwinkle/30 rounded-xl px-4 py-3 font-mono text-sm text-midnight break-all mb-4 select-all">
                                {generatedPassword}
                            </div>
                            <button
                                onClick={handleCopyPassword}
                                className="w-full py-2.5 bg-violet hover:bg-iris text-white font-bold rounded-xl transition flex items-center justify-center gap-2 mb-3"
                            >
                                {copiedPassword ? <><Check size={16} /> Copied!</> : 'Copy to Clipboard'}
                            </button>
                            <button
                                onClick={() => { setGeneratedPassword(null); setCopiedPassword(false); }}
                                className="w-full py-2 text-sm text-midnight/50 hover:text-midnight transition"
                            >
                                I've saved it — Close
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showSubscriptionModal && (
                    <SubscriptionModal
                        isOpen={showSubscriptionModal}
                        onClose={() => { setShowSubscriptionModal(false); setSelectedRestaurantId(null); }}
                        restaurantId={selectedRestaurantId}
                        restaurantName={selectedRestaurantData?.name || ''}
                        onSuccess={handleSubscriptionSuccess}
                    />
                )}
            </AnimatePresence>

            {/* Restaurant Details Modal - Responsive */}
            <AnimatePresence>
                {selectedRestaurantId && selectedRestaurantData && !showSubscriptionModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-8">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={handleCloseModal}
                            className="absolute inset-0 bg-midnight/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.96, opacity: 0, y: 16 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.96, opacity: 0, y: 16 }}
                            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
                        >
                            <div className="bg-whisper border-b border-periwinkle/20 px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0">
                                <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                                    {selectedRestaurantData?.logo_url ? (
                                        <img src={selectedRestaurantData.logo_url} alt={selectedRestaurantData.name} className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover" />
                                    ) : (
                                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-linear-to-br from-violet to-iris rounded-xl flex items-center justify-center">
                                            <span className="text-base sm:text-lg font-bold text-white">{selectedRestaurantData?.name?.charAt(0)}</span>
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <h2 className="text-base sm:text-lg font-bold text-midnight">
                                            {!isEditing ? selectedRestaurantData?.name : (
                                                <input
                                                    type="text"
                                                    value={editFormData.name}
                                                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                                    className="border border-periwinkle rounded-md px-2 py-1 text-base font-semibold focus:outline-none focus:border-violet w-full"
                                                    autoFocus
                                                />
                                            )}
                                        </h2>
                                        <div className="flex flex-wrap gap-2 mt-1.5">
                                            <StatusBadge status={selectedRestaurantData?.status} />
                                            {activeSubscription && <StatusBadge status="ACTIVE" />}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2 self-end sm:self-auto">
                                    {!isEditing ? (
                                        <button onClick={() => setIsEditing(true)} className="p-2 bg-white rounded-xl hover:bg-whisper border border-periwinkle/30 transition">
                                            <Edit2 size={18} className="text-midnight/60" />
                                        </button>
                                    ) : (
                                        <>
                                            <button onClick={handleUpdateRestaurant} disabled={saving} className="p-2 bg-emerald-600 rounded-xl hover:bg-emerald-700 transition">
                                                {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={18} className="text-white" />}
                                            </button>
                                            <button onClick={() => { setIsEditing(false); setEditFormData({ name: selectedRestaurantData?.name || '', address: selectedRestaurantData?.address || '' }); }} className="p-2 bg-slate-600 rounded-xl hover:bg-slate-700 transition">
                                                <X size={18} className="text-white" />
                                            </button>
                                        </>
                                    )}
                                    <button onClick={handleCloseModal} className="p-2 bg-white rounded-xl hover:bg-whisper border border-periwinkle/30 transition">
                                        <XCircle size={20} className="text-midnight/40" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-white">
                                {fetchingDetails ? (
                                    <div className="flex flex-col items-center justify-center py-12 sm:py-20">
                                        <div className="w-10 h-10 border-4 border-periwinkle border-t-violet rounded-full animate-spin mb-4" />
                                        <p className="text-midnight/60 font-bold">Loading details...</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6 sm:space-y-8">
                                        {/* Stats Grid - Responsive */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                                            <div className="bg-whisper/30 border border-periwinkle/20 p-3 sm:p-4 rounded-xl">
                                                <p className="text-[9px] sm:text-[10px] font-medium text-midnight/40 uppercase mb-1">Total Revenue</p>
                                                <p className="text-base sm:text-lg font-semibold text-violet">{formatCurrency(selectedRestaurantData?.stats?.totalRevenue || 0)}</p>
                                            </div>
                                            <div className="bg-whisper/30 border border-periwinkle/20 p-3 sm:p-4 rounded-xl">
                                                <p className="text-[9px] sm:text-[10px] font-medium text-midnight/40 uppercase mb-1">Total Orders</p>
                                                <p className="text-base sm:text-lg font-semibold text-midnight">{selectedRestaurantData?.stats?.totalOrders || 0}</p>
                                            </div>
                                            <div className="bg-whisper/30 border border-periwinkle/20 p-3 sm:p-4 rounded-xl">
                                                <p className="text-[9px] sm:text-[10px] font-medium text-midnight/40 uppercase mb-1">Total Tables</p>
                                                <p className="text-base sm:text-lg font-semibold text-midnight">{selectedRestaurantData?.stats?.totalTables || 0}</p>
                                            </div>
                                            <div className="bg-whisper/30 border border-periwinkle/20 p-3 sm:p-4 rounded-xl">
                                                <p className="text-[9px] sm:text-[10px] font-medium text-midnight/40 uppercase mb-1">Menu Items</p>
                                                <p className="text-base sm:text-lg font-semibold text-midnight">{selectedRestaurantData?.stats?.totalDishes || 0}</p>
                                            </div>
                                        </div>

                                        {/* Owner Info */}
                                        <div className="bg-whisper/30 rounded-xl p-4 sm:p-5 border border-periwinkle/20">
                                            <h3 className="text-[11px] sm:text-xs font-semibold text-midnight uppercase mb-3 flex items-center gap-2">
                                                <UserPlus size={14} /> Owner Information
                                            </h3>
                                            <div className="space-y-2">
                                                <p className="text-xs sm:text-sm"><span className="font-medium">Name:</span> {selectedRestaurantData?.owner?.name}</p>
                                                <p className="text-xs sm:text-sm"><span className="font-medium">Email:</span> {selectedRestaurantData?.owner?.email}</p>
                                                {!isEditing ? (
                                                    selectedRestaurantData?.address && <p className="text-xs sm:text-sm"><span className="font-medium">Address:</span> {selectedRestaurantData.address}</p>
                                                ) : (
                                                    <div className="mt-3">
                                                        <label className="block text-xs font-medium text-midnight/70 mb-1">Address</label>
                                                        <textarea
                                                            value={editFormData.address}
                                                            onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                                                            className="w-full border border-periwinkle/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-violet"
                                                            rows="2"
                                                            placeholder="Restaurant address"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Subscription Management */}
                                        <div className="bg-white border border-periwinkle/20 rounded-xl p-4 sm:p-6 shadow-sm">
                                            <h3 className="text-[11px] sm:text-xs font-semibold text-midnight uppercase mb-4! flex items-center gap-2">
                                                <CreditCard size={14} className="text-violet" /> Subscription Management
                                            </h3>
                                            <div className="flex flex-col md:flex-row gap-6">
                                                {activeSubscription ? (
                                                    <div className="flex-1 bg-emerald-50 border border-emerald-100 rounded-xl p-4 sm:p-5">
                                                        <StatusBadge status="ACTIVE" />
                                                        <h4 className="text-sm sm:text-base font-semibold mt-3! mb-2! text-midnight">Premium Access Plan</h4>
                                                        <p className="text-xs sm:text-sm text-midnight/60 mt-1">Active from {new Date(activeSubscription.starts_at).toLocaleDateString()}</p>
                                                        <p className="text-xs sm:text-sm text-midnight/60">Ends on {new Date(activeSubscription.ends_at).toLocaleDateString()}</p>
                                                        <div className="mt-4 flex flex-wrap gap-3">
                                                            <button onClick={() => handleCancelSubscription(activeSubscription.id)} className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white text-red-600 text-xs font-bold rounded-xl border border-red-200 hover:bg-red-50 transition">
                                                                Cancel Plan
                                                            </button>
                                                            <button onClick={() => handleCreateSubscription(selectedRestaurantId)} className="px-3 sm:px-4 py-1.5 sm:py-2 bg-violet text-white text-xs font-bold rounded-xl hover:bg-iris transition">
                                                                Renew / Upgrade
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex-1 bg-whisper/30 border border-periwinkle/20 rounded-xl p-4 sm:p-5 text-center">
                                                        <AlertCircle size={28} className="text-periwinkle mx-auto mb-2" />
                                                        <p className="font-semibold text-midnight mb-2 text-sm">No Active Subscription</p>
                                                        <p className="text-xs sm:text-sm text-midnight/60 mb-4">This restaurant doesn't have an active subscription plan.</p>
                                                        <button onClick={() => handleCreateSubscription(selectedRestaurantId)} className="px-4 py-2 bg-violet text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-iris transition inline-flex items-center gap-2">
                                                            <Zap size={14} /> Activate Subscription
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SuperAdminDashboard;