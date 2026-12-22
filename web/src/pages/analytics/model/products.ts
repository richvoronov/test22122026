import { action, atom, computed, reatomBoolean } from '@reatom/core'

import {
  filterProducts,
  reportResource,
  sortProducts,
  type Sorting,
  type SortKey,
} from '#entities/analytics/index.ts'

export const queryAtom = atom('', 'products.query')
export const isOnlyWithSignalsAtom = reatomBoolean(false, 'products.isOnlyWithSignals')
export const sortingAtom = atom<Sorting>({ key: 'revenue', isDescending: true }, 'products.sorting')
export const openProductIdAtom = atom<number | null>(null, 'products.openId')

export const changeSortingAction = action((key: SortKey) => {
  sortingAtom.set((current) => ({
    key,
    isDescending: current.key === key ? !current.isDescending : true,
  }))
}, 'products.changeSorting')

export const visibleProductsComputed = computed(
  () =>
    sortProducts(
      filterProducts(reportResource.data()?.products ?? [], {
        query: queryAtom(),
        isOnlyWithSignals: isOnlyWithSignalsAtom(),
      }),
      sortingAtom(),
    ),
  'products.visible',
)

export const openProductComputed = computed(
  () => reportResource.data()?.products.find(({ id }) => id === openProductIdAtom()),
  'products.open',
)
