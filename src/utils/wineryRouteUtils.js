/** 酒庄类目子导航路径（与酒款网格 /wine/:subNav 区分） */
import { buildWineryItemKey } from '@/utils/wineryItemKey'

export const WINERY_LEGACY_SUB_NAV = 'wine'
export const WINERY_DEFAULT_SUB_NAV = 'wineries'
export const WINERY_LIST_ROUTE_NAME = 'WineryPreview'
export const WINERY_DETAIL_ROUTE_NAME = 'WineryDetail'

function enabledSubNavs(region) {
  return (region?.subNavList || []).filter((subNav) => subNav?.isShow !== false)
}

export function isProducerListRouteName(name) {
  return name === WINERY_LIST_ROUTE_NAME
}

export function isProducerDetailRouteName(name) {
  return name === WINERY_DETAIL_ROUTE_NAME
}

export function resolveWinerySubNavPath(subNavPath, region) {
  const raw = String(subNavPath || '').trim()
  if (raw === WINERY_LEGACY_SUB_NAV) return WINERY_DEFAULT_SUB_NAV

  const enabled = enabledSubNavs(region)
  if (raw && enabled.some((subNav) => subNav.subNavPath === raw)) return raw
  return enabled[0]?.subNavPath || WINERY_DEFAULT_SUB_NAV
}

export function buildWineryListRouteTarget(regionPath, subNavPath) {
  return {
    name: WINERY_LIST_ROUTE_NAME,
    params: { regionPath, subNav: subNavPath }
  }
}

export function buildWineryDetailRouteTarget(regionPath, subNavPath, itemKeyOrIndex) {
  const raw = String(itemKeyOrIndex ?? '').trim()
  const itemKey = raw.includes('__')
    ? raw
    : buildWineryItemKey(regionPath, subNavPath, itemKeyOrIndex)
  return {
    name: WINERY_DETAIL_ROUTE_NAME,
    params: {
      regionPath,
      subNav: subNavPath,
      itemKey
    }
  }
}

/** 公开路径：州 + 酒庄类型（+ 可选条目） */
export function buildProducerPublicPath(regionPath, subNavPath, itemKey) {
  const parts = [regionPath, subNavPath]
  if (itemKey) parts.push(itemKey)
  return parts.filter(Boolean).join('/')
}
