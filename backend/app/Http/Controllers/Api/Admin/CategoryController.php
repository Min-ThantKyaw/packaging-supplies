<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\FilterCategoriesRequest;
use App\Http\Requests\Category\ReorderCategoriesRequest;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CategoryController extends Controller
{
    public function index(FilterCategoriesRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();

        $categories = Category::query()
            ->when(
                ($filters['search'] ?? '') !== '',
                fn (Builder $query) => $query->where(function (Builder $inner) use ($filters): void {
                    $term = '%'.$filters['search'].'%';
                    $inner->where('name', 'like', $term)->orWhere('slug', 'like', $term);
                }),
            )
            ->when(
                $filters['group'] ?? null,
                fn (Builder $query, string $group) => $query->where('group', $group),
            )
            ->when(
                array_key_exists('is_active', $filters) && $filters['is_active'] !== null,
                fn (Builder $query) => $query->where('is_active', (bool) $filters['is_active']),
            )
            ->ordered()
            ->paginate($filters['per_page'] ?? 20)
            ->withQueryString();

        return CategoryResource::collection($categories);
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());
        $category->refresh();

        return (new CategoryResource($category))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Category $category): CategoryResource
    {
        return new CategoryResource($category);
    }

    public function update(UpdateCategoryRequest $request, Category $category): CategoryResource
    {
        $category->update($request->validated());

        return new CategoryResource($category->refresh());
    }

    /**
     * Categories are real records, not snapshots: a delete is a delete. Once
     * products exist, a category that still has products must be refused here.
     */
    public function destroy(Category $category): JsonResponse
    {
        $category->delete();

        return response()->json(null, 204);
    }

    /**
     * Rewrites `sort_order` to 10, 20, 30 … in the order the ids arrive.
     */
    public function reorder(ReorderCategoriesRequest $request): AnonymousResourceCollection
    {
        $data = $request->validated();
        $ids = array_map('intval', $data['ids']);
        $group = $data['group'] ?? null;

        if ($group !== null) {
            $mismatched = Category::query()
                ->whereIn('id', $ids)
                ->where('group', '!=', $group)
                ->exists();

            if ($mismatched) {
                throw ValidationException::withMessages([
                    'ids' => 'Every category in the list must belong to '.$group.'.',
                ]);
            }
        }

        // One statement, and it is atomic on its own — no transaction wrapper, so
        // no extra round trips against a remote database.
        $cases = implode(' ', array_map(
            fn (int $index) => 'when '.$ids[$index].' then '.(($index + 1) * 10),
            array_keys($ids),
        ));

        DB::table('categories')
            ->whereIn('id', $ids)
            ->update(['sort_order' => DB::raw('case id '.$cases.' else sort_order end')]);

        return CategoryResource::collection(
            Category::query()->whereIn('id', $ids)->ordered()->get(),
        );
    }
}
