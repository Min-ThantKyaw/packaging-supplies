<?php

namespace Tests\Feature;

use App\Enums\CategoryGroup;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CategoryEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_index_returns_only_active_categories_in_display_order(): void
    {
        $second = Category::factory()->create(['name' => 'Second', 'sort_order' => 20]);
        $first = Category::factory()->create(['name' => 'First', 'sort_order' => 10]);
        Category::factory()->inactive()->create(['name' => 'Closed', 'sort_order' => 1]);

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.slug', $first->slug)
            ->assertJsonPath('data.1.slug', $second->slug)
            ->assertJsonPath('data.0.group_label', $first->group->label())
            ->assertJsonMissingPath('data.0.deleted_at');
    }

    public function test_public_index_filters_by_group_and_featured(): void
    {
        $match = Category::factory()
            ->inGroup(CategoryGroup::BoxesCartons)
            ->featured()
            ->create();
        Category::factory()->inGroup(CategoryGroup::BagsPouches)->featured()->create();
        Category::factory()->inGroup(CategoryGroup::BoxesCartons)->create();

        $this->getJson('/api/categories?group=boxes-cartons&featured=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', $match->slug);
    }

    public function test_public_index_paginates_twenty_per_page(): void
    {
        Category::factory()->count(22)->create();

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(20, 'data')
            ->assertJsonPath('meta.total', 22)
            ->assertJsonPath('meta.per_page', 20);
    }

    public function test_admin_category_routes_reject_guests_and_customers(): void
    {
        $this->getJson('/api/admin/categories')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(['role' => UserRole::Customer]));

        $this->getJson('/api/admin/categories')->assertForbidden();
        $this->postJson('/api/admin/categories', [])->assertForbidden();
        $this->patchJson('/api/admin/categories/reorder', ['ids' => [1]])->assertForbidden();
    }

    public function test_admin_index_filters_by_search_group_and_status(): void
    {
        $this->actingAsAdmin();

        Category::factory()->inGroup(CategoryGroup::MailersEnvelopes)->create(['name' => 'Poly Mailers', 'slug' => 'poly-mailers']);
        Category::factory()->inGroup(CategoryGroup::BoxesCartons)->create(['name' => 'Shipping Boxes']);
        Category::factory()->inGroup(CategoryGroup::BagsPouches)->inactive()->create(['name' => 'Old Pouches']);

        $this->getJson('/api/admin/categories?search=mailers')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'poly-mailers');

        $this->getJson('/api/admin/categories?group=boxes-cartons')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Shipping Boxes');

        $this->getJson('/api/admin/categories?is_active=0')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Old Pouches');
    }

    public function test_store_creates_a_category_and_generates_its_slug(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/admin/categories', [
            'name' => 'Poly Mailers',
            'group' => 'mailers-envelopes',
            'is_featured' => true,
        ])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'poly-mailers')
            ->assertJsonPath('data.group', 'mailers-envelopes')
            ->assertJsonPath('data.group_label', 'Mailers & Envelopes')
            ->assertJsonPath('data.is_active', true)
            ->assertJsonPath('data.is_featured', true)
            ->assertJsonPath('data.sort_order', 0);

        $this->assertDatabaseHas('categories', ['slug' => 'poly-mailers']);
    }

    public function test_store_suffixes_a_colliding_generated_slug(): void
    {
        $this->actingAsAdmin();
        Category::factory()->create(['name' => 'Poly Mailers', 'slug' => 'poly-mailers']);

        $this->postJson('/api/admin/categories', [
            'name' => 'Poly Mailers',
            'group' => 'mailers-envelopes',
        ])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'poly-mailers-2');
    }

    public function test_store_validates_name_and_group(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/admin/categories', ['group' => 'not-a-group'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'group']);
    }

    public function test_update_keeps_the_slug_when_only_the_name_changes(): void
    {
        $this->actingAsAdmin();
        $category = Category::factory()->create(['name' => 'Pouches', 'slug' => 'pouches']);

        $this->patchJson("/api/admin/categories/{$category->id}", ['name' => 'Stand-up Pouches'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Stand-up Pouches')
            ->assertJsonPath('data.slug', 'pouches');
    }

    public function test_update_accepts_an_explicit_slug_and_rejects_a_taken_one(): void
    {
        $this->actingAsAdmin();
        $category = Category::factory()->create(['slug' => 'pouches']);
        $other = Category::factory()->create(['slug' => 'taken-slug']);

        $this->patchJson("/api/admin/categories/{$category->id}", ['slug' => 'stand-up-pouches'])
            ->assertOk()
            ->assertJsonPath('data.slug', 'stand-up-pouches');

        $this->patchJson("/api/admin/categories/{$category->id}", ['slug' => $other->slug])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('slug');
    }

    public function test_reorder_rewrites_sort_order_in_the_given_sequence(): void
    {
        $this->actingAsAdmin();
        $a = Category::factory()->create(['name' => 'A', 'sort_order' => 10]);
        $b = Category::factory()->create(['name' => 'B', 'sort_order' => 20]);
        $c = Category::factory()->create(['name' => 'C', 'sort_order' => 30]);

        $this->patchJson('/api/admin/categories/reorder', ['ids' => [$c->id, $a->id, $b->id]])
            ->assertOk()
            ->assertJsonPath('data.0.id', $c->id)
            ->assertJsonPath('data.1.id', $a->id)
            ->assertJsonPath('data.2.id', $b->id);

        $this->assertDatabaseHas('categories', ['id' => $c->id, 'sort_order' => 10]);
        $this->assertDatabaseHas('categories', ['id' => $a->id, 'sort_order' => 20]);
        $this->assertDatabaseHas('categories', ['id' => $b->id, 'sort_order' => 30]);
    }

    public function test_reorder_rejects_unknown_ids_and_other_groups(): void
    {
        $this->actingAsAdmin();
        $box = Category::factory()->inGroup(CategoryGroup::BoxesCartons)->create();

        $this->patchJson('/api/admin/categories/reorder', ['ids' => [999999]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('ids.0');

        $this->patchJson('/api/admin/categories/reorder', [
            'ids' => [$box->id],
            'group' => 'bags-pouches',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('ids');
    }

    public function test_destroy_deletes_the_category(): void
    {
        $this->actingAsAdmin();
        $category = Category::factory()->create();

        $this->deleteJson("/api/admin/categories/{$category->id}")->assertNoContent();

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
        $this->getJson("/api/admin/categories/{$category->id}")->assertNotFound();
    }

    private function actingAsAdmin(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => UserRole::Admin]));
    }
}
