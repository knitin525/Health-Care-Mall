<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('public_id', 26)->unique();
            $table->string('slug', 120)->unique();
            $table->string('category', 60);
            $table->string('title', 180);
            $table->string('summary', 300);
            $table->text('description')->nullable();
            $table->unsignedBigInteger('price_paise');
            $table->string('currency', 3)->default('INR');
            $table->string('license_name', 120)->default('Single-Company Commercial License');
            $table->string('rights_evidence', 255)->nullable();
            $table->string('status', 20)->default('draft'); // draft|review|published|archived
            $table->string('preview_url', 255)->nullable();
            $table->string('version_label', 30)->default('1.0');
            $table->string('file_key', 255)->nullable();
            $table->string('file_checksum', 64)->nullable();
            $table->unsignedBigInteger('file_size_bytes')->nullable();
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('public_id', 26)->unique();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('tenant_id')->nullable()->constrained('tenants')->nullOnDelete();
            $table->string('status', 20)->default('pending'); // pending|paid|failed|refunded
            $table->unsignedBigInteger('subtotal_paise');
            $table->unsignedBigInteger('tax_paise')->default(0);
            $table->unsignedBigInteger('total_paise');
            $table->string('currency', 3)->default('INR');
            $table->string('razorpay_order_id', 120)->nullable()->unique();
            $table->string('razorpay_payment_id', 120)->nullable()->unique();
            $table->string('invoice_number', 60)->nullable()->unique();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('refunded_at')->nullable();
            $table->timestamps();
        });

        Schema::create('order_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products');
            $table->string('title_snapshot', 180);
            $table->string('license_snapshot', 120);
            $table->string('version_snapshot', 30);
            $table->unsignedBigInteger('unit_price_paise');
            $table->unsignedInteger('quantity')->default(1);
            $table->timestamps();
        });

        Schema::create('download_entitlements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_line_id')->constrained('order_lines')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products');
            $table->string('access_state', 20)->default('active'); // active|revoked
            $table->unsignedInteger('download_count')->default(0);
            $table->unsignedInteger('max_downloads')->default(10);
            $table->timestamp('last_downloaded_at')->nullable();
            $table->timestamps();

            $table->unique(['order_line_id', 'product_id']);
        });

        Schema::create('listings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('slug', 120)->unique();
            $table->string('company_name', 180);
            $table->string('category', 80); // pcd_franchise|third_party_mfg|distributor|service_supplier
            $table->string('city', 80);
            $table->string('state', 80);
            $table->string('website', 255)->nullable();
            $table->string('business_email', 160);
            $table->string('business_phone', 30)->nullable();
            $table->text('description');
            $table->string('tier', 20)->default('basic'); // basic|verified|featured
            $table->string('status', 30)->default('pending_review'); // draft|pending_review|approved|rejected|suspended
            $table->boolean('is_sponsored')->default(false);
            $table->string('verified_scope', 255)->nullable();
            $table->timestamp('verified_expires_at')->nullable();
            $table->foreignId('verified_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('verification_notes')->nullable();
            $table->string('private_doc_key', 255)->nullable();
            $table->timestamps();

            $table->index(['status', 'category', 'tier']);
        });

        Schema::create('enquiries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('listing_id')->constrained('listings')->cascadeOnDelete();
            $table->foreignId('sender_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('sender_name', 120);
            $table->string('sender_email', 160);
            $table->string('sender_company', 160)->nullable();
            $table->text('business_purpose');
            $table->boolean('consent_given')->default(false);
            $table->string('status', 20)->default('new'); // new|contacted|closed|spam
            $table->string('ip_hash', 64)->nullable();
            $table->timestamps();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 80)->unique();
            $table->string('name', 120);
            $table->string('description', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 160)->unique();
            $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('author_name', 120);
            $table->string('reviewer_name', 120)->nullable();
            $table->string('title', 200);
            $table->string('excerpt', 400);
            $table->longText('body')->nullable();
            $table->string('featured_image', 255)->nullable();
            $table->unsignedInteger('read_minutes')->default(5);
            $table->string('status', 20)->default('draft'); // draft|review|published|archived
            $table->string('source_url', 255)->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamp('last_reviewed_at')->nullable();
            $table->boolean('is_legacy_migrated')->default(false);
            $table->timestamps();
        });

        Schema::create('redirects', function (Blueprint $table) {
            $table->id();
            $table->string('from_path', 255)->unique();
            $table->string('to_path', 255);
            $table->unsignedSmallInteger('status_code')->default(301);
            $table->timestamps();
        });

        Schema::create('demo_leads', function (Blueprint $table) {
            $table->id();
            $table->string('type', 20); // demo|contact|newsletter
            $table->string('name', 120)->nullable();
            $table->string('email', 160);
            $table->string('company', 160)->nullable();
            $table->string('subject', 160)->nullable();
            $table->text('message')->nullable();
            $table->boolean('consent_given')->default(false);
            $table->timestamp('consent_at')->nullable();
            $table->timestamp('unsubscribed_at')->nullable();
            $table->string('status', 20)->default('new');
            $table->timestamps();
        });

        Schema::create('audit_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('tenant_id')->nullable()->constrained('tenants')->nullOnDelete();
            $table->string('action', 100);
            $table->string('subject_type', 80)->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('request_id', 64)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->json('metadata')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['tenant_id', 'created_at']);
            $table->index(['action', 'created_at']);
        });

        Schema::create('webhook_events', function (Blueprint $table) {
            $table->id();
            $table->string('provider', 40);
            $table->string('event_id', 120);
            $table->string('event_type', 80);
            $table->string('status', 20)->default('processed'); // processed|ignored|failed
            $table->json('payload');
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();

            $table->unique(['provider', 'event_id']);
        });

        Schema::create('privacy_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('email', 160);
            $table->string('request_type', 20); // access|correction|deletion
            $table->text('details')->nullable();
            $table->string('status', 20)->default('open'); // open|in_progress|completed
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('privacy_requests');
        Schema::dropIfExists('webhook_events');
        Schema::dropIfExists('audit_events');
        Schema::dropIfExists('demo_leads');
        Schema::dropIfExists('redirects');
        Schema::dropIfExists('posts');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('enquiries');
        Schema::dropIfExists('listings');
        Schema::dropIfExists('download_entitlements');
        Schema::dropIfExists('order_lines');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('products');
    }
};
