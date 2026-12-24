<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureMfaVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if ($user && $user->mfa_enabled && ! $request->session()->get('mfa_verified', false)) {
            return redirect('/mfa/challenge');
        }

        return $next($request);
    }
}
