import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  adminCategoryKeys,
  createCategory,
  updateCategory,
  type AdminCategory,
  type CategoryPayload,
} from '../../../../api/categories'
import { buttonPrimary, buttonQuiet } from '../../../../components/ui/button'
import {
  fieldErrorClass,
  fieldHintClass,
  inputClass,
  inputInvalidClass,
  labelClass,
} from '../../../../components/ui/field'
import { readFormErrors } from '../../../../lib/formErrors'
import { CATEGORY_GROUPS, categoryFormSchema, toCategoryPayload, type CategoryFormValues } from '../schemas'

type CategoryFormProps = {
  category?: AdminCategory
  onSaved: () => void
}

/** API field names differ from form field names only for `sort_order`. */
const serverFieldNames: Record<string, 'name' | 'group' | 'description' | 'slug' | 'sortOrder'> = {
  name: 'name',
  group: 'group',
  description: 'description',
  slug: 'slug',
  sort_order: 'sortOrder',
}

export function CategoryForm({ category, onSaved }: CategoryFormProps) {
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? '',
      group: category?.group ?? 'mailers-envelopes',
      description: category?.description ?? '',
      slug: category?.slug ?? '',
      sortOrder: category?.sort_order ?? 0,
      isActive: category?.is_active ?? true,
      isFeatured: category?.is_featured ?? false,
    },
  })

  const mutation = useMutation({
    mutationFn: (values: CategoryFormValues) => {
      const payload: CategoryPayload = toCategoryPayload(values)

      return category ? updateCategory(category.id, payload) : createCategory(payload)
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(adminCategoryKeys.detail(saved.id), saved)
      void queryClient.invalidateQueries({ queryKey: adminCategoryKeys.all })
      onSaved()
    },
    onError: (error) => {
      const { fields, message } = readFormErrors(error)

      for (const [field, message] of Object.entries(fields)) {
        const formField = serverFieldNames[field]

        if (formField) {
          setError(formField, { type: 'server', message })
        }
      }

      setFormError(message)
    },
  })

  const onSubmit = (values: CategoryFormValues) => {
    setFormError(null)
    mutation.mutate(values)
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
      {formError ? (
        <div
          role="alert"
          className="rounded-card border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {formError}
        </div>
      ) : null}

      <div>
        <label htmlFor="category-name" className={labelClass}>
          Name
        </label>
        <input
          id="category-name"
          type="text"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'category-name-error' : undefined}
          className={`${inputClass} ${errors.name ? inputInvalidClass : ''}`}
          {...register('name')}
        />
        {errors.name ? (
          <p id="category-name-error" className={fieldErrorClass}>
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="category-group" className={labelClass}>
          Group
        </label>
        <select
          id="category-group"
          aria-invalid={Boolean(errors.group)}
          aria-describedby={errors.group ? 'category-group-error' : undefined}
          className={`${inputClass} ${errors.group ? inputInvalidClass : ''}`}
          {...register('group')}
        >
          {CATEGORY_GROUPS.map((group) => (
            <option key={group.id} value={group.id}>
              {group.label}
            </option>
          ))}
        </select>
        {errors.group ? (
          <p id="category-group-error" className={fieldErrorClass}>
            {errors.group.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="category-description" className={labelClass}>
          Description
        </label>
        <textarea
          id="category-description"
          rows={3}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? 'category-description-error' : 'category-description-hint'
          }
          className={`${inputClass} ${errors.description ? inputInvalidClass : ''}`}
          {...register('description')}
        />
        {errors.description ? (
          <p id="category-description-error" className={fieldErrorClass}>
            {errors.description.message}
          </p>
        ) : (
          <p id="category-description-hint" className={fieldHintClass}>
            Optional. Shown on the category page.
          </p>
        )}
      </div>

      <fieldset className="space-y-3">
        <legend className={labelClass}>Visibility</legend>

        <label className="flex items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-line accent-accent"
            {...register('isActive')}
          />
          Active — visible in the storefront
        </label>

        <label className="flex items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-line accent-accent"
            {...register('isFeatured')}
          />
          Featured — shown in home page tiles
        </label>
      </fieldset>

      <details className="rounded-card border border-line bg-card px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-ink">
          Advanced
        </summary>

        <div className="mt-4 space-y-5">
          <div>
            <label htmlFor="category-slug" className={labelClass}>
              Slug
            </label>
            <input
              id="category-slug"
              type="text"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(errors.slug)}
              aria-describedby={errors.slug ? 'category-slug-error' : 'category-slug-hint'}
              className={`${inputClass} font-mono text-[13px] ${errors.slug ? inputInvalidClass : ''}`}
              {...register('slug')}
            />
            {errors.slug ? (
              <p id="category-slug-error" className={fieldErrorClass}>
                {errors.slug.message}
              </p>
            ) : (
              <p id="category-slug-hint" className={fieldHintClass}>
                Used in links. Leave it as it is unless you mean to change the URL — old links
                will stop working.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="category-sort-order" className={labelClass}>
              Sort order
            </label>
            <input
              id="category-sort-order"
              type="number"
              min={0}
              step={10}
              aria-invalid={Boolean(errors.sortOrder)}
              aria-describedby={
                errors.sortOrder ? 'category-sort-order-error' : 'category-sort-order-hint'
              }
              className={`${inputClass} ${errors.sortOrder ? inputInvalidClass : ''}`}
              {...register('sortOrder', { valueAsNumber: true })}
            />
            {errors.sortOrder ? (
              <p id="category-sort-order-error" className={fieldErrorClass}>
                {errors.sortOrder.message}
              </p>
            ) : (
              <p id="category-sort-order-hint" className={fieldHintClass}>
                Lower numbers come first. Reordering from the list sets these automatically.
              </p>
            )}
          </div>
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <button type="submit" disabled={mutation.isPending} className={buttonPrimary}>
          {mutation.isPending
            ? 'Saving…'
            : category
              ? 'Save changes'
              : 'Create category'}
        </button>
        <button
          type="button"
          onClick={onSaved}
          disabled={mutation.isPending}
          className={buttonQuiet}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
