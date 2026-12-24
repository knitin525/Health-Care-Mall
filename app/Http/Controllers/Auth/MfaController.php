<?php

namespace App\Http\Controllers\Auth;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Identity\Services\TotpService;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Inertia\Inertia;
use Inertia\Response;

class MfaController extends Controller
{
    public function showChallenge(): Response|RedirectResponse
    {
        $user = auth()->user();
        if (! $user || ! $user->mfa_enabled) {
            return redirect('/account');
        }

        return Inertia::render('Auth/MfaChallenge');
    }

    public function verifyChallenge(Request $request, TotpService $totp): RedirectResponse
    {
        $data = $request->validate(['code' => ['required', 'string', 'size:6']]);
        $user = $request->user();
        $secret = $user->mfa_secret ? Crypt::decryptString($user->mfa_secret) : '';

        if ($secret === '' || ! $totp->verifyCode($secret, $data['code'])) {
            return back()->withErrors(['code' => 'Invalid authenticator code.']);
        }

        $request->session()->put('mfa_verified', true);
        AuditLogger::log('auth.mfa_verified', $user->id);

        return redirect()->intended($user->is_platform_admin ? '/admin' : '/account');
    }

    public function enable(Request $request, TotpService $totp): RedirectResponse
    {
        $user = $request->user();
        $secret = $totp->generateSecret();
        $user->update([
            'mfa_secret' => Crypt::encryptString($secret),
            'mfa_enabled' => true,
            'mfa_confirmed_at' => now(),
        ]);
        $request->session()->put('mfa_verified', true);
        AuditLogger::log('auth.mfa_enabled', $user->id);

        return back()->with('success', "MFA enabled. Save your authenticator secret: {$secret}");
    }

    public function disable(Request $request): RedirectResponse
    {
        $user = $request->user();
        $user->update([
            'mfa_secret' => null,
            'mfa_enabled' => false,
            'mfa_confirmed_at' => null,
        ]);
        $request->session()->forget('mfa_verified');
        AuditLogger::log('auth.mfa_disabled', $user->id);

        return back()->with('success', 'MFA disabled.');
    }
}
