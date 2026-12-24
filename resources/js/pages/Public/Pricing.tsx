import { Head, Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

interface Plan {
    id: number;
    code: string;
    name: string;
    billing_interval: string;
    price_paise: number;
    seat_limit: number;
    features: string[];
}

export default function Pricing({ plans }: { plans: Plan[] }) {
    return (
        <PublicLayout>
            <Head title="Pricing — HCM Automation & Directory" />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <h1 className="text-3xl sm:text-4xl font-bold">Transparent Pricing for Pharma Teams</h1>
                    <p className="text-slate-600 mt-3">
                        Illustrative launch pricing in INR (excluding applicable GST). Start with a 4-week guided pilot for your field force.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {plans.map((plan) => (
                        <div key={plan.id} className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col justify-between shadow-xs">
                            <div>
                                <h2 className="text-xl font-bold">{plan.name}</h2>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-3xl font-bold">₹{(plan.price_paise / 100).toLocaleString('en-IN')}</span>
                                    <span className="text-sm text-slate-500">/{plan.billing_interval === 'annual' ? 'yr' : 'mo'}</span>
                                </div>
                                <p className="text-sm text-[#087E83] font-medium mt-2">Up to {plan.seat_limit} active users</p>

                                <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                                    {(plan.features ?? []).map((feat) => (
                                        <li key={feat} className="flex items-center gap-2">
                                            <Check className="w-4 h-4 text-[#087E83] shrink-0" />
                                            <span className="capitalize">{feat.replace(/_/g, ' ')}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <Link
                                href="/contact"
                                className="mt-8 block text-center py-2.5 px-4 rounded-lg bg-[#087E83] hover:bg-[#066367] text-white font-semibold text-sm transition"
                            >
                                Request Pilot Access
                            </Link>
                        </div>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
