import { UploadIcon } from 'lucide-react'

import { Button } from '#shared/ui/index.ts'

import { openImportAction } from '../model/importReport.ts'

export const ImportButton = () => (
  <Button
    variant="solid"
    colorPalette="accent"
    startIcon={<UploadIcon size="1rem" />}
    onClick={() => openImportAction()}
  >
    Загрузить отчёт
  </Button>
)
