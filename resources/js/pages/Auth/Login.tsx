import { Head, Link, useForm } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <PublicLayout>
            <Head title="Sign In" />
            <div className="max-w-md mx-auto px-4 py-16">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
                    <h1 className="text-2xl font-bold mb-1">Sign in to HealthcareMall</h1>
                    <p className="text-sm text-slate-600 mb-6">Access your company workspace, orders, or directory profile.</p>

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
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
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                        </div>
                        <label className="flex items-center gap-2 text-xs text-slate-600">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                            />
                            Keep me signed in
                        </label>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-2.5 rounded-lg bg-[#087E83] hover:bg-[#066367] text-white font-semibold text-sm transition disabled:opacity-60"
                        >
                            {processing ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <p className="text-xs text-slate-600 mt-6 text-center">
                        New buyer or supplier?{' '}
                        <Link href="/register" className="text-[#087E83] font-semibold hover:underline">
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>
        </PublicLayout>
    );
}
