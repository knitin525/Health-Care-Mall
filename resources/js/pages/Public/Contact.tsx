import { Head, useForm } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

export default function Contact() {
    const { data, setData, post, processing, errors, reset } = useForm({
        type: 'demo',
        name: '',
        email: '',
        company: '',
        subject: 'Pharma Automation Pilot Demo',
        message: '',
        consent_given: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/leads', {
            onSuccess: () => reset('name', 'email', 'company', 'message', 'consent_given'),
        });
    };

    return (
        <PublicLayout>
            <Head title="Contact & Book a Demo" />
            <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid md:grid-cols-12 gap-10">
                <div className="md:col-span-5 space-y-5">
                    <h1 className="text-3xl font-bold">Get in Touch</h1>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        Book a founder-led demo of HCM Automation or reach our editorial and business support team.
                    </p>
                    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
                        <div>
                            <div className="font-semibold text-[#087E83]">Office Location</div>
                            <div className="text-slate-600">Health Care Mall HQ, New Delhi, India</div>
                        </div>
                        <div>
                            <div className="font-semibold text-[#087E83]">Email</div>
                            <div className="text-slate-600">info@healthcaremall.com</div>
                        </div>
                    </div>
                </div>

                <form onSubmit={submit} className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Inquiry Type</label>
                            <select
                                value={data.type}
                                onChange={(e) => setData('type', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="demo">Book Software Demo</option>
                                <option value="contact">General / Editorial Contact</option>
                                <option value="newsletter">Newsletter Subscription</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required={data.type !== 'newsletter'}
                            />
                            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Work Email</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
                            <input
                                type="text"
                                value={data.company}
                                onChange={(e) => setData('company', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
                        <textarea
                            rows={4}
                            value={data.message}
                            onChange={(e) => setData('message', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            placeholder="Tell us about your team size or enquiry..."
                        />
                    </div>

                    <label className="flex items-start gap-2 text-xs text-slate-600">
                        <input
                            type="checkbox"
                            checked={data.consent_given}
                            onChange={(e) => setData('consent_given', e.target.checked)}
                            className="mt-0.5"
                            required
                        />
                        <span>I consent to HealthcareMall.in processing my contact details to respond to this enquiry in accordance with DPDP privacy notice.</span>
                    </label>
                    {errors.consent_given && <p className="text-xs text-rose-600">{errors.consent_given}</p>}

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#087E83] hover:bg-[#066367] text-white font-semibold text-sm disabled:opacity-60 transition"
                    >
                        {processing ? 'Submitting...' : 'Submit Request'}
                    </button>
                </form>
            </section>
        </PublicLayout>
    );
}
