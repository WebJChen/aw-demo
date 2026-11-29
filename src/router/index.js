import { applyPrivatePageSeo } from "@/utils/pageSeo"
import { createRouter, createWebHistory } from "vue-router"

import {
  getNavDataSync,
  findRegionByPath,
} from "@/utils/navHelpers"

import {
	FALLBACK_WINE_SUB_NAV_PATH,
	WINE_GRID_ROUTE_NAME,
	isLegacyWineRegionRouteName,
	isWineOnlySubNavPath,
	resolveWineSubNavPath
} from "@/utils/wineGridRoute"
import { buildWineryItemKey } from "@/utils/wineryItemKey"
import {
	buildWineryDetailRouteTarget,
	buildWineryListRouteTarget,
	isProducerDetailRouteName,
	isProducerListRouteName,
	resolveWinerySubNavPath,
	WINERY_DEFAULT_SUB_NAV,
} from "@/utils/wineryRouteUtils"

const navData = getNavDataSync()



const serviceNavRoutes = [

	{ name: 'tasmania', path: 'tasmania' },

	{ name: 'new-south-wales', path: 'new-south-wales' },

	{ name: 'south-australia', path: 'south-australia' },

	{ name: 'western-australia', path: 'western-australia' },

	{ name: 'victoria', path: 'victoria' },

	{ name: 'queensland', path: 'queensland' },

	{ name: 'northern-territory', path: 'northern-territory' },

	{ name: 'canberra', path: 'canberra' }

]

const redirectLegacyProducerList = (to) => ({
	name: 'WineryPreview',
	params: {
		regionPath: to.params.regionPath,
		subNav: typeof to.params.subNav === 'string' && to.params.subNav
			? to.params.subNav
			: WINERY_DEFAULT_SUB_NAV
	},
	query: to.query
})

const redirectLegacyProducerDetail = (to) => ({
	name: 'WineryDetail',
	params: {
		regionPath: to.params.regionPath,
		subNav: to.params.subNav,
		itemKey: buildWineryItemKey(
			to.params.regionPath,
			to.params.subNav,
			to.params.itemIndex
		)
	},
	query: to.query
})



const routes = [

	{

		path: '/checkout',

		name: 'Checkout',

		component: () => import("@/views/CheckoutView.vue")

	},

	/** 兼容旧书签：统一到带顶栏底部的订单详情 */

	{

		path: '/order/:orderNo',

		redirect: (to) => ({

			name: 'OrderDetail',

			params: to.params,

			query: to.query

		})

	},

	{

		path: '/',

		component: () => import('@/layouts/DefaultLayout.vue'),

		children: [

			{

				path: '',

				component: () => import("@/views/HomeView.vue"),

				children: [

					{

						path: '',

						name: 'Home',

						component: () => import("@/views/ItemGrid.vue")

					},

					{

						path: 'wine/:subNav?',

						name: WINE_GRID_ROUTE_NAME,

						component: () => import("@/views/ItemGrid.vue")

					},

					{

						path: 'search',

						name: 'SearchResults',

						component: () => import("@/views/SearchResults.vue")

					},

					{

						path: 'cart',

						name: 'Cart',

						component: () => import("@/views/CartView.vue")

					},

					{

						path: 'account/orders',

						name: 'OrderList',

						component: () => import("@/views/OrderListView.vue")

					},

					{

						path: 'account/order/:orderNo',

						name: 'OrderDetail',

						component: () => import("@/views/OrderDetailView.vue")

					},

					{

						path: 'winery/:regionPath/:subNav/item/:itemIndex',

						redirect: (to) => redirectLegacyProducerDetail(to)

					},

					{

						path: 'winery/:regionPath/:subNav/:itemKey',

						redirect: (to) => ({

							name: 'WineryDetail',

							params: to.params,

							query: to.query

						})

					},

					{

						path: 'winery/:regionPath/:subNav?',

						redirect: (to) => redirectLegacyProducerList(to)

					},

					{

						path: 'spirits/:regionPath/:subNav/item/:itemIndex',

						redirect: (to) => redirectLegacyProducerDetail(to)

					},

					{

						path: 'spirits/:regionPath/:subNav/:itemKey',

						redirect: (to) => ({

							name: 'WineryDetail',

							params: to.params,

							query: to.query

						})

					},

					{

						path: 'spirits/:regionPath/:subNav?',

						redirect: (to) => redirectLegacyProducerList(to)

					},

					{

						path: ':regionPath/:subNav/:itemKey',

						name: 'WineryDetail',

						component: () => import("@/views/WineryDetailView.vue")

					},

					{

						path: ':regionPath/:subNav?',

						name: 'WineryPreview',

						component: () => import("@/views/WineryPreviewView.vue")

					}

				]

			},

			{ path: 'home', redirect: { name: 'Home' } },

			{ path: 'index', redirect: { name: 'Home' } },

			{

				path: 'test',

				name: 'test',

				component: () => import("@/views/test.vue")

			},

			...serviceNavRoutes.map((item) => ({

				path: item.path,

				redirect: () => ({

					name: WINE_GRID_ROUTE_NAME,

					params: { subNav: FALLBACK_WINE_SUB_NAV_PATH }

				})

			}))

		]

	},

]



const router = createRouter({

	history: createWebHistory(import.meta.env.BASE_URL),

	routes

})



const findRegionByNavName = (navName) => navData.find((region) => region.navName === navName)



const catalogRouteNames = new Set([

	'Home',

	WINE_GRID_ROUTE_NAME,

	'WineryPreview',

	'WineryDetail'

])



const buildRestoreTargetFromLastRoute = (lastRoute, persisted) => {

	if (!lastRoute?.name) return null



	const params = lastRoute.params && typeof lastRoute.params === 'object' ? { ...lastRoute.params } : {}



	if (isProducerListRouteName(lastRoute.name)) {

		const regionPath = String(params.regionPath || '').trim() || navData[0]?.path || 'tasmania'

		const region = findRegionByPath(regionPath)

		const itemSubNav = resolveWinerySubNavPath(params.subNav, region)

		return buildWineryListRouteTarget(regionPath, itemSubNav)

	}



	if (isProducerDetailRouteName(lastRoute.name)) {

		const regionPath = String(params.regionPath || '').trim() || navData[0]?.path || 'tasmania'

		const region = findRegionByPath(regionPath)

		const itemSubNavRaw = String(params.subNav || '').trim()

			|| region?.subNavList?.find((subNav) => subNav?.isShow !== false)?.subNavPath

			|| 'wineries'

		const itemSubNav = itemSubNavRaw === 'wine' ? 'wineries' : itemSubNavRaw

		const itemKey = String(params.itemKey ?? '').trim()

			|| (String(params.itemIndex ?? '').trim()
				? buildWineryItemKey(regionPath, itemSubNav, params.itemIndex)
				: '')

		if (!itemKey) return null

		return buildWineryDetailRouteTarget(regionPath, itemSubNav, itemKey)

	}



	if (lastRoute.name === 'Home' || lastRoute.name === WINE_GRID_ROUTE_NAME || isLegacyWineRegionRouteName(lastRoute.name)) {

		const subNav = resolveWineSubNavPath({

			subNavPath: params.subNav,

			activeSubNavName: persisted?.activeSubNav

		})

		return {

			name: WINE_GRID_ROUTE_NAME,

			params: { subNav }

		}

	}



	return null

}



const readPersistedNavState = () => {

	if (typeof window === 'undefined') return null

	try {

		const raw = localStorage.getItem('nav')

		if (!raw) return null

		const parsed = JSON.parse(raw)

		return parsed || null

	} catch (_) {

		return null

	}

}



router.beforeEach((to, _from, next) => {

	if (isProducerListRouteName(to.name) || isProducerDetailRouteName(to.name)) {
		const regionPath = String(to.params.regionPath || '').trim()
		const subNav = String(to.params.subNav || '').trim()
		if (!findRegionByPath(regionPath)) {
			next({
				name: WINE_GRID_ROUTE_NAME,
				params: { subNav: FALLBACK_WINE_SUB_NAV_PATH },
				replace: true
			})
			return
		}
		if (isProducerListRouteName(to.name) && (!subNav || isWineOnlySubNavPath(subNav))) {
			next({
				name: WINE_GRID_ROUTE_NAME,
				params: {
					subNav: isWineOnlySubNavPath(subNav)
						? subNav
						: resolveWineSubNavPath({ activeSubNavName: readPersistedNavState()?.activeSubNav })
				},
				replace: true
			})
			return
		}
	}

	if (to.name === WINE_GRID_ROUTE_NAME && !to.params.subNav) {

		const persisted = readPersistedNavState()

		next({

			name: WINE_GRID_ROUTE_NAME,

			params: {

				subNav: resolveWineSubNavPath({ activeSubNavName: persisted?.activeSubNav })

			},

			replace: true

		})

		return

	}



	if (to.name !== 'Home') return next()



	const persisted = readPersistedNavState()

	const fromLastRoute = buildRestoreTargetFromLastRoute(persisted?.lastVisitedRoute, persisted)

	if (fromLastRoute) {

		next({ ...fromLastRoute, replace: true })

		return

	}



	const subNav = resolveWineSubNavPath({ activeSubNavName: persisted?.activeSubNav })

	next({

		name: WINE_GRID_ROUTE_NAME,

		params: { subNav },

		replace: true

	})

})

const PRIVATE_SEO_BY_NAME = {
	SearchResults: {
		title: '搜索',
		description: '搜索酒庄或酒款。搜索结果页不对外开放收录。',
	},
	Cart: {
		title: '购物车',
		description: '购物车为登录用户私有页面，不对外开放收录。',
	},
	Checkout: {
		title: '订单结算',
		description: '订单结算为私有流程，不对外开放收录。',
	},
	OrderList: {
		title: '我的订单',
		description: '订单列表为登录用户私有页面，不对外开放收录。',
	},
	OrderDetail: {
		title: '订单详情',
		description: '订单详情为私有页面，不对外开放收录。',
	},
}

router.afterEach((to) => {
	const privateSeo = PRIVATE_SEO_BY_NAME[to.name]
	if (privateSeo) {
		applyPrivatePageSeo(privateSeo.title, privateSeo.description)
	}
})

export { catalogRouteNames, WINE_GRID_ROUTE_NAME }

export default router


