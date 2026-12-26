import { Link, useForm, usePage } from '@inertiajs/react';
import { Mail, MapPin, Menu, ShieldCheck, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import BrandLogo from '@/components/BrandLogo';

interface SharedProps {
    [key: string]: unknown;
    auth: {
        user: { id: number; name: string; email: string; is_platform_admin: boolean } | null;
        memberships: Array<{ id: number; role: string; tenant: { slug: string; legal_name: string } }>;
    };
    flash?: { success?: string; error?: string };
}

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { auth, flash } = usePage<SharedProps>().props;
    const { url } = usePage();
    const [mobileOpen, setMobileOpen] = useState(false);

    const navItems = [
        { label: 'Health Store', href: '/health-store', prefixes: ['/health-store', '/offers'] },
        { label: 'Our Brands', href: '/our-brands', prefixes: ['/our-brands', '/shop'] },
        { label: 'Solutions', href: '/solutions/pharma', prefixes: ['/solutions'] },
        { label: 'Digital', href: '/marketplace', prefixes: ['/marketplace', '/products'] },
        { label: 'Directory', href: '/directory', prefixes: ['/directory', '/companies'] },
        { label: 'Resources', href: '/resources', prefixes: ['/resources'] },
        { label: 'Pricing', href: '/pricing', prefixes: ['/pricing'] },
    ];
    const isActive = (prefixes: string[]) => prefixes.some((p) => url.split('?')[0].startsWith(p));
    const newsletterForm = useForm({
        type: 'newsletter',
        email: '',
        consent_given: false,
    });

    const appHref = auth.user
        ? auth.user.is_platform_admin
            ? '/admin'
            : auth.memberships[0]
              ? `/app/${auth.memberships[0].tenant.slug}`
              : '/account'
        : '/login';

    return (
        <div className="min-h-screen flex flex-col bg-[#F7FAF9] text-[#0D2B24]">
            <div className="bg-[#0B4F3E] text-emerald-50 text-xs sm:text-sm py-2 px-4 text-center font-medium">
                HealthcareMall.in · Curated OTC &amp; Wellness Discovery, B2B Pharma Software &amp; Digital Templates
            </div>
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between gap-6">
                    <BrandLogo href="/" />

                    <nav className="hidden md:flex items-center gap-6 text-[16px] font-semibold">
                        {navItems.map((item) => {
                            const active = isActive(item.prefixes);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`py-1 border-b-2 transition ${
                                        active
                                            ? 'text-[#0F8B6D] border-[#0F8B6D]'
                                            : 'text-slate-700 border-transparent hover:text-[#0F8B6D]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="hidden md:flex items-center gap-4">
                        <Link
                            href={appHref}
                            className="px-4 py-2.5 text-base font-semibold text-[#0D2B24] hover:text-[#0F8B6D] transition"
                        >
                            {auth.user ? 'Workspace' : 'Sign In'}
                        </Link>
                        <Link
                            href="/contact"
                            className="px-5 py-3 rounded-xl bg-[#0F8B6D] hover:bg-[#0B6E56] text-white text-base font-semibold shadow-xs transition"
                        >
                            Get Started
                        </Link>
                    </div>

                    <button
                        type="button"
                        aria-label="Toggle Menu"
                        className="md:hidden p-2 rounded-lg border border-slate-200"
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 text-sm font-semibold">
                        {navItems.map((item) => {
                            const active = isActive(item.prefixes);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`block py-1.5 px-2 rounded-lg ${
                                        active ? 'text-[#0F8B6D] bg-[#E8F6F2]' : 'text-slate-700'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                        <div className="pt-2 flex gap-2">
                            <Link href={appHref} className="flex-1 py-2 text-center rounded-lg border border-slate-300 font-semibold">
                                {auth.user ? 'Workspace' : 'Sign In'}
                            </Link>
                            <Link href="/contact" className="flex-1 py-2 text-center rounded-lg bg-[#0F8B6D] text-white font-semibold">
                                Get Started
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {flash?.success && (
                <div className="bg-[#E8F6F2] border-b border-[#0F8B6D]/25 text-[#0D2B24] px-4 py-3 text-sm text-center font-medium">
                    {flash.success}
                </div>
            )}
            {flash?.error && (
                <div className="bg-rose-50 border-b border-rose-200 text-rose-900 px-4 py-3 text-sm text-center font-medium">
                    {flash.error}
                </div>
            )}

            <main className="flex-1">{children}</main>

            <footer className="bg-[#08201A] text-slate-200 mt-16 border-t border-emerald-900/60">
                {/* Top Newsletter / Updates Bar */}
                <div className="border-b border-white/10 bg-[#0B2922]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-1">
                            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                                Healthcare &amp; Pharma Insights, Delivered
                            </h3>
                            <p className="text-sm text-emerald-100/80">
                                Opt-in updates on field-force operations, OTC buying guides, and platform releases.
                            </p>
                        </div>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                newsletterForm.post('/leads', {
                                    preserveScroll: true,
                                    onSuccess: () => newsletterForm.reset('email', 'consent_given'),
                                });
                            }}
                            className="flex flex-col gap-2 w-full lg:w-auto lg:min-w-[420px]"
                        >
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    value={newsletterForm.data.email}
                                    onChange={(e) => newsletterForm.setData('email', e.target.value)}
                                    placeholder="Enter your work or personal email"
                                    className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-sm text-white placeholder:text-slate-300 focus:bg-white/15 focus:border-[#34D399] outline-none"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={newsletterForm.processing}
                                    className="px-5 py-2.5 rounded-xl bg-[#0F8B6D] hover:bg-[#10A37F] text-white text-sm font-semibold transition shrink-0"
                                >
                                    {newsletterForm.processing ? 'Saving...' : 'Subscribe'}
                                </button>
                            </div>
                            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={newsletterForm.data.consent_given}
                                    onChange={(e) => newsletterForm.setData('consent_given', e.target.checked)}
                                    required
                                />
                                <span>I consent to receive HealthcareMall.in email updates (unsubscribe anytime).</span>
                            </label>
                        </form>
                    </div>
                </div>

                {/* Main Footer Columns */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-4 space-y-4">
                        <BrandLogo href="/" variant="dark" />
                        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-sm">
                            India&apos;s healthcare business and commerce ecosystem—combining pharmaceutical awareness, field-force SaaS, digital assets, and curated wellness discovery.
                        </p>
                        <div className="pt-2 space-y-2 text-sm text-slate-300">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-[#34D399] shrink-0" />
                                <span>New Delhi, India</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-[#34D399] shrink-0" />
                                <a href="mailto:info@healthcaremall.com" className="hover:text-[#34D399] transition">
                                    info@healthcaremall.com
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-3">
                        <h4 className="font-display font-bold text-white mb-4 text-lg tracking-wide">Ecosystem</h4>
                        <ul className="space-y-3 text-sm sm:text-base text-slate-300">
                            <li><Link href="/health-store" className="hover:text-[#34D399] transition">Health Store (Affiliate)</Link></li>
                            <li><Link href="/our-brands" className="hover:text-[#34D399] transition">HCM Own Brands</Link></li>
                            <li><Link href="/solutions/pharma" className="hover:text-[#34D399] transition">HCM Automation SaaS</Link></li>
                            <li><Link href="/marketplace" className="hover:text-[#34D399] transition">Digital Marketplace</Link></li>
                            <li><Link href="/directory" className="hover:text-[#34D399] transition">HCM Connect Directory</Link></li>
                        </ul>
                    </div>

                    <div className="lg:col-span-2">
                        <h4 className="font-display font-bold text-white mb-4 text-lg tracking-wide">Company</h4>
                        <ul className="space-y-3 text-sm sm:text-base text-slate-300">
                            <li><Link href="/about" className="hover:text-[#34D399] transition">About Founder</Link></li>
                            <li><Link href="/resources" className="hover:text-[#34D399] transition">HCM Resources</Link></li>
                            <li><Link href="/pricing" className="hover:text-[#34D399] transition">Pricing Plans</Link></li>
                            <li><Link href="/contact" className="hover:text-[#34D399] transition">Book a Demo</Link></li>
                        </ul>
                    </div>

                    <div className="lg:col-span-3 space-y-4">
                        <h4 className="font-display font-bold text-white mb-4 text-lg tracking-wide">Trust &amp; Governance</h4>
                        <ul className="space-y-3 text-sm sm:text-base text-slate-300">
                            <li><Link href="/privacy" className="hover:text-[#34D399] transition">Privacy &amp; DPDP Notice</Link></li>
                            <li><Link href="/terms" className="hover:text-[#34D399] transition">Terms &amp; Refund Policy</Link></li>
                            <li><Link href="/account" className="hover:text-[#34D399] transition">Account &amp; Data Requests</Link></li>
                        </ul>
                        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-emerald-200">
                            <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0" />
                            <span>No Prescription / Medicine Sales</span>
                        </div>
                    </div>
                </div>

                {/* Bottom Legal Bar */}
                <div className="border-t border-white/10 bg-[#051410]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs sm:text-sm text-slate-400">
                        <p className="font-medium text-slate-300">
                            &copy; {new Date().getFullYear()} HealthcareMall.in · Founded by Mr. Nishant Sharma.
                        </p>
                        <p className="max-w-2xl leading-relaxed">
                            <strong className="text-slate-200">Disclaimer:</strong> Educational resources are for awareness only and not medical advice. As an Amazon Associate I earn from qualifying purchases.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
