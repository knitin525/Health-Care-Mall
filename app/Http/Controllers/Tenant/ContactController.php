<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Pharma\Models\Contact;
use App\Domain\Pharma\Models\Import;
use App\Domain\Pharma\Models\Territory;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function index(Request $request): Response
    {
        $tenant = $this->tenantContext->tenant();
        $search = trim((string) $request->query('q', ''));

        $contacts = Contact::forTenant($tenant->id)
            ->with('territory:id,name,code')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('city', 'like', "%{$search}%")
                        ->orWhere('organization', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->paginate(25)
            ->withQueryString();

        $territories = Territory::forTenant($tenant->id)->orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('Tenant/Contacts', [
            'contacts' => $contacts,
            'territories' => $territories,
            'filters' => ['q' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'contact_type' => ['required', 'in:hcp,stockist,chemist,institution'],
            'specialty' => ['nullable', 'string', 'max:120'],
            'organization' => ['nullable', 'string', 'max:160'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:160'],
            'city' => ['nullable', 'string', 'max:80'],
            'territory_id' => ['nullable', 'integer'],
            'consent_email' => ['boolean'],
            'consent_messaging' => ['boolean'],
        ]);

        if (! empty($data['territory_id'])) {
            Territory::forTenant($tenant->id)->findOrFail($data['territory_id']);
        }

        $dedupeKey = strtolower(trim($data['name']).'|'.trim((string) ($data['city'] ?? '')));
        if (Contact::forTenant($tenant->id)->where('dedupe_key', $dedupeKey)->exists()) {
            return back()->with('error', 'A contact with this name and city already exists in your workspace.');
        }

        $contact = Contact::create([
            ...$data,
            'tenant_id' => $tenant->id,
            'dedupe_key' => $dedupeKey,
        ]);

        AuditLogger::log('contact.created', $actor->user_id, $tenant->id, 'contact', $contact->id);

        return back()->with('success', 'Contact saved.');
    }

    public function importCsv(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $data = $request->validate([
            'csv_text' => ['required', 'string', 'max:50000'],
            'dry_run' => ['boolean'],
        ]);

        $lines = preg_split('/\r\n|\r|\n/', trim($data['csv_text']));
        $errors = [];
        $validRows = [];

        foreach ($lines as $idx => $line) {
            if ($idx === 0 && str_contains(strtolower($line), 'name')) {
                continue;
            }
            $cols = str_getcsv($line);
            $name = trim((string) ($cols[0] ?? ''));
            $type = strtolower(trim((string) ($cols[1] ?? 'hcp')));
            $city = trim((string) ($cols[2] ?? ''));
            $specialty = trim((string) ($cols[3] ?? ''));

            if ($name === '' || ! in_array($type, ['hcp', 'stockist', 'chemist', 'institution'], true)) {
                $errors[] = ['row' => $idx + 1, 'message' => 'Invalid name or contact_type (use hcp|stockist|chemist|institution).'];
                continue;
            }
            $validRows[] = [
                'name' => $name,
                'contact_type' => $type,
                'city' => $city ?: null,
                'specialty' => $specialty ?: null,
                'dedupe_key' => strtolower($name.'|'.$city),
            ];
        }

        $dryRun = (bool) ($data['dry_run'] ?? false);

        if (! $dryRun && count($errors) === 0 && count($validRows) > 0) {
            DB::transaction(function () use ($tenant, $actor, $validRows, $lines) {
                $inserted = 0;
                foreach ($validRows as $row) {
                    if (! Contact::forTenant($tenant->id)->where('dedupe_key', $row['dedupe_key'])->exists()) {
                        Contact::create([...$row, 'tenant_id' => $tenant->id]);
                        $inserted++;
                    }
                }
                Import::create([
                    'tenant_id' => $tenant->id,
                    'actor_membership_id' => $actor->id,
                    'type' => 'contacts',
                    'file_key' => 'inline-csv',
                    'state' => 'committed',
                    'total_rows' => count($lines),
                    'valid_rows' => $inserted,
                    'error_rows' => 0,
                ]);
            });
            return back()->with('success', count($validRows).' contacts processed.');
        }

        return back()->with(
            count($errors) > 0 ? 'error' : 'success',
            count($errors) > 0
                ? 'Dry-run found '.count($errors).' invalid row(s). First: '.$errors[0]['message']
                : 'Dry-run passed: '.count($validRows).' valid contact(s) ready to import.'
        );
    }
}
