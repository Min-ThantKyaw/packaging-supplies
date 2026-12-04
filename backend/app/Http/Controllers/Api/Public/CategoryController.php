<?php

namespace App\Http\Controllers\Api\Public;

use App\Enums\CategoryGroup;
use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    /**
     * The storefront taxonomy: active categories only, in display order.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $validated = $request->validate([
            'group' => ['sometimes', 'nullable', Rule::enum(CategoryGroup::class)],
            'featured' => ['sometimes', 'nullable', 'boolean'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $categories = Category::query()
            ->active()
            ->when(
                $validated['group'] ?? null,
                fn (Builder $query, string $group) => $query->where('group', $group),
            )
            ->when($request->boolean('featured'), fn (Builder $query) => $query->featured())
            ->ordered()
            ->paginate($validated['per_page'] ?? 20)
            ->withQueryString();

        return CategoryResource::collection($categories);
    }
}
