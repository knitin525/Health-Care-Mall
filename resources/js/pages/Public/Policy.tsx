import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

export default function Policy({ kind }: { kind: 'privacy' | 'terms' }) {
    const isPrivacy = kind === 'privacy';
    return (
        <PublicLayout>
            <Head title={isPrivacy ? 'Privacy & DPDP Notice' : 'Terms & Refund Policy'} />
            <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 space-y-5 text-sm text-slate-700 leading-relaxed">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#123440]">
                        {isPrivacy ? 'Privacy Notice (DPDP Act 2023 Aligned)' : 'Terms of Use & Refund Policy'}
                    </h1>
                    {isPrivacy ? (
                        <>
                            <p>
                                HealthcareMall.in collects only the minimum business contact and operational data required to deliver HCM Automation workspaces, digital product downloads, and B2B directory enquiries.
                            </p>
                            <p>
                                <strong>No Patient or Clinical Data:</strong> HCM Automation is strictly B2B operational software. Users must not upload patient records, clinical diagnoses, or private prescriptions.
                            </p>
                            <p>
                                <strong>Your Rights:</strong> You may submit an access, correction, or deletion request via your Account portal or by contacting our grievance desk at info@healthcaremall.com.
                            </p>
                        </>
                    ) : (
                        <>
                            <p>
                                <strong>Digital Marketplace:</strong> All digital templates and visual-aid packs are licensed for single-company internal commercial use unless otherwise stated. Due to the nature of digital downloads, refunds are evaluated for defective files or duplicate charges; approved refunds revoke future download entitlements.
                            </p>
                            <p>
                                <strong>SaaS Subscriptions:</strong> Subscriptions may be cancelled prior to renewal. Directory verification reflects documented checks at review time and does not constitute government certification.
                            </p>
                        </>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
