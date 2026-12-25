import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Check, ShieldCheck, Sparkles } from 'lucide-react';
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

const FEATURE_LABELS: Record<string, string> = {
    dcr: 'Daily Call Reports (DCR)',
    tour_plans: 'Monthly & Daily Tour Plans',
    contacts: 'HCP & Business Contacts CRM',
    expenses: 'Expense Claims & Finance Settlement',
    targets: 'Territory Targets & Sales Aggregates',
    reports: 'Role-Based Activity Reports',
    csv_exports: 'Formula-Safe CSV Exports',
    onboarding_support: 'Guided Team Onboarding Support',
};

export default function Pricing({ plans }: { plans: Plan[] }) {
    return (
        <PublicLayout>
            <Head title="Pricing — HCM Automation & Directory" />

            {/* Top Hero */}
            <section className="bg-gradient-to-b from-[#E8F6F2]/70 to-[#F7FAF9] border-b border-slate-200/70 py-14">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#0F8B6D]/20 text-[#0F8B6D] text-xs font-semibold uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5" /> 4-Week Guided Pilot Available
                    </span>
                    <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0D2B24]">
                        Transparent Pricing for Pharma Teams
                    </h1>
                    <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto">
                        Illustrative launch pricing in INR (excluding applicable GST). Start small with your field team and upgrade as your territories grow.
                    </p>
                </div>
            </section>

            {/* SaaS Plans Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
                <div className="grid lg:grid-cols-3 gap-8 items-stretch">
                    {plans.map((plan) => {
                        const isPopular = plan.code.includes('growth');
                        return (
                            <div
                                key={plan.id}
                                className={`rounded-3xl p-8 flex flex-col justify-between transition ${
                                    isPopular
                                        ? 'bg-[#0B4F3E] text-white shadow-xl ring-4 ring-[#0F8B6D]/20 lg:-translate-y-2'
                                        : 'bg-white text-[#0D2B24] border border-slate-200 shadow-xs hover:border-[#0F8B6D]'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <h2 className="font-display text-2xl font-bold">{plan.name}</h2>
                                        {isPopular && (
                                            <span className="px-3 py-1 rounded-full bg-[#34D399] text-[#052E24] text-[11px] font-bold uppercase tracking-wider">
                                                Most Popular
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-4 flex items-baseline gap-1.5">
                                        <span className="text-4xl font-extrabold tracking-tight">
                                            ₹{(plan.price_paise / 100).toLocaleString('en-IN')}
                                        </span>
                                        <span className={`text-sm ${isPopular ? 'text-emerald-200' : 'text-slate-500'}`}>
                                            /{plan.billing_interval === 'annual' ? 'year' : 'month'}
                                        </span>
                                    </div>

                                    <div
                                        className={`mt-3 inline-block text-xs font-semibold px-3 py-1 rounded-lg ${
                                            isPopular ? 'bg-white/10 text-emerald-200' : 'bg-[#E8F6F2] text-[#0F8B6D]'
                                        }`}
                                    >
                                        Up to {plan.seat_limit} active team seats
                                    </div>

                                    <ul className={`mt-7 space-y-3 text-sm ${isPopular ? 'text-emerald-50' : 'text-slate-700'}`}>
                                        {(plan.features ?? []).map((feat) => (
                                            <li key={feat} className="flex items-start gap-2.5">
                                                <span
                                                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                                        isPopular ? 'bg-[#0F8B6D] text-white' : 'bg-[#E8F6F2] text-[#0F8B6D]'
                                                    }`}
                                                >
                                                    <Check className="w-3.5 h-3.5" />
                                                </span>
                                                <span>{FEATURE_LABELS[feat] ?? feat.replace(/_/g, ' ')}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <Link
                                    href="/contact"
                                    className={`mt-8 inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-xl font-semibold text-sm transition ${
                                        isPopular
                                            ? 'bg-white text-[#0B4F3E] hover:bg-emerald-50'
                                            : 'bg-[#0F8B6D] text-white hover:bg-[#0B6E56]'
                                    }`}
                                >
                                    Request Pilot Access <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        );
                    })}
                </div>

                {/* HCM Connect Directory & Implementation Strip */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-[#0F8B6D]">HCM Connect</span>
                                <h3 className="font-display text-2xl font-bold mt-1">B2B Directory Memberships</h3>
                            </div>
                            <Link href="/directory" className="text-xs font-semibold text-[#0F8B6D] hover:underline">
                                View Directory &rarr;
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-100 text-sm">
                            <div className="py-3 flex justify-between">
                                <span><strong>Basic Listing</strong> — Moderated company profile &amp; enquiries</span>
                                <span className="font-bold text-[#0F8B6D]">Free</span>
                            </div>
                            <div className="py-3 flex justify-between">
                                <span><strong>Verified Profile</strong> — Documented check scope &amp; badge</span>
                                <span className="font-bold">₹2,999/yr</span>
                            </div>
                            <div className="py-3 flex justify-between">
                                <span><strong>Featured Placement</strong> — Verified + labelled priority listing</span>
                                <span className="font-bold">₹9,999/yr</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#E8F6F2] rounded-3xl border border-[#0F8B6D]/15 p-8 flex flex-col justify-between space-y-5">
                        <div className="space-y-3">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F8B6D]">
                                <ShieldCheck className="w-4 h-4" /> Guided Onboarding &amp; Governance
                            </span>
                            <h3 className="font-display text-2xl font-bold text-[#0D2B24]">
                                Optional Setup &amp; Data Import
                            </h3>
                            <p className="text-sm text-slate-700 leading-relaxed">
                                Need help importing your existing territory hierarchy, HCP/stockist CSVs, and training your managers? Optional one-time onboarding packages range from <strong>₹4,999 to ₹14,999</strong>.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link href="/contact" className="px-5 py-2.5 rounded-xl bg-[#0B4F3E] text-white text-sm font-semibold hover:bg-[#083B2E] transition">
                                Schedule Founder Demo
                            </Link>
                            <Link href="/solutions/pharma" className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold hover:border-[#0F8B6D] transition">
                                Inspect Modules
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
