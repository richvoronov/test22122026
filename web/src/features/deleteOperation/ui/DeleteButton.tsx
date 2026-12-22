import { reatomComponent } from '@reatom/react'
import { Trash2Icon } from 'lucide-react'

import { Button } from '#shared/ui/index.ts'

import { deleteOperationAction } from '../model/deleteOperation.ts'

type DeleteButtonProps = { path: string; label: string; question: string }

export const DeleteButton = reatomComponent(({ path, label, question }: DeleteButtonProps) => {
  const handleClick = () => {
    if (window.confirm(question)) void deleteOperationAction(path)
  }

  return (
    <Button
      variant="ghost"
      size="s"
      aria-label={label}
      title={label}
      disabled={!deleteOperationAction.ready()}
      startIcon={<Trash2Icon size="1rem" />}
      onClick={handleClick}
    />
  )
}, 'DeleteButton')
