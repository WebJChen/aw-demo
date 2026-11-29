<script setup>
defineProps({
  navMenuItems: {
    type: Array,
    default: () => []
  },
  activeRegionPath: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['select'])

const handleSelect = (menuItem) => {
  emit('select', menuItem)
}
</script>

<template>
  <nav
    class="info-item info-item--nav-menu"
    aria-labelledby="nav-menu-brand nav-menu-title"
    aria-describedby="nav-menu-usage"
  >
    <header class="nav-menu-header">
      <p id="nav-menu-brand" class="nav-menu-header-brand">全澳名酒在线首页</p>
      <p id="nav-menu-title" class="nav-menu-header-title">点击展开全澳八州酒庄列表</p>
    </header>
    <p id="nav-menu-usage" class="nav-menu-sr-only">
      全澳八州酒庄目录导航。点选下方州或领地名称，将在新标签页打开该州酒庄列表。
    </p>
    <ul class="nav-menu-list">
      <li
        v-for="menuItem in navMenuItems"
        :key="menuItem.navName"
        class="nav-menu-row"
        :class="{ 'nav-menu-row--active': activeRegionPath && menuItem.regionPath === activeRegionPath }"
      >
        <span class="nav-menu-name">
          <span class="nav-menu-wine-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <path d="M7 3h10v2c0 3.87-2.13 6.82-5 7.74V18h3v2H9v-2h3v-5.26C9.13 11.82 7 8.87 7 5V3z"
                fill="currentColor" />
            </svg>
          </span>
          <button
            type="button"
            class="nav-menu-name-text"
            :aria-current="activeRegionPath && menuItem.regionPath === activeRegionPath ? 'true' : undefined"
            @click.stop="handleSelect(menuItem)"
          >
            {{ menuItem.navName }}{{ menuItem.capitalLabel }}
          </button>
        </span>
        <span class="nav-menu-arrow" aria-hidden="true">›</span>
      </li>
    </ul>
  </nav>
</template>
