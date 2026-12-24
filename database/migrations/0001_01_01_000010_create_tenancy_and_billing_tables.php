<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('public_id', 26)->nullable()->unique()->after('id');
            $table->string('status', 20)->default('active')->after('password');
            $table->boolean('is_platform_admin')->default(false)->after('status');
            $table->string('platform_role', 40)->nullable()->after('is_platform_admin');
            $table->boolean('mfa_enabled')->default(false)->after('platform_role');
        });

        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('code', 60)->unique();
            $table->string('name', 120);
            $table->string('billing_interval', 20)->default('monthly'); // monthly|annual
            $table->unsignedBigInteger('price_paise');
            $table->string('currency', 3)->default('INR');
            $table->unsignedInteger('seat_limit')->default(5);
            $table->json('features')->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('tenants', function (Blueprint $table) {
            $table->id();
            $table->string('public_id', 26)->unique();
            $table->string('slug', 80)->unique();
            $table->string('legal_name', 180);
            $table->string('status', 20)->default('trial'); // trial|active|suspended
            $table->string('timezone', 60)->default('Asia/Kolkata');
            $table->string('gstin', 20)->nullable();
            $table->timestamps();
        });

        Schema::create('memberships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('role', 30); // owner|manager|mr|finance|analyst
            $table->foreignId('manager_membership_id')->nullable()->constrained('memberships')->nullOnDelete();
            $table->string('status', 20)->default('active'); // active|invited|suspended
            $table->timestamp('invited_at')->nullable();
            $table->timestamp('joined_at')->nullable();
            $table->timestamps();

            $table->unique(['tenant_id', 'user_id']);
            $table->index(['tenant_id', 'role', 'status']);
        });

        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('plan_id')->constrained('plans');
            $table->string('provider', 30)->default('manual'); // razorpay|manual
            $table->string('provider_subscription_id', 120)->nullable()->unique();
            $table->string('status', 30)->default('trialing'); // trialing|active|past_due|cancelled|expired
            $table->timestamp('current_period_starts_at')->nullable();
            $table->timestamp('current_period_ends_at')->nullable();
            $table->timestamp('cancel_at')->nullable();
            $table->unsignedInteger('seat_limit_override')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
        Schema::dropIfExists('memberships');
        Schema::dropIfExists('tenants');
        Schema::dropIfExists('plans');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['public_id', 'status', 'is_platform_admin', 'platform_role', 'mfa_enabled']);
        });
    }
};
