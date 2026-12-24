import { Head, Link } from '@inertiajs/react';
import { BarChart3, CalendarCheck2, CheckCircle2, FileCheck2, ReceiptIndianRupee, Users } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

export default function SolutionsPharma() {
    const modules = [
        { icon: Users, title: 'Team & Territory Hierarchy', desc: 'Assign territories to MRs and managers, deactivate departing staff without losing historical reports.' },
        { icon: CalendarCheck2, title: 'Monthly Tour Plans', desc: 'Plan dated doctor and stockist visits; managers approve or return with auditable reasons.' },
        { icon: FileCheck2, title: 'Mobile-First Daily Call Reports', desc: 'Log calls in seconds with draft, submit, return, and revision history.' },
        { icon: ReceiptIndianRupee, title: 'Expense Claims & Settlement', desc: 'Duplicate-guarded expense claims with manager approval and finance settlement tracking.' },
        { icon: BarChart3, title: 'Targets & Sales Aggregates', desc: 'Track monthly territory and representative attainment with authorized CSV exports.' },
    ];

    return (
        <PublicLayout>
            <Head title="HCM Automation — Pharma Field-Force Software" />
            <section className="bg-[#123440] text-white py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
                    <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-[#4dd4d9] uppercase">
                        HCM Automation
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-bold max-w-3xl">
                        Field-force &amp; back-office clarity for 5–50 MR pharma teams
                    </h1>
                    <p className="text-slate-200 max-w-2xl">
                        Built for regional Indian pharmaceutical marketing and PCD companies. Operational reporting only—never patient records or prescription capture.
                    </p>
                    <div className="flex gap-4 pt-2">
                        <Link href="/contact" className="px-5 py-2.5 rounded-lg bg-[#087E83] hover:bg-[#066367] text-white font-semibold text-sm">
                            Book a Guided Pilot
                        </Link>
                        <Link href="/pricing" className="px-5 py-2.5 rounded-lg border border-white/30 hover:bg-white/10 text-white font-semibold text-sm">
                            View Pricing
                        </Link>
                    </div>
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {modules.map((m) => (
                    <div key={m.title} className="bg-white rounded-xl border border-slate-200 p-6">
                        <m.icon className="w-7 h-7 text-[#087E83] mb-3" />
                        <h3 className="font-bold text-lg mb-2">{m.title}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{m.desc}</p>
                    </div>
                ))}
                <div className="bg-[#e6f4f4] rounded-xl border border-[#087E83]/20 p-6 flex flex-col justify-between">
                    <div>
                        <CheckCircle2 className="w-7 h-7 text-[#087E83] mb-3" />
                        <h3 className="font-bold text-lg mb-2">Role-Separated Dashboards</h3>
                        <p className="text-sm text-slate-700">Dedicated views for Owners, Sales Managers, Medical Representatives, and Finance.</p>
                    </div>
                    <Link href="/login" className="mt-4 text-sm font-semibold text-[#087E83] hover:underline">
                        Sign in to workspace &rarr;
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}
