<?php

namespace Tests\Feature;

use App\Domain\Commerce\Models\DownloadEntitlement;
use App\Domain\Commerce\Models\Order;
use App\Domain\Commerce\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommerceWebhookTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        config(['services.razorpay.webhook_secret' => 'test_webhook_secret_123']);
    }

    public function test_razorpay_webhook_verification_entitlement_and_refund_revocation(): void
    {
        $buyer = User::where('email', 'owner@chandigarhpharma.demo')->firstOrFail();
        $otherUser = User::where('email', 'owner@apexmedtech.demo')->firstOrFail();
        $product = Product::where('status', 'published')->firstOrFail();

        $this->actingAs($buyer)->post('/checkout/orders', ['product_id' => $product->id])->assertRedirect('/account');
        $order = Order::firstOrFail();
        $this->assertSame('pending', $order->status);

        // 1. Invalid signature rejected
        $badPayload = json_encode(['event' => 'payment.captured']);
        $this->postJson('/webhooks/razorpay', json_decode($badPayload, true), [
            'X-Razorpay-Signature' => 'invalid_sig',
        ])->assertStatus(401);

        // 2. Mismatched amount rejected (422)
        $mismatchBody = json_encode([
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_mismatch_1',
                        'order_id' => $order->razorpay_order_id,
                        'amount' => 100,
                        'currency' => 'INR',
                    ],
                ],
            ],
        ]);
        $mismatchSig = hash_hmac('sha256', $mismatchBody, 'test_webhook_secret_123');
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $mismatchSig,
            'HTTP_X_RAZORPAY_EVENT_ID' => 'evt_mismatch_1',
            'CONTENT_TYPE' => 'application/json',
        ], $mismatchBody)->assertStatus(422);
        $this->assertSame('pending', $order->fresh()->status);

        // 3. Valid payment.captured grants entitlement
        $validBody = json_encode([
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_valid_1',
                        'order_id' => $order->razorpay_order_id,
                        'amount' => $order->total_paise,
                        'currency' => 'INR',
                    ],
                ],
            ],
        ]);
        $validSig = hash_hmac('sha256', $validBody, 'test_webhook_secret_123');
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $validSig,
            'HTTP_X_RAZORPAY_EVENT_ID' => 'evt_paid_1',
            'CONTENT_TYPE' => 'application/json',
        ], $validBody)->assertOk();

        $this->assertSame('paid', $order->fresh()->status);
        $entitlement = DownloadEntitlement::where('user_id', $buyer->id)->firstOrFail();

        // 4. Duplicate webhook idempotently ignored
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $validSig,
            'HTTP_X_RAZORPAY_EVENT_ID' => 'evt_paid_1',
            'CONTENT_TYPE' => 'application/json',
        ], $validBody)->assertOk()->assertJson(['status' => 'duplicate_ignored']);

        // 5. Other user cannot download buyer's entitlement
        $this->actingAs($otherUser)->get("/account/downloads/{$entitlement->id}")->assertNotFound();

        // 6. Buyer gets signed URL and downloads
        $dlRes = $this->actingAs($buyer)->getJson("/account/downloads/{$entitlement->id}");
        $dlRes->assertOk();
        $signedUrl = $dlRes->json('url');
        $this->actingAs($buyer)->get($signedUrl)->assertOk();
        $this->assertSame(1, $entitlement->fresh()->download_count);

        // 7. Refund revokes entitlement
        $refundBody = json_encode([
            'event' => 'refund.processed',
            'payload' => ['refund' => ['entity' => ['payment_id' => 'pay_valid_1']]],
        ]);
        $refundSig = hash_hmac('sha256', $refundBody, 'test_webhook_secret_123');
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $refundSig,
            'HTTP_X_RAZORPAY_EVENT_ID' => 'evt_refund_1',
            'CONTENT_TYPE' => 'application/json',
        ], $refundBody)->assertOk();

        $this->assertSame('refunded', $order->fresh()->status);
        $this->assertSame('revoked', $entitlement->fresh()->access_state);
        $this->actingAs($buyer)->get($signedUrl)->assertForbidden();
    }
}
