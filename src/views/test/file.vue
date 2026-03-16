<template>
  <div style="padding: 30px;">
    <h3>MinIO 文件上传</h3>

    <!-- 上传区域 -->
    <div style="margin: 20px 0;">
      <input
          type="file"
          multiple
          @change="handleUpload"
          style="padding: 5px;"
      />
      <div style="color: #999; margin-top: 8px;">
        支持多文件上传，单文件最大 100MB
      </div>
    </div>

    <!-- 文件列表 -->
    <div v-if="fileList.length > 0" style="margin-top: 30px;">
      <h4>已上传文件</h4>
      <div
          v-for="(item, idx) in fileList"
          :key="idx"
          style="display: flex; align-items: center; gap: 15px; margin-top: 10px;"
      >
        <span>{{ item.name }}</span>
        <a :href="item.url" target="_blank" style="color: #409eff;">预览</a>
        <button
            @click="handleDel(item)"
            style="border: none; background: #f56c6c; color: #fff; padding: 3px 10px; border-radius: 3px;cursor: pointer;"
        >
          删除
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { uploadMinio, deleteMinio } from '@/api/minio';

export default {
  name: 'MinioUpload',
  data () {
    return {
      fileList: []
    };
  },
  methods: {
    // 选择文件 + 自动上传
    async handleUpload (e) {
      const files = e.target.files;
      if (!files.length) return;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await this.upload(file);
      }
      e.target.value = '';
    },

    // 上传请求
    async upload (file) {
      try {
        const res = await uploadMinio(file);
        if (res.code === 200) {
          this.fileList.push({
            name: file.name,
            fileName: res.fileName,
            url: res.url
          });
          this.$message?.success('上传成功') || console.log('上传成功');
        } else {
          this.$message?.error(res.msg) || console.log('上传失败');
        }
      } catch (err) {
        this.$message?.error('上传异常') || console.log('上传异常');
      }
    },

    // 删除文件
    async handleDel (item) {
      if (!confirm('确定删除？')) return;
      try {
        const res = await deleteMinio(item.fileName);
        if (res.code === 200) {
          this.fileList = this.fileList.filter(f => f.fileName !== item.fileName);
          this.$message?.success('删除成功');
        }
      } catch (err) {
        this.$message?.error('删除失败');
      }
    }
  }
};
</script>
