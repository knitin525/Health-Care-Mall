<?php

namespace App\Domain\Audit\Services;

use App\Domain\Audit\Models\AuditEvent;
use Illuminate\Http\Request;

class AuditLogger
{
    public static function log(
        string $action,
        ?int $actorUserId = null,
        ?int $tenantId = null,
        ?string $subjectType = null,
        ?int $subjectId = null,
        array $metadata = [],
        ?Request $request = null,
    ): AuditEvent {
        $req = $request ?? request();

        return AuditEvent::create([
            'actor_user_id' => $actorUserId ?? auth()->id(),
            'tenant_id' => $tenantId,
            'action' => $action,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'request_id' => $req?->header('X-Request-Id'),
            'ip_address' => $req?->ip(),
            'metadata' => $metadata,
            'created_at' => now(),
        ]);
    }
}
