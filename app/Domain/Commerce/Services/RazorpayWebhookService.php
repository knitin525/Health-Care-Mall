<?php

namespace App\Domain\Commerce\Services;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Commerce\Models\DownloadEntitlement;
use App\Domain\Commerce\Models\Order;
use Illuminate\Support\Facades\DB;

class RazorpayWebhookService
{
    public function verifySignature(string $rawPayload, ?string $signature, ?string $secret = null): bool
    {
        $webhookSecret = $secret ?? (string) config('services.razorpay.webhook_secret', env('RAZORPAY_WEBHOOK_SECRET', ''));
        if ($webhookSecret === '' || ! $signature) {
            return false;
        }
        $expected = hash_hmac('sha256', $rawPayload, $webhookSecret);
        return hash_equals($expected, $signature);
    }

    public function handleEvent(string $eventId, string $eventType, array $payload): array
    {
        $alreadyProcessed = DB::table('webhook_events')
            ->where('provider', 'razorpay')
            ->where('event_id', $eventId)
            ->exists();

        if ($alreadyProcessed) {
            return ['status' => 'duplicate_ignored'];
        }

        return DB::transaction(function () use ($eventId, $eventType, $payload) {
            $status = 'processed';

            if ($eventType === 'payment.captured' || $eventType === 'order.paid') {
                $paymentEntity = $payload['payload']['payment']['entity'] ?? [];
                $rzpOrderId = $paymentEntity['order_id'] ?? ($payload['payload']['order']['entity']['id'] ?? null);
                $rzpPaymentId = $paymentEntity['id'] ?? null;
                $amount = (int) ($paymentEntity['amount'] ?? 0);
                $currency = (string) ($paymentEntity['currency'] ?? 'INR');

                $order = $rzpOrderId ? Order::where('razorpay_order_id', $rzpOrderId)->with('lines')->first() : null;
                if (! $order || $order->total_paise !== $amount || strtoupper($order->currency) !== strtoupper($currency)) {
                    $status = 'failed';
                } elseif ($order->status !== 'paid') {
                    $order->update([
                        'status' => 'paid',
                        'razorpay_payment_id' => $rzpPaymentId,
                        'invoice_number' => $order->invoice_number ?? 'INV-'.now()->format('Ymd').'-'.$order->id,
                        'paid_at' => now(),
                    ]);

                    foreach ($order->lines as $line) {
                        DownloadEntitlement::firstOrCreate(
                            ['order_line_id' => $line->id, 'product_id' => $line->product_id],
                            ['user_id' => $order->user_id, 'access_state' => 'active', 'max_downloads' => 10]
                        );
                    }
                    AuditLogger::log('order.paid', $order->user_id, $order->tenant_id, 'order', $order->id);
                }
            } elseif ($eventType === 'payment.failed') {
                $rzpOrderId = $payload['payload']['payment']['entity']['order_id'] ?? null;
                $order = $rzpOrderId ? Order::where('razorpay_order_id', $rzpOrderId)->first() : null;
                if ($order && $order->status === 'pending') {
                    $order->update(['status' => 'failed']);
                    AuditLogger::log('order.failed', $order->user_id, $order->tenant_id, 'order', $order->id);
                }
            } elseif ($eventType === 'refund.processed') {
                $paymentId = $payload['payload']['refund']['entity']['payment_id'] ?? null;
                $order = $paymentId ? Order::where('razorpay_payment_id', $paymentId)->with('lines')->first() : null;
                if ($order) {
                    $order->update(['status' => 'refunded', 'refunded_at' => now()]);
                    DownloadEntitlement::whereIn('order_line_id', $order->lines->pluck('id'))
                        ->update(['access_state' => 'revoked']);
                    AuditLogger::log('order.refunded', $order->user_id, $order->tenant_id, 'order', $order->id);
                }
            } else {
                $status = 'ignored';
            }

            DB::table('webhook_events')->insert([
                'provider' => 'razorpay',
                'event_id' => $eventId,
                'event_type' => $eventType,
                'status' => $status,
                'payload' => json_encode($payload),
                'processed_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return ['status' => $status];
        });
    }
}
