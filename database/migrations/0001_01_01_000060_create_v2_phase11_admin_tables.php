<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('affiliate_report_rows', function (Blueprint $table) {
            $table->id();
            $table->foreignId('provider_id')->constrained('affiliate_providers')->cascadeOnDelete();
            $table->string('import_batch_id', 40);
            $table->string('external_row_key', 120);
            $table->date('report_date');
            $table->bigInteger('estimated_commission_paise')->default(0);
            $table->bigInteger('confirmed_commission_paise')->default(0);
            $table->string('payout_status', 20)->default('estimated'); // estimated|confirmed|reversed|paid
            $table->timestamps();

            $table->unique(['provider_id', 'external_row_key'], 'aff_report_unique_row');
        });

        Schema::create('physical_returns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('physical_order_id')->constrained('physical_orders')->cascadeOnDelete();
            $table->string('reason', 255);
            $table->string('status', 20)->default('requested'); // requested|inspected|refunded|rejected
            $table->string('qa_disposition', 30)->default('pending'); // pending|quarantine_destroy|restock_approved
            $table->unsignedBigInteger('refund_paise')->default(0);
            $table->foreignId('reviewed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('physical_returns');
        Schema::dropIfExists('affiliate_report_rows');
    }
};
