<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('territories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('name', 120);
            $table->string('code', 40);
            $table->foreignId('parent_id')->nullable()->constrained('territories')->nullOnDelete();
            $table->timestamps();

            $table->unique(['tenant_id', 'code']);
            $table->index(['tenant_id', 'name']);
        });

        Schema::create('territory_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('membership_id')->constrained('memberships')->cascadeOnDelete();
            $table->foreignId('territory_id')->constrained('territories')->cascadeOnDelete();
            $table->date('starts_on');
            $table->date('ends_on')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'membership_id']);
        });

        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('public_id', 26)->unique();
            $table->foreignId('territory_id')->nullable()->constrained('territories')->nullOnDelete();
            $table->string('name', 160);
            $table->string('contact_type', 30)->default('hcp'); // hcp|stockist|chemist|institution
            $table->string('specialty', 120)->nullable();
            $table->string('organization', 160)->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('email', 160)->nullable();
            $table->string('city', 80)->nullable();
            $table->boolean('consent_email')->default(false);
            $table->boolean('consent_messaging')->default(false);
            $table->string('dedupe_key', 180)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['tenant_id', 'dedupe_key']);
            $table->index(['tenant_id', 'territory_id', 'is_active']);
        });

        Schema::create('product_masters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('sku', 60);
            $table->string('name', 160);
            $table->string('category', 80)->nullable();
            $table->string('approved_material_ref', 120)->nullable();
            $table->string('approved_material_version', 40)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['tenant_id', 'sku']);
        });

        Schema::create('tour_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('membership_id')->constrained('memberships')->cascadeOnDelete();
            $table->date('plan_date');
            $table->string('status', 20)->default('draft'); // draft|submitted|approved|returned
            $table->unsignedInteger('version')->default(1);
            $table->text('return_reason')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by_membership_id')->nullable()->constrained('memberships')->nullOnDelete();
            $table->timestamps();

            $table->unique(['tenant_id', 'membership_id', 'plan_date', 'version'], 'tour_plans_unique_ver');
            $table->index(['tenant_id', 'status', 'plan_date']);
        });

        Schema::create('tour_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('tour_plan_id')->constrained('tour_plans')->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->cascadeOnDelete();
            $table->unsignedInteger('sequence')->default(1);
            $table->string('purpose', 160);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'tour_plan_id']);
        });

        Schema::create('dcrs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('membership_id')->constrained('memberships')->cascadeOnDelete();
            $table->date('report_date');
            $table->string('status', 20)->default('draft'); // draft|submitted|approved|returned
            $table->unsignedInteger('version')->default(1);
            $table->text('return_reason')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by_membership_id')->nullable()->constrained('memberships')->nullOnDelete();
            $table->timestamps();

            $table->unique(['tenant_id', 'membership_id', 'report_date', 'version'], 'dcrs_unique_ver');
            $table->index(['tenant_id', 'status', 'report_date']);
        });

        Schema::create('call_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('dcr_id')->constrained('dcrs')->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->cascadeOnDelete();
            $table->foreignId('tour_item_id')->nullable()->constrained('tour_items')->nullOnDelete();
            $table->timestamp('occurred_at');
            $table->string('visit_purpose', 160);
            $table->foreignId('product_master_id')->nullable()->constrained('product_masters')->nullOnDelete();
            $table->string('approved_material_ref', 120)->nullable();
            $table->string('outcome', 200);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'dcr_id']);
        });

        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('membership_id')->constrained('memberships')->cascadeOnDelete();
            $table->date('expense_date');
            $table->string('category', 60); // travel|allowance|stay|meeting|other
            $table->unsignedBigInteger('amount_paise');
            $table->string('currency', 3)->default('INR');
            $table->string('description', 255)->nullable();
            $table->string('status', 20)->default('draft'); // draft|submitted|approved|returned|settled
            $table->text('return_reason')->nullable();
            $table->string('duplicate_hash', 64)->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by_membership_id')->nullable()->constrained('memberships')->nullOnDelete();
            $table->timestamp('settled_at')->nullable();
            $table->foreignId('settled_by_membership_id')->nullable()->constrained('memberships')->nullOnDelete();
            $table->string('settlement_reference', 120)->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'status', 'expense_date']);
            $table->index(['tenant_id', 'duplicate_hash']);
        });

        Schema::create('expense_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('expense_id')->constrained('expenses')->cascadeOnDelete();
            $table->string('storage_key', 255);
            $table->string('original_name', 180);
            $table->string('mime_type', 80);
            $table->unsignedBigInteger('size_bytes');
            $table->string('sha256_digest', 64);
            $table->string('scan_state', 20)->default('pending');
            $table->timestamps();

            $table->index(['tenant_id', 'expense_id']);
        });

        Schema::create('approvals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('subject_type', 60); // dcr|tour_plan|expense
            $table->unsignedBigInteger('subject_id');
            $table->string('step', 40);
            $table->foreignId('actor_membership_id')->constrained('memberships')->cascadeOnDelete();
            $table->string('action', 30); // submitted|approved|returned|settled|revised
            $table->text('reason')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['tenant_id', 'subject_type', 'subject_id']);
        });

        Schema::create('targets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('period_ym', 7); // YYYY-MM
            $table->foreignId('territory_id')->nullable()->constrained('territories')->nullOnDelete();
            $table->foreignId('membership_id')->nullable()->constrained('memberships')->nullOnDelete();
            $table->string('metric', 40)->default('revenue_paise'); // revenue_paise|calls
            $table->unsignedBigInteger('target_value');
            $table->timestamps();

            $table->index(['tenant_id', 'period_ym']);
        });

        Schema::create('imports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('actor_membership_id')->constrained('memberships')->cascadeOnDelete();
            $table->string('type', 30); // contacts|targets|sales
            $table->string('file_key', 255);
            $table->string('state', 20)->default('validated'); // validated|committed|failed
            $table->unsignedInteger('total_rows')->default(0);
            $table->unsignedInteger('valid_rows')->default(0);
            $table->unsignedInteger('error_rows')->default(0);
            $table->json('errors')->nullable();
            $table->timestamps();
        });

        Schema::create('sales_aggregates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('period_ym', 7);
            $table->foreignId('territory_id')->nullable()->constrained('territories')->nullOnDelete();
            $table->foreignId('membership_id')->nullable()->constrained('memberships')->nullOnDelete();
            $table->unsignedBigInteger('actual_value');
            $table->foreignId('import_id')->nullable()->constrained('imports')->nullOnDelete();
            $table->timestamps();

            $table->index(['tenant_id', 'period_ym']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales_aggregates');
        Schema::dropIfExists('imports');
        Schema::dropIfExists('targets');
        Schema::dropIfExists('approvals');
        Schema::dropIfExists('expense_files');
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('call_entries');
        Schema::dropIfExists('dcrs');
        Schema::dropIfExists('tour_items');
        Schema::dropIfExists('tour_plans');
        Schema::dropIfExists('product_masters');
        Schema::dropIfExists('contacts');
        Schema::dropIfExists('territory_assignments');
        Schema::dropIfExists('territories');
    }
};
