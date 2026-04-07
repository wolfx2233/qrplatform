import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Plus, Trash2, Loader2, UtensilsCrossed, X, Pencil, CheckCircle2, Store, ArrowUpRight, FolderPlus } from 'lucide-react';
import { api } from '../../services/api';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop';

const MenuManager = () => {
    const [items, setItems] = useState([]);
    const [menus, setMenus] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [error, setError] = useState(null);
    const [needsSetup, setNeedsSetup] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('all');

    const [newItem, setNewItem] = useState({
        name: '', price: '', menu_ids: [], description: '', image: '',
        is_veg: true, is_spicy: false, is_popular: false,
        images: [], custom_categories: [],
    });
    const [imagePreviews, setImagePreviews] = useState([]);
    const [categoryInput, setCategoryInput] = useState('');
    const imageFileRef = useRef(null);

    const categories = useMemo(() => ['all', ...menus.map(m => m.name.toLowerCase())], [menus]);
    const filteredItems = useMemo(() => {
        if (selectedCategory === 'all') return items;
        return items.filter(item => (item.categoryNames || []).some(c => c.toLowerCase() === selectedCategory));
    }, [items, selectedCategory]);

    const showNotification = (msg) => { setNotification(msg); setTimeout(() => setNotification(null), 3000); };

    const resetModal = useCallback(() => {
        setIsAddModalOpen(false); setIsEditing(false); setEditId(null);
        setImagePreviews([]); setCategoryInput('');
        if (imageFileRef.current) imageFileRef.current.value = '';
        setNewItem({ name: '', price: '', menu_ids: [], description: '', image: '', is_veg: true, is_spicy: false, is_popular: false, images: [], custom_categories: [] });
    }, []);

    const fetchMenu = useCallback(async () => {
        try {
            setLoading(true); setError(null);
            const response = await api.getMenus();
            const data = response.data || response;
            setMenus(data.menus || []);
            setItems(data.allItems || []);
        } catch (err) {
            if (err.status === 404 || err.status === 403) setNeedsSetup(true);
            else setError('Failed to load menu data. Please try again.');
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchMenu(); }, [fetchMenu]);

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        const toProcess = files.slice(0, 5 - imagePreviews.length);
        toProcess.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreviews(prev => {
                    const updated = [...prev, reader.result];
                    setNewItem(p => ({ ...p, images: updated, image: updated[0] }));
                    return updated;
                });
            };
            reader.readAsDataURL(file);
        });
        if (imageFileRef.current) imageFileRef.current.value = '';
    };

    const removeImage = (index) => {
        setImagePreviews(prev => {
            const updated = prev.filter((_, i) => i !== index);
            setNewItem(p => ({ ...p, images: updated, image: updated[0] || '' }));
            return updated;
        });
    };

    const addCustomCategory = () => {
        const trimmed = categoryInput.trim();
        if (!trimmed || newItem.custom_categories.includes(trimmed)) return;
        setNewItem(p => ({ ...p, custom_categories: [...p.custom_categories, trimmed] }));
        setCategoryInput('');
    };

    const handleAddItem = useCallback(async (e) => {
        if (e) e.preventDefault();
        if (isSubmitting) return;
        const hasCategories = newItem.menu_ids.length > 0 || newItem.custom_categories.length > 0;
        if (!newItem.name || !newItem.price || !hasCategories || !newItem.description) {
            alert('Name, Price, at least one Category, and Description are required.');
            return;
        }
        setIsSubmitting(true);
        try {
            const itemPayload = {
                ...newItem,
                price: parseFloat(newItem.price),
                image: imagePreviews[0] || FALLBACK_IMAGE,
                images: imagePreviews,
            };
            if (isEditing) {
                await api.updateMenuItem(editId, itemPayload);
                showNotification(`${newItem.name} updated`);
            } else {
                await api.addMenuItem(itemPayload);
                showNotification(`${newItem.name} added`);
            }
            await fetchMenu();
            resetModal();
        } catch (err) {
            alert(`Failed to save: ${err.message || 'Unknown error'}`);
        } finally { setIsSubmitting(false); }
    }, [isSubmitting, isEditing, editId, newItem, imagePreviews, fetchMenu, resetModal]);

    const handleEditClick = (item) => {
        const existingImages = Array.isArray(item.images) && item.images.length > 0 ? item.images : (item.image ? [item.image] : []);
        setNewItem({
            name: item.name, price: item.price,
            menu_ids: item.categories ? item.categories.map(c => c.id) : [],
            description: item.description || '', image: item.image || '',
            is_veg: item.is_veg, is_spicy: item.is_spicy, is_popular: item.is_popular,
            images: existingImages, custom_categories: [],
        });
        setImagePreviews(existingImages);
        setEditId(item.id); setIsEditing(true); setIsAddModalOpen(true);
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"?`)) return;
        try {
            await api.deleteMenuItem(id);
            setItems(prev => prev.filter(item => item.id !== id));
            showNotification('Dish deleted');
            fetchMenu();
        } catch (err) { alert('Failed to delete: ' + (err.message || 'Server Error')); }
    };

    if (loading && items.length === 0) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 320 }}>
            <Loader2 size={28} className="animate-spin" style={{ color: 'var(--violet)' }} />
        </div>
    );

    if (needsSetup) return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, textAlign: 'center', padding: '0 16px' }}>
            <div className="card" style={{ padding: 16, marginBottom: 16, display: 'inline-flex' }}>
                <Store size={20} style={{ color: 'var(--violet)' }} />
            </div>
            <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>No Menu Found</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 320, marginBottom: 16 }}>
                Create your restaurant profile first.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--violet)', background: 'var(--whisper)', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)' }}>
                <ArrowUpRight size={14} /> Go to Settings
            </div>
        </div>
    );

    return (
        <div style={{ maxWidth: 1000 }}>
            {/* Toast */}
            {notification && (
                <div style={{
                    position: 'fixed', top: 16, right: 16, zIndex: 200,
                    background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 8,
                    padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8,
                    boxShadow: '0 4px 16px rgba(30,26,46,0.08)',
                }}>
                    <CheckCircle2 size={14} style={{ color: '#16a34a' }} />
                    <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{notification}</span>
                </div>
            )}

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Menu Management</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Organize your dishes and categories.</p>
                </div>
                <button className="btn-primary" onClick={() => setIsAddModalOpen(true)} style={{ gap: 6 }}>
                    <Plus size={14} /> Add Dish
                </button>
            </div>

            {/* Category filter */}
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, marginBottom: 16 }}>
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        style={{
                            height: 28, padding: '0 12px', borderRadius: 4, border: '1px solid',
                            borderColor: selectedCategory === cat ? 'var(--violet)' : 'var(--border)',
                            background: selectedCategory === cat ? 'var(--violet)' : 'var(--white)',
                            color: selectedCategory === cat ? 'white' : 'var(--text-secondary)',
                            fontSize: 12, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap',
                            textTransform: 'capitalize', transition: 'all 0.1s',
                        }}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Dish grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
                {filteredItems.map(item => {
                    const img = (Array.isArray(item.images) && item.images.length > 0) ? item.images[0] : (item.image || FALLBACK_IMAGE);
                    return (
                        <div key={item.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                            <div style={{ height: 140, background: 'var(--whisper)', position: 'relative' }}>
                                <img src={img} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.src = FALLBACK_IMAGE} />
                                <div style={{ position: 'absolute', top: 6, left: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
                                    {item.is_popular && <span style={{ fontSize: 9, fontWeight: 600, padding: '2px 5px', borderRadius: 3, background: 'rgba(245,158,11,0.9)', color: 'white' }}>Best Seller</span>}
                                    {item.is_spicy && <span style={{ fontSize: 9, fontWeight: 600, padding: '2px 5px', borderRadius: 3, background: 'rgba(220,38,38,0.9)', color: 'white' }}>Spicy</span>}
                                </div>
                            </div>
                            <div style={{ padding: '10px 12px' }}>
                                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 6 }}>
                                    {(item.categoryNames || []).map(c => (
                                        <span key={c} style={{ fontSize: 10, color: 'var(--text-muted)', background: 'var(--whisper)', padding: '1px 5px', borderRadius: 3, textTransform: 'uppercase' }}>{c}</span>
                                    ))}
                                </div>
                                <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '0 0 10px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{item.description}</p>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>₹{item.price}</span>
                                    <div style={{ display: 'flex', gap: 4 }}>
                                        <button onClick={() => handleEditClick(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
                                            <Pencil size={14} style={{ color: 'var(--text-muted)' }} />
                                        </button>
                                        <button onClick={() => handleDelete(item.id, item.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
                                            <Trash2 size={14} style={{ color: 'var(--text-muted)' }} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredItems.length === 0 && !loading && (
                <div style={{ padding: '48px 16px', textAlign: 'center', background: 'var(--white)', border: '1px dashed var(--border)', borderRadius: 8 }}>
                    <UtensilsCrossed size={24} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
                    <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', margin: '0 0 4px' }}>No dishes yet</p>
                    <p className="meta-text">Add your first dish to get started.</p>
                </div>
            )}

            {/* Add/Edit Modal */}
            {isAddModalOpen && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <div onClick={resetModal} style={{ position: 'absolute', inset: 0, background: 'rgba(30,26,46,0.5)' }} />
                    <div style={{
                        position: 'relative', width: '100%', maxWidth: 560, background: 'var(--white)',
                        borderRadius: 8, border: '1px solid var(--border)', maxHeight: '90vh',
                        display: 'flex', flexDirection: 'column', zIndex: 1,
                    }}>
                        {/* Modal header */}
                        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{isEditing ? 'Edit Dish' : 'Add New Dish'}</h3>
                            <button onClick={resetModal} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
                                <X size={16} style={{ color: 'var(--text-muted)' }} />
                            </button>
                        </div>

                        <form onSubmit={handleAddItem} style={{ overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {/* Name & Price */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div>
                                    <label className="section-label">Dish Name</label>
                                    <input required type="text" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} style={{ width: '100%' }} />
                                </div>
                                <div>
                                    <label className="section-label">Price (₹)</label>
                                    <input required type="number" value={newItem.price} onChange={e => setNewItem({ ...newItem, price: e.target.value })} style={{ width: '100%' }} />
                                </div>
                            </div>

                            {/* Images */}
                            <div>
                                <label className="section-label">Photos ({imagePreviews.length}/5)</label>
                                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                                    {imagePreviews.map((src, i) => (
                                        <div key={i} style={{ position: 'relative', width: 64, height: 64, borderRadius: 6, overflow: 'hidden', border: '1px solid var(--border)', flexShrink: 0 }}>
                                            <img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            <button type="button" onClick={() => removeImage(i)} style={{ position: 'absolute', top: 2, right: 2, background: '#dc2626', border: 'none', borderRadius: '50%', width: 16, height: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                                                <X size={9} style={{ color: 'white' }} />
                                            </button>
                                        </div>
                                    ))}
                                    {imagePreviews.length < 5 && (
                                        <button type="button" onClick={() => imageFileRef.current.click()} style={{ width: 64, height: 64, borderRadius: 6, border: '1px dashed var(--border)', background: 'var(--whisper)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <Plus size={18} style={{ color: 'var(--text-muted)' }} />
                                        </button>
                                    )}
                                </div>
                                <input ref={imageFileRef} type="file" multiple hidden accept="image/*" onChange={handleImageChange} />
                            </div>

                            {/* Categories */}
                            <div>
                                <label className="section-label">Select Categories</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                    {menus.map(cat => (
                                        <button
                                            key={cat.id} type="button"
                                            onClick={() => {
                                                const ids = newItem.menu_ids.includes(cat.id) ? newItem.menu_ids.filter(id => id !== cat.id) : [...newItem.menu_ids, cat.id];
                                                setNewItem({ ...newItem, menu_ids: ids });
                                            }}
                                            style={{
                                                height: 28, padding: '0 10px', borderRadius: 4, border: '1px solid',
                                                borderColor: newItem.menu_ids.includes(cat.id) ? 'var(--violet)' : 'var(--border)',
                                                background: newItem.menu_ids.includes(cat.id) ? 'var(--violet)' : 'var(--white)',
                                                color: newItem.menu_ids.includes(cat.id) ? 'white' : 'var(--text-secondary)',
                                                fontSize: 12, fontWeight: 500, cursor: 'pointer',
                                            }}
                                        >
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Custom category */}
                            <div style={{ padding: '12px 14px', background: 'var(--whisper)', borderRadius: 6, border: '1px dashed var(--border)' }}>
                                <label className="section-label" style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                                    <FolderPlus size={11} /> Create New Category
                                </label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                                    {newItem.custom_categories.map(cat => (
                                        <span key={cat} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 20, background: 'var(--whisper)', color: 'var(--violet)', border: '1px solid var(--border)' }}>
                                            {cat}
                                            <X size={10} style={{ cursor: 'pointer' }} onClick={() => setNewItem(p => ({ ...p, custom_categories: p.custom_categories.filter(c => c !== cat) }))} />
                                        </span>
                                    ))}
                                </div>
                                <div style={{ display: 'flex', gap: 6 }}>
                                    <input
                                        type="text" placeholder="e.g. Italian, Desserts..."
                                        value={categoryInput} onChange={e => setCategoryInput(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomCategory())}
                                        style={{ flex: 1, background: 'var(--white)' }}
                                    />
                                    <button type="button" onClick={addCustomCategory} className="btn-primary" style={{ flexShrink: 0 }}>Add</button>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="section-label">Description</label>
                                <textarea required rows={3} value={newItem.description} onChange={e => setNewItem({ ...newItem, description: e.target.value })} style={{ width: '100%' }} />
                            </div>

                            {/* Toggles */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                                {[
                                    { key: 'is_veg', label: 'Veg', activeColor: '#16a34a', activeBg: 'rgba(22,163,74,0.08)' },
                                    { key: 'is_spicy', label: 'Spicy', activeColor: '#dc2626', activeBg: 'rgba(220,38,38,0.08)' },
                                    { key: 'is_popular', label: 'Popular', activeColor: '#d97706', activeBg: 'rgba(217,119,6,0.08)' },
                                ].map(({ key, label, activeColor, activeBg }) => (
                                    <button
                                        key={key} type="button"
                                        onClick={() => setNewItem({ ...newItem, [key]: !newItem[key] })}
                                        style={{
                                            height: 36, borderRadius: 6, border: '1px solid',
                                            borderColor: newItem[key] ? activeColor : 'var(--border)',
                                            background: newItem[key] ? activeBg : 'var(--white)',
                                            color: newItem[key] ? activeColor : 'var(--text-muted)',
                                            fontSize: 12, fontWeight: 500, cursor: 'pointer',
                                        }}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>

                            {/* Actions */}
                            <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
                                <button type="button" onClick={resetModal} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="btn-primary"
                                    style={{ flex: 2, gap: 6 }}
                                >
                                    {isSubmitting ? <><Loader2 size={13} className="animate-spin" /> Processing...</> : (isEditing ? 'Update Dish' : 'Create Dish')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MenuManager;
