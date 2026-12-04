<?php

namespace App\Models;

use App\Enums\CategoryGroup;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Category extends Model
{
    use HasFactory;

    /**
     * `slug` is fillable so the admin may set one, but the model rewrites it
     * when it collides. It is never regenerated on rename: links keep working.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'slug',
        'group',
        'description',
        'is_active',
        'is_featured',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'group' => CategoryGroup::class,
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (self $category): void {
            $category->slug = self::uniqueSlug($category->slug ?: $category->name);
        });

        static::updating(function (self $category): void {
            if ($category->isDirty('slug')) {
                $category->slug = self::uniqueSlug((string) $category->slug, $category->getKey());
            }
        });
    }

    /**
     * "Poly Mailers" → poly-mailers, then poly-mailers-2, -3, ... on collision.
     */
    public static function uniqueSlug(string $value, ?int $ignoreId = null): string
    {
        $base = Str::slug($value) ?: 'category';
        $slug = $base;
        $suffix = 2;

        while (static::query()
            ->where('slug', $slug)
            ->when($ignoreId !== null, fn (Builder $query) => $query->whereKeyNot($ignoreId))
            ->exists()
        ) {
            $slug = $base.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('name');
    }
}
