import { findRegionByPath } from '@/utils/navHelpers'
import { useNavStore } from '@/stores/navStore'
import { isProducerDetailRouteName, isProducerListRouteName } from '@/utils/wineryRouteUtils'

/**
 * 记录酒款网格 / 酒庄页最后访问路由，供根路径恢复。
 */
export function attachNavRoutePersistence(router, catalogRouteNames) {
  router.afterEach((to) => {
    if (!catalogRouteNames?.has?.(to.name)) return

    const navStore = useNavStore()
    const params = {}

    if (isProducerListRouteName(to.name) || isProducerDetailRouteName(to.name)) {
      if (typeof to.params.regionPath === 'string' && to.params.regionPath) {
        params.regionPath = to.params.regionPath
      }
      if (typeof to.params.subNav === 'string' && to.params.subNav) {
        params.subNav = to.params.subNav
      }
      if (to.name === 'WineryDetail' && typeof to.params.itemKey === 'string' && to.params.itemKey) {
        params.itemKey = to.params.itemKey
      }
      const region = findRegionByPath(params.regionPath)
      if (region?.navName) navStore.setActiveNav(region.navName)
    } else {
      if (typeof to.params.subNav === 'string' && to.params.subNav) {
        params.subNav = to.params.subNav
      }
    }

    navStore.setLastVisitedRoute({ name: to.name, params })
  })
}
