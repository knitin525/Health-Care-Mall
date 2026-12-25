<?php

namespace App\Http\Controllers\Auth;

use App\Domain\Audit\Services\AuditLogger;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        $user = Auth::user();
        if ($user->status !== 'active') {
            Auth::logout();
            throw ValidationException::withMessages([
                'email' => 'Your account is suspended.',
            ]);
        }

        $request->session()->regenerate();
        AuditLogger::log('auth.login', $user->id, null, 'user', $user->id);

        if ($user->is_platform_admin) {
            return redirect()->intended('/admin');
        }

        // Prevent non-admin users from being bounced to a stale intended /admin URL (403)
        $intended = (string) $request->session()->get('url.intended', '');
        if ($intended !== '' && str_contains(parse_url($intended, PHP_URL_PATH) ?: '', '/admin')) {
            $request->session()->forget('url.intended');
        }

        $firstMembership = $user->activeMemberships()->with('tenant')->first();
        if ($firstMembership && $firstMembership->tenant->status !== 'suspended') {
            return redirect()->intended('/app/'.$firstMembership->tenant->slug);
        }

        return redirect()->intended('/account');
    }

    public function showRegister(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function register(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'status' => 'active',
        ]);

        Auth::login($user);
        $request->session()->regenerate();
        AuditLogger::log('auth.register', $user->id, null, 'user', $user->id);

        return redirect('/account')->with('success', 'Account created successfully.');
    }

    public function logout(Request $request): RedirectResponse
    {
        $userId = Auth::id();
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($userId) {
            AuditLogger::log('auth.logout', $userId);
        }

        return redirect('/');
    }
}
