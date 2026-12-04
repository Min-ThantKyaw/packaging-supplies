<?php

namespace Database\Factories;

use App\Enums\CategoryGroup;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    protected $model = Category::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        // No `slug` here: the model derives it from whichever `name` ends up on
        // the row, including a name overridden by a test or seeder.
        return [
            'name' => Str::title(fake()->unique()->words(2, true)),
            'group' => fake()->randomElement(CategoryGroup::cases()),
            'description' => null,
            'image_path' => null,
            'is_active' => true,
            'is_featured' => false,
            'sort_order' => fake()->numberBetween(10, 900),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => ['is_active' => false]);
    }

    public function featured(): static
    {
        return $this->state(fn (): array => ['is_featured' => true]);
    }

    public function inGroup(CategoryGroup $group): static
    {
        return $this->state(fn (): array => ['group' => $group]);
    }
}
