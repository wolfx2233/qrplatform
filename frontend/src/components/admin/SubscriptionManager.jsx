import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle2, AlertCircle, Zap, Store, ArrowUpRight, Loader2 } from 'lucide-react';
import { api } from '../../services/api';

const SubscriptionManager = () => {
    const [loading, setLoading] = useState(true);
    const [needsSetup, setNeedsSetup] = useState(false);

    useEffect(() => {
        // Verify the user has a restaurant profile before showing billing
        const verifySetup = async () => {
            try {
                // In the future, you might replace this with api.getSubscription()
                await api.getRestaurant();
                setLoading(false);
            } catch (err) {
                if (err.status === 404) {
                    setNeedsSetup(true);
                } else {
                    console.error("Failed to verify setup:", err);
                }
                setLoading(false);
            }
        };

        verifySetup();
    }, []);

    // Mock Data (Ready to be replaced with real state once you hook up your backend)
    const currentPlan = {
        name: 'Starter Plan',
        price: '₹999/mo',
        status: 'Active',
        nextBilling: 'March 15, 2026',
        features: [
            'Up to 10 Tables',
            'Basic QR Codes',
            'Standard Support',
            '500 Orders/mo'
        ],
        usage: {
            orders: 342,
            limit: 500
        }
    };

    const usagePercentage = (currentPlan.usage.orders / currentPlan.usage.limit) * 100;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 size={40} className="text-[var(--violet)] animate-spin" />
            </div>
        );
    }

    // Render the onboarding message if no restaurant exists
    if (needsSetup) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4 border border-emerald-100">
                    <Store size={40} className="text-emerald-600" />
                </div>
                <h2 className="text-[18px] font-semibold text-gray-900 tracking-tight mb-2">
                    Billing Unavailable
                </h2>
                <p className="text-gray-500 max-w-md mx-auto text-[13px] mb-6 leading-relaxed">
                    You need to create your restaurant profile before you can choose a subscription plan.
                </p>
                <div className="bg-orange-50 border border-orange-200 text-orange-700 px-4 py-3 rounded-lg text-[13px] font-medium flex items-center gap-2">
                    <ArrowUpRight size={20} />
                    Go to "Settings" in the sidebar to get started.
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-8">
            <header>
                <h2 className="text-[18px] font-semibold text-gray-900 tracking-tight">Subscription & Billing</h2>
                <p className="text-gray-500 text-[13px] mt-1">Manage your plan, billing details, and specific limits.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Current Plan Card */}
                <div className="bg-white text-gray-900 rounded-2xl p-6 border border-gray-200 relative overflow-hidden">

                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-700 mb-1">Current Plan</h3>
                                <h2 className="text-[16px] font-semibold text-gray-900">{currentPlan.name}</h2>
                            </div>
                            <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[11px] font-medium border border-emerald-200">
                                {currentPlan.status}
                            </span>
                        </div>

                        <div className="space-y-2 mb-6">
                            <div className="flex items-center gap-2 text-[13px] text-gray-600">
                                <CreditCard size={16} />
                                <span>Renews on {currentPlan.nextBilling}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[13px] text-gray-600">
                                <Zap size={16} />
                                <span>{currentPlan.price}</span>
                            </div>
                        </div>

                        {/* Usage Bar */}
                        <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
                            <div className="flex justify-between text-[11px] font-medium mb-2 text-gray-600">
                                <span>Monthly Orders</span>
                                <span>{currentPlan.usage.orders} / {currentPlan.usage.limit}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                <div
                                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${usagePercentage}%` }}
                                ></div>
                            </div>
                            {usagePercentage > 80 && (
                                <div className="flex items-center gap-2 mt-2 text-amber-600 text-[11px] font-medium">
                                    <AlertCircle size={12} />
                                    <span>Approaching limit! Upgrade to avoid interruption.</span>
                                </div>
                            )}
                        </div>

                        <button className="w-full h-9 bg-violet text-white text-[13px] font-medium rounded-md hover:opacity-90 transition-opacity">
                            Upgrade Plan
                        </button>
                    </div>
                </div>

                {/* Plan Features / Comparison */}
                <div className="bg-white rounded-2xl p-6 border border-gray-200">
                    <h3 className="text-[16px] font-semibold text-gray-900 mb-4">Plan Features</h3>
                    <ul className="space-y-4">
                        {currentPlan.features.map((feature, index) => (
                            <li key={index} className="flex items-center gap-3">
                                <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 border border-emerald-100">
                                    <CheckCircle2 size={14} strokeWidth={3} />
                                </div>
                                <span className="text-[13px] text-gray-700">{feature}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6 pt-4 border-t border-gray-100">
                        <h4 className="text-[13px] font-semibold text-gray-900 mb-1">Need more power?</h4>
                        <p className="text-[13px] text-gray-500 mb-3">
                            Get unlimited tables, QR codes, and advanced analytics with our Pro Plan.
                        </p>
                        <button className="text-violet text-[13px] font-medium hover:underline">
                            View All Plans
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionManager;