import { Home, ClipboardList, UtensilsCrossed, QrCode, Settings } from 'lucide-react';

export const adminNavConfig = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'menu', label: 'Menu Management', icon: UtensilsCrossed },
    { id: 'tables', label: 'Tables & QR', icon: QrCode },

    { id: 'settings', label: 'Restaurant Profile', icon: Settings },
];
