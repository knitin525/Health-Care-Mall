import { Link, usePage } from '@inertiajs/react';
import { BarChart3, Calendar, ClipboardList, Contact, LayoutDashboard, LogOut, MapPin, Package, ReceiptIndianRupee, Users } from 'lucide-react';
import type { ReactNode } from 'react';

interface TenantSharedProps {
    [key: string]: unknown;
    auth: {
        user: { id: number; name: string; email: string };
        memberships: Array<{ id: number; role: string; tenant: { slug: string; legal_name: string } }>;
    };
    currentTenant: { id: number; slug: string; legal_name: string; status: string };
    currentMembership: { id: number; role: string; status: string };
    flash?: { success?: string; error?: string };
}

export default function TenantLayout({ children }: { children: ReactNode }) {
    const { auth, currentTenant, currentMembership, flash } = usePage<TenantSharedProps>().props;
    const base = `/app/${currentTenant.slug}`;
    const role = currentMembership.role;

    const navItems = [
        { label: 'Overview', href: base, icon: LayoutDashboard, show: true },
        { label: 'Daily Call Reports', href: `${base}/dcrs`, icon: ClipboardList, show: true },
        { label: 'Tour Plans', href: `${base}/tour-plans`, icon: Calendar, show: true },
        { label: 'Expenses', href: `${base}/expenses`, icon: ReceiptIndianRupee, show: true },
        { label: 'Contacts CRM', href: `${base}/contacts`, icon: Contact, show: true },
        { label: 'Product Master', href: `${base}/products`, icon: Package, show: true },
        { label: 'Territories', href: `${base}/territories`, icon: MapPin, show: true },
        { label: 'Targets & Reports', href: `${base}/targets`, icon: BarChart3, show: ['owner', 'manager', 'finance', 'analyst'].includes(role) },
        { label: 'Team & Seats', href: `${base}/team`, icon: Users, show: ['owner', 'manager', 'analyst'].includes(role) },
    ].filter((i) => i.show);

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-[#F4F8FA] text-[#123440]">
            <aside className="w-full md:w-64 bg-[#123440] text-slate-200 flex flex-col justify-between shrink-0">
                <div>
                    <div className="p-5 border-b border-white/10">
                        <Link href="/" className="text-lg font-bold text-white block">
                            HealthCare<span className="text-[#4dd4d9]">Mall</span>
                        </Link>
                        <div className="mt-2 text-xs font-semibold text-white truncate">{currentTenant.legal_name}</div>
                        <div className="text-[11px] uppercase tracking-wider text-[#4dd4d9] mt-0.5">Role: {role}</div>

                        {auth.memberships.length > 1 && (
                            <div className="mt-3">
                                <select
                                    aria-label="Switch workspace"
                                    value={currentTenant.slug}
                                    onChange={(e) => {
                                        window.location.href = `/app/${e.target.value}`;
                                    }}
                                    className="w-full rounded bg-white/10 border border-white/20 text-xs text-white px-2 py-1.5"
                                >
                                    {auth.memberships.map((m) => (
                                        <option key={m.id} value={m.tenant.slug} className="text-[#123440]">
                                            {m.tenant.legal_name} ({m.role})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    <nav className="p-3 space-y-1">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition"
                            >
                                <item.icon className="w-4 h-4 text-[#4dd4d9]" />
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="p-4 border-t border-white/10 text-xs space-y-2">
                    <div className="truncate font-medium text-white">{auth.user.name}</div>
                    <div className="flex items-center justify-between text-slate-300">
                        <Link href="/account" className="hover:text-white">My Account</Link>
                        <Link href="/logout" method="post" as="button" className="inline-flex items-center gap-1 hover:text-white">
                            <LogOut className="w-3.5 h-3.5" /> Sign out
                        </Link>
                    </div>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
                {flash?.success && (
                    <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-900 px-6 py-3 text-sm">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="bg-rose-50 border-b border-rose-200 text-rose-900 px-6 py-3 text-sm">
                        {flash.error}
                    </div>
                )}
                <main className="p-4 sm:p-8 flex-1">{children}</main>
            </div>
        </div>
    );
}
