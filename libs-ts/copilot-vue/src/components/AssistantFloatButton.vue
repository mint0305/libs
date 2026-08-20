<template>
  <el-button
    type="primary"
    circle
    size="large"
    :aria-label="label"
    :style="buttonStyle"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @click="handleClick"
  >
    <span class="float-button-text">{{ label }}</span>
  </el-button>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

export interface AssistantFloatButtonProps {
  label?: string
  onClick: () => void
}

const props = withDefaults(defineProps<AssistantFloatButtonProps>(), {
  label: 'AI',
})

const position = reactive({ right: 24, bottom: 24 })
const dragging = ref(false)
const start = reactive({ x: 0, y: 0, right: 0, bottom: 0 })
const moved = ref(false)

const buttonStyle = computed(() => ({
  right: `${position.right}px`,
  bottom: `${position.bottom}px`,
  zIndex: 2147483000,
  cursor: 'grab',
  touchAction: 'none',
  position: 'fixed' as const,
}))

function onPointerDown(e: PointerEvent) {
  dragging.value = true
  moved.value = false
  start.x = e.clientX
  start.y = e.clientY
  start.right = position.right
  start.bottom = position.bottom
  ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return
  const dx = e.clientX - start.x
  const dy = e.clientY - start.y
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved.value = true
  position.right = start.right - dx
  position.bottom = start.bottom - dy
}

function onPointerUp() {
  dragging.value = false

  // 边缘吸附
  if (moved.value) {
    const threshold = 40
    const vw = window.innerWidth
    const vh = window.innerHeight
    let { right, bottom } = position

    if (right < threshold) right = 24
    if (vw - right - 40 < threshold) right = vw - 64
    if (bottom < threshold) bottom = 24
    if (vh - bottom - 40 < threshold) bottom = vh - 64

    position.right = right
    position.bottom = bottom
  }
}

function handleClick() {
  if (!moved.value) {
    props.onClick()
  }
}
</script>

<style scoped>
.float-button-text {
  font-size: 14px;
  font-weight: 600;
}
</style>
