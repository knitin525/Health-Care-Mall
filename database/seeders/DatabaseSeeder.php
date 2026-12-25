<?php

namespace Database\Seeders;

use App\Domain\Billing\Models\Plan;
use App\Domain\Billing\Models\Subscription;
use App\Domain\Tenancy\Models\Membership;
use App\Domain\Tenancy\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 0. V2 Feature Flags (disabled/sandbox by default until owner clearance)
        \App\Domain\Support\FeatureFlag::set('affiliate_channel', false, 'HCM Affiliate Health Store channel');
        \App\Domain\Support\FeatureFlag::set('own_brands_checkout', false, 'HCM Own Brands physical checkout');

        // 1. Seed illustrative SaaS Plans
        $starter = Plan::updateOrCreate(
            ['code' => 'automation-starter-monthly'],
            [
                'name' => 'Automation Starter',
                'billing_interval' => 'monthly',
                'price_paise' => 99900,
                'currency' => 'INR',
                'seat_limit' => 5,
                'features' => ['dcr', 'tour_plans', 'contacts'],
                'version' => 1,
                'is_active' => true,
            ]
        );

        $growth = Plan::updateOrCreate(
            ['code' => 'automation-growth-monthly'],
            [
                'name' => 'Automation Growth',
                'billing_interval' => 'monthly',
                'price_paise' => 299900,
                'currency' => 'INR',
                'seat_limit' => 20,
                'features' => ['dcr', 'tour_plans', 'contacts', 'expenses', 'targets', 'reports'],
                'version' => 1,
                'is_active' => true,
            ]
        );

        Plan::updateOrCreate(
            ['code' => 'automation-pro-monthly'],
            [
                'name' => 'Automation Pro',
                'billing_interval' => 'monthly',
                'price_paise' => 599900,
                'currency' => 'INR',
                'seat_limit' => 50,
                'features' => ['dcr', 'tour_plans', 'contacts', 'expenses', 'targets', 'reports', 'csv_exports', 'onboarding_support'],
                'version' => 1,
                'is_active' => true,
            ]
        );

        // 2. Seed Legacy Redirects
        $redirects = [
            ['/index.html', '/', 301],
            ['/blog.html', '/resources', 301],
            ['/about.html', '/about', 301],
            ['/contact.html', '/contact', 301],
            ['/blog-single.html', '/resources', 301],
        ];
        foreach ($redirects as [$from, $to, $code]) {
            DB::table('redirects')->updateOrInsert(
                ['from_path' => $from],
                ['to_path' => $to, 'status_code' => $code, 'created_at' => now(), 'updated_at' => now()]
            );
        }

        // 3. Seed Resource Categories & Legacy Draft Posts (never fabricated)
        $categories = [
            ['slug' => 'medicines', 'name' => 'Medicines', 'description' => 'Educational guides on common drug classes and safe usage.'],
            ['slug' => 'wellness', 'name' => 'Wellness', 'description' => 'Preventive health, nutrition, and lifestyle strategies.'],
            ['slug' => 'health-tips', 'name' => 'Health Tips', 'description' => 'Practical daily guidance for healthier living.'],
            ['slug' => 'pharma-news', 'name' => 'Pharma News', 'description' => 'Industry trends, operations, and regulatory updates.'],
        ];
        $catMap = [];
        foreach ($categories as $cat) {
            DB::table('categories')->updateOrInsert(
                ['slug' => $cat['slug']],
                ['name' => $cat['name'], 'description' => $cat['description'], 'created_at' => now(), 'updated_at' => now()]
            );
            $catMap[$cat['slug']] = DB::table('categories')->where('slug', $cat['slug'])->value('id');
        }

        $legacyPosts = [
            [
                'slug' => 'understanding-common-medications-beginners-guide',
                'category_id' => $catMap['medicines'],
                'title' => "Understanding Common Medications: A Beginner's Guide",
                'excerpt' => 'Navigating the world of prescriptions can be overwhelming. We break down the basics of common drug classes.',
                'read_minutes' => 5,
                'status' => 'draft',
            ],
            [
                'slug' => '10-natural-ways-boost-immune-system',
                'category_id' => $catMap['wellness'],
                'title' => '10 Natural Ways to Boost Your Immune System',
                'excerpt' => "Simple lifestyle changes that can significantly strengthen your body's natural defenses.",
                'read_minutes' => 4,
                'status' => 'draft',
            ],
            [
                'slug' => 'future-of-pharmaceuticals-trends-2026',
                'category_id' => $catMap['pharma-news'],
                'title' => 'The Future of Pharmaceuticals: Trends to Watch in 2026',
                'excerpt' => 'From AI-driven drug discovery to personalized medicine, explore what the future holds for healthcare.',
                'read_minutes' => 8,
                'status' => 'draft',
            ],
            [
                'slug' => 'managing-stress-tips-healthier-mind',
                'category_id' => $catMap['health-tips'],
                'title' => 'Managing Stress: Tips for a Healthier Mind',
                'excerpt' => 'Practical strategies to reduce daily anxiety and improve your overall mental well-being.',
                'read_minutes' => 6,
                'status' => 'draft',
            ],
            [
                'slug' => 'generic-vs-brand-name-medicines-difference',
                'category_id' => $catMap['medicines'],
                'title' => "Generic vs Brand Name Medicines: What's the Difference?",
                'excerpt' => 'Is the cheaper option just as effective? We compare clinical outcomes and manufacturing standards.',
                'read_minutes' => 5,
                'status' => 'draft',
            ],
            [
                'slug' => 'role-of-nutrition-medication-effectiveness',
                'category_id' => $catMap['wellness'],
                'title' => 'The Role of Nutrition in Medication Effectiveness',
                'excerpt' => 'Learn how your diet can influence how well your body absorbs and processes different medications.',
                'read_minutes' => 7,
                'status' => 'draft',
            ],
        ];
        foreach ($legacyPosts as $post) {
            DB::table('posts')->updateOrInsert(
                ['slug' => $post['slug']],
                [
                    'category_id' => $post['category_id'],
                    'author_name' => 'Mr. Nishant Sharma',
                    'title' => $post['title'],
                    'excerpt' => $post['excerpt'],
                    'body' => null,
                    'read_minutes' => $post['read_minutes'],
                    'status' => $post['status'],
                    'is_legacy_migrated' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }

        // Published B2B guide for Resources
        DB::table('posts')->updateOrInsert(
            ['slug' => 'field-force-dcr-discipline-indian-pharma'],
            [
                'category_id' => $catMap['pharma-news'],
                'author_name' => 'Mr. Nishant Sharma',
                'reviewer_name' => 'Editorial Compliance Desk',
                'title' => 'Why Daily Call Report (DCR) Discipline Matters for Growing Pharma Teams',
                'excerpt' => 'Moving regional pharma teams from fragmented WhatsApp and Excel logs to structured daily reporting and territory visibility.',
                'body' => "Regional pharmaceutical marketing companies with 5 to 50 field representatives often lose hours each week reconciling WhatsApp messages and spreadsheets.\n\nA structured Daily Call Report (DCR) paired with a monthly Tour Plan and transparent expense approvals gives owners daily visibility without micromanagement, while helping medical representatives spend more time in the field.",
                'read_minutes' => 4,
                'status' => 'published',
                'published_at' => now(),
                'last_reviewed_at' => now(),
                'is_legacy_migrated' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        // 4. Platform Admin & Two Demo Tenants
        $admin = User::updateOrCreate(
            ['email' => 'admin@healthcaremall.in'],
            [
                'name' => 'Platform Admin',
                'password' => Hash::make('AdminDemo#2026'),
                'email_verified_at' => now(),
                'status' => 'active',
                'is_platform_admin' => true,
                'platform_role' => 'super_admin',
            ]
        );

        $tenantA = Tenant::updateOrCreate(
            ['slug' => 'chandigarh-pharma'],
            ['legal_name' => 'Chandigarh Lifesciences Pvt. Ltd. (Demo)', 'status' => 'active', 'timezone' => 'Asia/Kolkata']
        );
        Subscription::updateOrCreate(
            ['tenant_id' => $tenantA->id, 'plan_id' => $growth->id],
            ['provider' => 'manual', 'status' => 'active', 'current_period_starts_at' => now(), 'current_period_ends_at' => now()->addMonth()]
        );

        $tenantB = Tenant::updateOrCreate(
            ['slug' => 'apex-medtech'],
            ['legal_name' => 'Apex MedTech Formulations (Demo)', 'status' => 'active', 'timezone' => 'Asia/Kolkata']
        );
        Subscription::updateOrCreate(
            ['tenant_id' => $tenantB->id, 'plan_id' => $starter->id],
            ['provider' => 'manual', 'status' => 'trialing', 'current_period_starts_at' => now(), 'current_period_ends_at' => now()->addDays(14)]
        );

        $ownerA = User::updateOrCreate(
            ['email' => 'owner@chandigarhpharma.demo'],
            ['name' => 'Rajesh Verma (Owner)', 'password' => Hash::make('DemoPass#2026'), 'email_verified_at' => now(), 'status' => 'active']
        );
        $managerA = User::updateOrCreate(
            ['email' => 'manager@chandigarhpharma.demo'],
            ['name' => 'Priya Nair (Sales Manager)', 'password' => Hash::make('DemoPass#2026'), 'email_verified_at' => now(), 'status' => 'active']
        );
        $mrA = User::updateOrCreate(
            ['email' => 'mr@chandigarhpharma.demo'],
            ['name' => 'Amit Kumar (MR)', 'password' => Hash::make('DemoPass#2026'), 'email_verified_at' => now(), 'status' => 'active']
        );
        $financeA = User::updateOrCreate(
            ['email' => 'finance@chandigarhpharma.demo'],
            ['name' => 'Sunita Mehta (Finance)', 'password' => Hash::make('DemoPass#2026'), 'email_verified_at' => now(), 'status' => 'active']
        );

        $mOwnerA = Membership::updateOrCreate(['tenant_id' => $tenantA->id, 'user_id' => $ownerA->id], ['role' => 'owner', 'status' => 'active', 'joined_at' => now()]);
        $mManagerA = Membership::updateOrCreate(['tenant_id' => $tenantA->id, 'user_id' => $managerA->id], ['role' => 'manager', 'manager_membership_id' => $mOwnerA->id, 'status' => 'active', 'joined_at' => now()]);
        $mMrA = Membership::updateOrCreate(['tenant_id' => $tenantA->id, 'user_id' => $mrA->id], ['role' => 'mr', 'manager_membership_id' => $mManagerA->id, 'status' => 'active', 'joined_at' => now()]);
        Membership::updateOrCreate(['tenant_id' => $tenantA->id, 'user_id' => $financeA->id], ['role' => 'finance', 'manager_membership_id' => $mOwnerA->id, 'status' => 'active', 'joined_at' => now()]);

        $ownerB = User::updateOrCreate(
            ['email' => 'owner@apexmedtech.demo'],
            ['name' => 'Vikram Singh (Apex Owner)', 'password' => Hash::make('DemoPass#2026'), 'email_verified_at' => now(), 'status' => 'active']
        );
        Membership::updateOrCreate(['tenant_id' => $tenantB->id, 'user_id' => $ownerB->id], ['role' => 'owner', 'status' => 'active', 'joined_at' => now()]);

        // 5. Seed Synthetic Marketplace Products & Directory Listings
        $products = [
            [
                'slug' => 'pharma-dcr-tour-plan-excel-kit',
                'category' => 'Reporting Templates',
                'title' => 'Pharma DCR & Monthly Tour Plan Spreadsheet Kit',
                'summary' => 'Ready-to-use Excel/Google Sheets template for 5–50 MR teams with territory summary tabs.',
                'price_paise' => 39900,
                'license_name' => 'Single-Company Commercial License',
                'rights_evidence' => 'Original first-party HealthcareMall digital asset',
                'status' => 'published',
                'version_label' => '1.0',
            ],
            [
                'slug' => 'pcd-pharma-visual-aid-starter-deck',
                'category' => 'Visual Aids',
                'title' => 'PCD Pharma Visual-Aid Layout Pack (20 Editable Slides)',
                'summary' => 'Clean, neutral medical detailing slide layouts with placeholder composition blocks.',
                'price_paise' => 99900,
                'license_name' => 'Single-Company Commercial License',
                'rights_evidence' => 'Original first-party HealthcareMall digital asset',
                'status' => 'published',
                'version_label' => '1.0',
            ],
            [
                'slug' => 'mr-onboarding-sop-training-deck',
                'category' => 'Training Decks',
                'title' => 'Medical Representative Onboarding & Field Etiquette Deck',
                'summary' => 'Structured onboarding slides covering territory planning, ethical detailing, and DCR hygiene.',
                'price_paise' => 59900,
                'license_name' => 'Single-Company Commercial License',
                'rights_evidence' => 'Original first-party HealthcareMall digital asset',
                'status' => 'published',
                'version_label' => '1.0',
            ],
        ];
        foreach ($products as $p) {
            DB::table('products')->updateOrInsert(
                ['slug' => $p['slug']],
                array_merge($p, [
                    'public_id' => (string) Str::ulid(),
                    'currency' => 'INR',
                    'description' => $p['summary'],
                    'file_key' => 'products/'.$p['slug'].'.txt',
                    'file_checksum' => hash('sha256', $p['slug']),
                    'file_size_bytes' => 1024,
                    'created_at' => now(),
                    'updated_at' => now(),
                ])
            );
        }

        DB::table('listings')->updateOrInsert(
            ['slug' => 'shivalik-formulations-chandigarh-demo'],
            [
                'owner_user_id' => $ownerA->id,
                'company_name' => 'Shivalik Formulations (Demo Listing)',
                'category' => 'pcd_franchise',
                'city' => 'Chandigarh',
                'state' => 'Chandigarh',
                'website' => 'https://example.com',
                'business_email' => 'contact@shivalik-demo.example',
                'description' => 'Synthetic demo directory profile for regional PCD franchise and ethical marketing partnerships across North India.',
                'tier' => 'verified',
                'status' => 'approved',
                'is_sponsored' => false,
                'verified_scope' => 'Business registration & contact domain checked (Demo)',
                'verified_expires_at' => now()->addYear(),
                'verified_by_user_id' => $admin->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );
    }
}
