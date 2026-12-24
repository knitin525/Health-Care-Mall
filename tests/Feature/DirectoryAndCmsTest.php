<?php

namespace Tests\Feature;

use App\Domain\Directory\Models\Listing;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DirectoryAndCmsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_legacy_html_redirects_and_draft_posts_stay_private(): void
    {
        $this->get('/index.html')->assertStatus(301)->assertRedirect('/');
        $this->get('/blog.html')->assertStatus(301)->assertRedirect('/resources');
        $this->get('/about.html')->assertStatus(301)->assertRedirect('/about');
        $this->get('/contact.html')->assertStatus(301)->assertRedirect('/contact');
        $this->get('/blog-single.html')->assertStatus(301)->assertRedirect('/resources');

        // Draft legacy article is not publicly accessible
        $this->get('/resources/understanding-common-medications-beginners-guide')->assertNotFound();

        // Published article and sitemap work
        $this->get('/resources/field-force-dcr-discipline-indian-pharma')->assertOk();
        $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8');
    }

    public function test_directory_enquiry_requires_consent_and_expired_badge_is_hidden(): void
    {
        $listing = Listing::where('slug', 'shivalik-formulations-chandigarh-demo')->firstOrFail();

        // Without consent -> 422
        $this->post("/companies/{$listing->slug}/enquiries", [
            'sender_name' => 'Rohan',
            'sender_email' => 'rohan@example.com',
            'business_purpose' => 'Interested in PCD franchise distributorship for Punjab.',
            'consent_given' => false,
        ])->assertSessionHasErrors('consent_given');

        // With consent -> stored
        $this->post("/companies/{$listing->slug}/enquiries", [
            'sender_name' => 'Rohan',
            'sender_email' => 'rohan@example.com',
            'business_purpose' => 'Interested in PCD franchise distributorship for Punjab.',
            'consent_given' => true,
        ])->assertRedirect();

        $this->assertDatabaseHas('enquiries', ['listing_id' => $listing->id, 'sender_email' => 'rohan@example.com']);

        // Expired badge
        $listing->update(['verified_expires_at' => now()->subDay()]);
        $this->assertFalse($listing->fresh()->hasActiveVerification());
    }
}
