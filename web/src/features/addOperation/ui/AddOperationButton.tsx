import { PlusIcon } from 'lucide-react'

import { Button } from '#shared/ui/index.ts'

import { openAddAction } from '../model/addOperation.ts'

export const AddOperationButton = () => (
  <Button
    variant="solid"
    colorPalette="accent"
    startIcon={<PlusIcon size="1rem" />}
    onClick={() => openAddAction('sale')}
  >
    Добавить операцию
  </Button>
)
