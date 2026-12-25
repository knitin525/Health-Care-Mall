<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('feature_flags', function (Blueprint $table) {
            $table->id();
            $table->string('key', 80)->unique();
            $table->boolean('is_enabled')->default(false);
            $table->string('description', 255)->nullable();
            $table->timestamps();
        });

        // Phase 04: HCM Affiliate
        Schema::create('affiliate_providers', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique(); // amazon_in, etc.
            $table->string('name', 120);
            $table->string('allowed_domain', 180);
            $table->string('tracking_id', 80)->nullable();
            $table->string('disclosure_text', 300);
            $table->boolean('is_enabled')->default(false);
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
        });

        Schema::create('affiliate_offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('provider_id')->constrained('affiliate_providers')->cascadeOnDelete();
            $table->string('slug', 140)->unique();
            $table->string('external_asin_or_id', 80);
            $table->string('category', 80);
            $table->string('title', 200);
            $table->text('editorial_summary');
            $table->string('special_url', 500);
            $table->string('image_url', 300)->nullable();
            $table->string('status', 20)->default('draft'); // draft|approved|disabled
            $table->timestamp('last_checked_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'category']);
        });

        Schema::create('affiliate_clicks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('offer_id')->constrained('affiliate_offers')->cascadeOnDelete();
            $table->string('placement', 80)->default('health_store');
            $table->string('ip_hash', 64)->nullable();
            $table->timestamp('clicked_at')->useCurrent();
        });

        // Phase 08 & 09: HCM Own Brands (Compliance, Inventory, FEFO, Recall)
        Schema::create('brands', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 100)->unique();
            $table->string('name', 160);
            $table->string('legal_owner', 180);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('physical_skus', function (Blueprint $table) {
            $table->id();
            $table->foreignId('brand_id')->constrained('brands')->cascadeOnDelete();
            $table->string('sku', 60)->unique();
            $table->string('slug', 140)->unique();
            $table->string('title', 200);
            $table->string('category', 60); // personal_care|nutraceutical|medical_device|otc
            $table->string('manufacturer_name', 180);
            $table->string('legal_seller_name', 180);
            $table->string('licence_number', 120)->nullable();
            $table->date('licence_expires_at')->nullable();
            $table->string('pack_size', 80);
            $table->text('ingredients_or_specs');
            $table->text('warnings');
            $table->unsignedBigInteger('mrp_paise');
            $table->unsignedBigInteger('sale_price_paise');
            $table->string('currency', 3)->default('INR');
            $table->string('compliance_status', 20)->default('draft'); // draft|submitted|approved|rejected|expired|blocked
            $table->foreignId('submitted_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('compliance_reviewer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
        });

        Schema::create('warehouses', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('name', 140);
            $table->string('city', 80);
            $table->string('state', 80);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('inventory_lots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('physical_sku_id')->constrained('physical_skus')->cascadeOnDelete();
            $table->foreignId('warehouse_id')->constrained('warehouses')->cascadeOnDelete();
            $table->string('batch_number', 80);
            $table->date('expires_on');
            $table->string('qa_status', 20)->default('quarantine'); // quarantine|released|recalled
            $table->unsignedInteger('qty_available')->default(0);
            $table->unsignedInteger('qty_reserved')->default(0);
            $table->timestamps();

            $table->unique(['physical_sku_id', 'warehouse_id', 'batch_number'], 'inv_lot_unique');
            $table->index(['physical_sku_id', 'qa_status', 'expires_on']);
        });

        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inventory_lot_id')->constrained('inventory_lots')->cascadeOnDelete();
            $table->string('movement_type', 30); // received|released|reserved|allocated|shipped|recalled
            $table->integer('quantity_delta');
            $table->string('reference_type', 60)->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('physical_orders', function (Blueprint $table) {
            $table->id();
            $table->string('public_id', 26)->unique();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('physical_sku_id')->constrained('physical_skus');
            $table->foreignId('inventory_lot_id')->nullable()->constrained('inventory_lots')->nullOnDelete();
            $table->unsignedInteger('quantity')->default(1);
            $table->unsignedBigInteger('total_paise');
            $table->string('currency', 3)->default('INR');
            $table->string('shipping_city', 80);
            $table->string('shipping_pincode', 12);
            $table->string('status', 30)->default('reserved'); // reserved|allocated|dispatched|cancelled|recall_frozen
            $table->timestamp('reserved_until')->nullable();
            $table->timestamps();
        });

        Schema::create('recall_cases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('physical_sku_id')->constrained('physical_skus')->cascadeOnDelete();
            $table->foreignId('inventory_lot_id')->nullable()->constrained('inventory_lots')->nullOnDelete();
            $table->text('reason');
            $table->string('status', 20)->default('active'); // active|closed
            $table->foreignId('initiated_by_user_id')->constrained('users');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recall_cases');
        Schema::dropIfExists('physical_orders');
        Schema::dropIfExists('inventory_movements');
        Schema::dropIfExists('inventory_lots');
        Schema::dropIfExists('warehouses');
        Schema::dropIfExists('physical_skus');
        Schema::dropIfExists('brands');
        Schema::dropIfExists('affiliate_clicks');
        Schema::dropIfExists('affiliate_offers');
        Schema::dropIfExists('affiliate_providers');
        Schema::dropIfExists('feature_flags');
    }
};
