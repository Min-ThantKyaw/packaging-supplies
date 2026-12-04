<?php

namespace App\Http\Requests\Category;

use App\Enums\CategoryGroup;
use App\Models\Category;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderCategoriesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct'],
            'group' => ['sometimes', 'required', Rule::enum(CategoryGroup::class)],
        ];
    }

    /**
     * `Rule::exists` on an array runs one query per id; on a remote database that
     * was ~0.4s each, so 20 categories cost ~8s before the update ran. One query here.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                /** @var list<int> $ids */
                $ids = array_map('intval', $this->input('ids', []));

                $existing = Category::query()
                    ->whereIn('id', $ids)
                    ->pluck('id')
                    ->map(fn ($id) => (int) $id)
                    ->all();

                foreach ($ids as $index => $id) {
                    if (! in_array($id, $existing, true)) {
                        $validator->errors()->add("ids.$index", 'This category does not exist.');
                    }
                }
            },
        ];
    }
}
