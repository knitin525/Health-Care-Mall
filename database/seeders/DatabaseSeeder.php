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
        // 0. V2 Feature Flags (affiliate_channel enabled for demo catalog preview; own_brands_checkout disabled until clearance)
        \App\Domain\Support\FeatureFlag::set('affiliate_channel', true, 'HCM Affiliate Health Store channel');
        \App\Domain\Support\FeatureFlag::set('own_brands_checkout', false, 'HCM Own Brands physical checkout');

        // 0b. Seed Demo Amazon India Affiliate Provider & 8 Curated OTC/Wellness Offers (Synthetic Demo Links)
        $amazonProvider = \App\Domain\Affiliate\Models\AffiliateProvider::updateOrCreate(
            ['code' => 'amazon_in'],
            [
                'name' => 'Amazon India',
                'allowed_domain' => 'amazon.in',
                'tracking_id' => 'hcm-demo-21',
                'disclosure_text' => 'As an Amazon Associate I earn from qualifying purchases.',
                'is_enabled' => true,
                'approved_at' => now(),
            ]
        );

        $otcDemoOffers = [
            ['slug' => 'north-india-pharma-nidzyme-220ml', 'external_asin_or_id' => 'B08X4R3445', 'category' => 'Supplements', 'title' => 'North India Pharma NIDZYME - 220 ML', 'editorial_summary' => '220 ml digestive enzyme & herbal syrup by North India Pharma. Check full label details, pack specifications, and current price on Amazon India.', 'special_url' => 'https://www.amazon.in/dp/B08X4R3445', 'image_url' => '/images/products/nidzyme-220ml.webp'],
            ['slug' => 'daily-multivitamin-complex-demo', 'external_asin_or_id' => 'DEMO-VIT-01', 'category' => 'Vitamins', 'title' => 'Daily Multivitamin & Mineral Complex (Demo)', 'editorial_summary' => 'Balanced daily micronutrients guide — check FSSAI label, RDA values, and merchant price on Amazon India.', 'special_url' => 'https://www.amazon.in/s?k=multivitamin+tablets'],
            ['slug' => 'omega-3-fish-oil-softgels-demo', 'external_asin_or_id' => 'DEMO-SUP-01', 'category' => 'Supplements', 'title' => 'Omega-3 EPA/DHA Softgel Capsules (Demo)', 'editorial_summary' => 'Guide to comparing EPA/DHA ratios, heavy-metal testing, and capsule storage on Amazon India.', 'special_url' => 'https://www.amazon.in/s?k=omega+3+fish+oil'],
            ['slug' => 'vitamin-d3-cholecalciferol-demo', 'external_asin_or_id' => 'DEMO-VIT-02', 'category' => 'Vitamins', 'title' => 'Vitamin D3 600 IU Daily Supplement (Demo)', 'editorial_summary' => 'Educational overview of daily Vitamin D3 maintenance supplements and label verification.', 'special_url' => 'https://www.amazon.in/s?k=vitamin+d3+supplement'],
            ['slug' => 'digital-infrared-thermometer-demo', 'external_asin_or_id' => 'DEMO-DEV-01', 'category' => 'Devices & OTC', 'title' => 'Digital Clinical Thermometer (Demo)', 'editorial_summary' => 'Buying criteria for home digital thermometers: response time, fever alert, and probe hygiene.', 'special_url' => 'https://www.amazon.in/s?k=digital+thermometer'],
            ['slug' => 'gentle-hydrating-cleanser-demo', 'external_asin_or_id' => 'DEMO-SKN-01', 'category' => 'Skin Health', 'title' => 'pH-Balanced Gentle Skin Cleanser (Demo)', 'editorial_summary' => 'Fragrance-free daily cleansing guide for sensitive skin types — check full ingredient list at merchant.', 'special_url' => 'https://www.amazon.in/s?k=gentle+skin+cleanser'],
            ['slug' => 'antiseptic-first-aid-kit-demo', 'external_asin_or_id' => 'DEMO-PER-01', 'category' => 'Personal Care', 'title' => 'Home First-Aid & Antiseptic Care Kit (Demo)', 'editorial_summary' => 'Essential home first-aid checklist: sterile gauze, antiseptic solution, and adhesive bandages.', 'special_url' => 'https://www.amazon.in/s?k=first+aid+kit'],
            ['slug' => 'baby-gentle-wipes-lotion-demo', 'external_asin_or_id' => 'DEMO-BAB-01', 'category' => 'Baby & Care', 'title' => 'Fragrance-Free Baby Care Wipes (Demo)', 'editorial_summary' => 'Guide to selecting alcohol-free, dermatologically tested baby wipes and gentle moisturizers.', 'special_url' => 'https://www.amazon.in/s?k=baby+wipes+alcohol+free'],
            ['slug' => 'fingertip-pulse-oximeter-demo', 'external_asin_or_id' => 'DEMO-DEV-02', 'category' => 'Devices & OTC', 'title' => 'Fingertip Pulse Oximeter Monitor (Demo)', 'editorial_summary' => 'Home monitoring device selection guide: SpO2 accuracy, display readability, and battery life.', 'special_url' => 'https://www.amazon.in/s?k=pulse+oximeter'],
            ['slug' => 'blood-pressure-monitor-cuff-demo', 'external_asin_or_id' => 'DEMO-DEV-03', 'category' => 'Devices & OTC', 'title' => 'Automatic Upper-Arm BP Monitor (Demo)', 'editorial_summary' => 'Criteria for choosing a validated home BP monitor with cuff-fit indicator and memory.', 'special_url' => 'https://www.amazon.in/s?k=blood+pressure+monitor'],
            ['slug' => 'calcium-vitamin-d3-tablets-demo', 'external_asin_or_id' => 'DEMO-VIT-03', 'category' => 'Vitamins', 'title' => 'Calcium + Vitamin D3 Bone Support (Demo)', 'editorial_summary' => 'Educational guide to comparing elemental calcium forms and daily dosage labels.', 'special_url' => 'https://www.amazon.in/s?k=calcium+vitamin+d3'],
            ['slug' => 'electrolyte-hydration-powder-demo', 'external_asin_or_id' => 'DEMO-SUP-02', 'category' => 'Supplements', 'title' => 'Oral Hydration Electrolyte Mix (Demo)', 'editorial_summary' => 'Guide to checking osmolarity, sugar content, and WHO-ORS standards on Amazon India.', 'special_url' => 'https://www.amazon.in/s?k=electrolyte+powder'],
            ['slug' => 'spf-50-matte-sunscreen-gel-demo', 'external_asin_or_id' => 'DEMO-SKN-02', 'category' => 'Skin Health', 'title' => 'SPF 50 PA+++ Broad-Spectrum Gel (Demo)', 'editorial_summary' => 'How to read UVA/UVB ratings and select non-comedogenic daily sunscreens.', 'special_url' => 'https://www.amazon.in/s?k=spf+50+sunscreen+gel'],
            ['slug' => 'nebulizer-compressor-kit-demo', 'external_asin_or_id' => 'DEMO-DEV-04', 'category' => 'Devices & OTC', 'title' => 'Piston Compressor Nebulizer Kit (Demo)', 'editorial_summary' => 'Home respiratory care device checklist: particle size, noise level, and mask sizes.', 'special_url' => 'https://www.amazon.in/s?k=compressor+nebulizer'],
            ['slug' => 'baby-diaper-rash-cream-demo', 'external_asin_or_id' => 'DEMO-BAB-02', 'category' => 'Baby & Care', 'title' => 'Zinc Oxide Baby Rash Cream (Demo)', 'editorial_summary' => 'Guide to checking paraben-free, fragrance-free barrier creams for infant skin.', 'special_url' => 'https://www.amazon.in/s?k=baby+diaper+rash+cream'],
            ['slug' => 'hand-sanitizer-gel-refill-demo', 'external_asin_or_id' => 'DEMO-PER-02', 'category' => 'Personal Care', 'title' => '70% Alcohol Hand Sanitizer Pack (Demo)', 'editorial_summary' => 'Comparing alcohol concentration, emollient content, and travel-safe packaging.', 'special_url' => 'https://www.amazon.in/s?k=hand+sanitizer+70+alcohol'],
            ['slug' => 'b-complex-methylcobalamin-demo', 'external_asin_or_id' => 'DEMO-VIT-04', 'category' => 'Vitamins', 'title' => 'Vitamin B-Complex + B12 Tablets (Demo)', 'editorial_summary' => 'Educational label guide for B-vitamin combinations and RDA percentages.', 'special_url' => 'https://www.amazon.in/s?k=vitamin+b+complex+tablets'],
            ['slug' => 'whey-protein-isolate-unflavored-demo', 'external_asin_or_id' => 'DEMO-SUP-03', 'category' => 'Supplements', 'title' => 'Unflavored Whey Isolate Powder (Demo)', 'editorial_summary' => 'How to compare protein-per-scoop, lab-test certificates, and FSSAI licence numbers.', 'special_url' => 'https://www.amazon.in/s?k=whey+protein+isolate'],
            ['slug' => 'ceramide-barrier-moisturizer-demo', 'external_asin_or_id' => 'DEMO-SKN-03', 'category' => 'Skin Health', 'title' => 'Ceramide Barrier Repair Cream (Demo)', 'editorial_summary' => 'Guide to non-comedogenic ceramide moisturizers for dry and sensitive skin.', 'special_url' => 'https://www.amazon.in/s?k=ceramide+moisturizer'],
        ];
        foreach ($otcDemoOffers as $o) {
            \App\Domain\Affiliate\Models\AffiliateOffer::updateOrCreate(
                ['slug' => $o['slug']],
                array_merge($o, ['provider_id' => $amazonProvider->id, 'status' => 'approved', 'last_checked_at' => now()])
            );
        }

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
