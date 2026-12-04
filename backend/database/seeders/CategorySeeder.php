<?php

namespace Database\Seeders;

use App\Enums\CategoryGroup;
use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * The shop's starting taxonomy. Slugs and order match the storefront mock in
     * `web/src/features/catalog/data/categories.ts`, so switching the SPA to the
     * API keeps the same navigation. Idempotent: keyed on slug.
     */
    public function run(): void
    {
        foreach ($this->categories() as $index => $row) {
            Category::query()->updateOrCreate(
                ['slug' => $row['slug']],
                [
                    'name' => $row['name'],
                    'group' => $row['group'],
                    'is_featured' => $row['is_featured'],
                    'sort_order' => ($index + 1) * 10,
                ],
            );
        }
    }

    /**
     * @return list<array{name: string, slug: string, group: CategoryGroup, is_featured: bool}>
     */
    private function categories(): array
    {
        return [
            ['name' => 'Poly Mailers', 'slug' => 'poly-mailers', 'group' => CategoryGroup::MailersEnvelopes, 'is_featured' => true],
            ['name' => 'Bubble Mailers', 'slug' => 'bubble-mailers', 'group' => CategoryGroup::MailersEnvelopes, 'is_featured' => true],
            ['name' => 'Padded Envelopes', 'slug' => 'padded-envelopes', 'group' => CategoryGroup::MailersEnvelopes, 'is_featured' => false],
            ['name' => 'Kraft Mailers', 'slug' => 'kraft-mailers', 'group' => CategoryGroup::MailersEnvelopes, 'is_featured' => true],
            ['name' => 'Paper Envelopes', 'slug' => 'paper-envelopes', 'group' => CategoryGroup::MailersEnvelopes, 'is_featured' => false],
            ['name' => 'Document Envelopes', 'slug' => 'document-envelopes', 'group' => CategoryGroup::MailersEnvelopes, 'is_featured' => false],

            ['name' => 'Shipping Boxes', 'slug' => 'shipping-boxes', 'group' => CategoryGroup::BoxesCartons, 'is_featured' => true],
            ['name' => 'Corrugated Cartons', 'slug' => 'corrugated-cartons', 'group' => CategoryGroup::BoxesCartons, 'is_featured' => false],
            ['name' => 'Gift Boxes', 'slug' => 'gift-boxes', 'group' => CategoryGroup::BoxesCartons, 'is_featured' => false],
            ['name' => 'Pizza Boxes', 'slug' => 'pizza-boxes', 'group' => CategoryGroup::BoxesCartons, 'is_featured' => false],
            ['name' => 'Moving Boxes', 'slug' => 'moving-boxes', 'group' => CategoryGroup::BoxesCartons, 'is_featured' => false],

            ['name' => 'Plastic Bags', 'slug' => 'plastic-bags', 'group' => CategoryGroup::BagsPouches, 'is_featured' => true],
            ['name' => 'Courier Bags', 'slug' => 'courier-bags', 'group' => CategoryGroup::BagsPouches, 'is_featured' => true],
            ['name' => 'Paper Bags', 'slug' => 'paper-bags', 'group' => CategoryGroup::BagsPouches, 'is_featured' => true],
            ['name' => 'Zip-lock Bags', 'slug' => 'zip-lock-bags', 'group' => CategoryGroup::BagsPouches, 'is_featured' => false],
            ['name' => 'Stand-up Pouches', 'slug' => 'stand-up-pouches', 'group' => CategoryGroup::BagsPouches, 'is_featured' => false],
            ['name' => 'Garbage Bags', 'slug' => 'garbage-bags', 'group' => CategoryGroup::BagsPouches, 'is_featured' => false],

            ['name' => 'Bubble Wrap', 'slug' => 'bubble-wrap', 'group' => CategoryGroup::ProtectiveTapes, 'is_featured' => false],
            ['name' => 'Stretch Film', 'slug' => 'stretch-film', 'group' => CategoryGroup::ProtectiveTapes, 'is_featured' => false],
            ['name' => 'Packing Tape', 'slug' => 'packing-tape', 'group' => CategoryGroup::ProtectiveTapes, 'is_featured' => true],
        ];
    }
}
