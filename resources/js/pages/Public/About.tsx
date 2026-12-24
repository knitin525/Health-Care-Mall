import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

export default function About() {
    return (
        <PublicLayout>
            <Head title="About Founder — Mr. Nishant Sharma" />
            <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 space-y-6">
                    <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-[#087E83] text-white uppercase tracking-wider">
                        The Founder
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-bold">Mr. Nishant Sharma</h1>
                    <p className="text-[#087E83] font-semibold">Pharmaceutical Educator &amp; Visionary</p>
                    <p className="text-slate-700 leading-relaxed">
                        With a deep-rooted background in pharmaceutical education, Mr. Nishant Sharma founded Health Care Mall with a singular mission: to bridge the gap between complex pharmaceutical knowledge and the general public, while empowering regional healthcare businesses with clarity and operational discipline.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-6 pt-4">
                        <div className="p-5 rounded-xl bg-[#F4F8FA] border border-slate-200">
                            <h3 className="font-semibold text-[#087E83] mb-2">Our Vision</h3>
                            <p className="text-sm text-slate-600">
                                Spreading healthcare awareness to the masses while building the digital operating system for Indian pharma companies.
                            </p>
                        </div>
                        <div className="p-5 rounded-xl bg-[#F4F8FA] border border-slate-200">
                            <h3 className="font-semibold text-[#087E83] mb-2">Our Mission</h3>
                            <p className="text-sm text-slate-600">
                                Making healthcare knowledge and modern field-force operations accessible, understandable, and actionable.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
