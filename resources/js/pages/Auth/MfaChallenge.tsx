import { Head, useForm } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

export default function MfaChallenge() {
    const { data, setData, post, processing, errors } = useForm({ code: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/mfa/challenge');
    };

    return (
        <PublicLayout>
            <Head title="Two-Factor Verification" />
            <div className="max-w-md mx-auto px-4 py-16">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-4">
                    <h1 className="text-2xl font-bold">Two-Factor Verification</h1>
                    <p className="text-sm text-slate-600">Enter the 6-digit code from your authenticator app.</p>
                    <form onSubmit={submit} className="space-y-4">
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value)}
                            placeholder="123456"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center tracking-widest text-lg font-mono"
                            required
                        />
                        {errors.code && <p className="text-xs text-rose-600">{errors.code}</p>}
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-2.5 rounded-lg bg-[#087E83] text-white font-semibold text-sm"
                        >
                            {processing ? 'Verifying...' : 'Verify Code'}
                        </button>
                    </form>
                </div>
            </div>
        </PublicLayout>
    );
}
