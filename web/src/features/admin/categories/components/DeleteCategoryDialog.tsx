import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { adminCategoryKeys, deleteCategory, type AdminCategory } from '../../../../api/categories'
import { buttonDanger, buttonQuiet } from '../../../../components/ui/button'
import { useDialogA11y } from '../../../../hooks/useDialogA11y'
import { readFormErrors } from '../../../../lib/formErrors'

type DeleteCategoryDialogProps = {
  category: AdminCategory
  onClose: () => void
  onDeleted: () => void
}

export function DeleteCategoryDialog({
  category,
  onClose,
  onDeleted,
}: DeleteCategoryDialogProps) {
  const dialogRef = useDialogA11y(onClose)
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () => deleteCategory(category.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminCategoryKeys.all })
      onDeleted()
    },
    onError: (mutationError) => {
      setError(readFormErrors(mutationError).message ?? 'Could not delete the category.')
    },
  })

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-category-title"
        aria-describedby="delete-category-description"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-card border border-line bg-card p-6 shadow-xl"
      >
        <h2 id="delete-category-title" className="text-lg font-bold tracking-tight text-ink">
          Delete “{category.name}”?
        </h2>
        <p id="delete-category-description" className="mt-2 text-sm leading-relaxed text-ink/70">
          The category is removed from the catalogue for good. Once products exist, a category
          that still has products will be refused instead of deleted.
        </p>

        {error ? (
          <p role="alert" className="mt-4 rounded-control bg-danger/5 px-3 py-2 text-[13px] text-danger">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onClose} className={buttonQuiet} autoFocus>
            Keep it
          </button>
          <button
            type="button"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className={buttonDanger}
          >
            {mutation.isPending ? 'Deleting…' : 'Delete category'}
          </button>
        </div>
      </div>
    </div>
  )
}
