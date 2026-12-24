<?php

namespace App\Domain\Tenancy\Services;

use App\Domain\Tenancy\Models\Membership;
use App\Domain\Tenancy\Models\Tenant;

class TenantContext
{
    private ?Tenant $tenant = null;
    private ?Membership $membership = null;

    public function set(Tenant $tenant, ?Membership $membership = null): void
    {
        $this->tenant = $tenant;
        $this->membership = $membership;
    }

    public function clear(): void
    {
        $this->tenant = null;
        $this->membership = null;
    }

    public function tenant(): ?Tenant
    {
        return $this->tenant;
    }

    public function tenantId(): ?int
    {
        return $this->tenant?->id;
    }

    public function membership(): ?Membership
    {
        return $this->membership;
    }

    public function hasTenant(): bool
    {
        return $this->tenant !== null;
    }
}
