<template>
  <div class="file-upload-area">
    <div
      v-for="file in files"
      :key="file.id"
      :class="['upload-file', file.status]"
    >
      <el-image
        v-if="file.previewUrl"
        :src="file.previewUrl"
        fit="cover"
        :width="28"
        :height="28"
        class="upload-preview"
      />
      <span class="upload-name">{{ file.name }}</span>
      <span v-if="file.status === 'uploading'" class="upload-spinner" />
      <span v-if="file.status === 'error'" class="upload-error">上传失败</span>
      <el-button
        class="upload-remove"
        type="danger"
        size="small"
        circle
        @click="$emit('remove', file.id)"
      >
        ×
      </el-button>
    </div>
    <el-upload
      v-if="files.length < maxFiles"
      :before-upload="handleBeforeUpload"
      :show-file-list="false"
      :multiple="true"
      :accept="accept"
      :auto-upload="false"
    >
      <el-button type="info" size="small" plain>+ 添加文件</el-button>
    </el-upload>
  </div>
</template>

<script setup lang="ts">
import type { UploadedFile } from '@ai-copilot/core'
import type { UploadRawFile } from 'element-plus/es/components/upload'

const props = withDefaults(defineProps<{
  files: UploadedFile[]
  accept?: string
  maxFiles?: number
}>(), {
  maxFiles: 5,
})

const emit = defineEmits<{
  addFiles: [files: File[]]
  remove: [fileId: string]
}>()

function handleBeforeUpload(file: UploadRawFile) {
  emit('addFiles', [file])
  return false
}
</script>

<style scoped>
.file-upload-area {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 0;
  align-items: center;
}

.upload-file {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  background: #f5f7fa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.upload-file.error {
  border-color: #f56c6c;
  background: #fef0f0;
}

.upload-preview {
  border-radius: 4px;
}

.upload-name {
  font-size: 12px;
  color: #606266;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upload-spinner {
  width: 12px;
  height: 12px;
  border: 2px solid #e4e7ed;
  border-top-color: #409eff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.upload-error {
  font-size: 11px;
  color: #f56c6c;
}

.upload-remove {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  padding: 0;
}
</style>
