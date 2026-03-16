<template>
  <div style="padding: 30px; max-width: 700px; margin: 0 auto;">
    <h3>智能文件上传（≤50M普通 / >50M分片）</h3>
    <input type="file" @change="handleFileChange" multiple />

    <div
        v-for="(item, idx) in uploadList"
        :key="idx"
        style="margin-top: 15px; padding: 10px; border: 1px solid #eee;"
    >
      <div>{{ item.file.name }}</div>

      <div style="background:#eee;height:6px;border-radius:3px; margin: 6px 0;">
        <div
            style="height:6px;background:#409eff;border-radius:3px;transition:width 0.2s;"
            :style="{ width: item.percent + '%' }"
        ></div>
      </div>

      <div style="font-size:12px;color:#666;display:flex;gap:10px;">
        <span>进度：{{ item.percent }}% {{ item.mode === 'normal' ? '普通上传' : '分片上传' }}</span>

        <!-- 只有分片上传才显示暂停/恢复 -->
        <button v-if="item.mode === 'chunk' && !item.paused" @click="pause(item)">暂停</button>
        <button v-else-if="item.mode === 'chunk' && item.paused" @click="resume(item)">恢复</button>

        <button
            style="color:red;border:none;background:none;cursor:pointer"
            @click="handleDelete(item, idx)"
        >
          删除
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import {
  uploadMinio2,
  uploadChunk,
  mergeChunks,
  deleteMinio
} from '@/api/minio';

export default {
  data () {
    return {
      uploadList: [],
      chunkSize: 5 * 1024 * 1024, // 分片大小5MB
      maxNormalSize: 50 * 1024 * 1024 // 50MB 分界线
    };
  },
  methods: {
    // 选择文件
    handleFileChange (e) {
      const files = e.target.files;
      if (!files.length) return;

      for (let i = 0; i < files.length; i++) {
        this.createTask(files[i]);
      }
      e.target.value = '';
    },

    // 创建上传任务（自动判断大小）
    createTask (file) {
      const fileId = file.name + '-' + file.size + '-' + file.lastModified;
      const isBigFile = file.size > this.maxNormalSize;

      const task = {
        file,
        fileId,
        percent: 0,
        currentChunk: 0,
        totalChunks: isBigFile ? Math.ceil(file.size / this.chunkSize) : 1,
        paused: false,
        finalFileName: '',
        mode: isBigFile ? 'chunk' : 'normal' // 模式：chunk / normal
      };

      this.uploadList.push(task);

      // 根据大小选择上传方式
      if (isBigFile) {
        this.startChunkUpload(task); // 分片
      } else {
        this.startNormalUpload(task); // 普通
      }
    },

    // =============== 普通上传（≤50MB） ===============
    async startNormalUpload (task) {
      try {
        const res = await uploadMinio2(task.file, null, null, (progress) => {
          task.percent = Math.floor((progress.loaded / progress.total) * 100);
        });

        if (res.code === 200) {
          task.percent = 100;
          task.finalFileName = res.fileName;
          this.$message.success('上传完成：' + task.file.name);
        }
      } catch (err) {
        console.error('普通上传失败', err);
      }
    },

    // =============== 分片上传（>50MB） ===============
    async startChunkUpload (task) {
      const {
        file,
        fileId,
        totalChunks
      } = task;

      for (let i = task.currentChunk; i < totalChunks; i++) {
        if (task.paused) return;

        const start = i * this.chunkSize;
        const end = Math.min(start + this.chunkSize, file.size);
        const chunk = file.slice(start, end);

        try {
          await uploadChunk(chunk, fileId, i, file.size);
          task.currentChunk = i + 1;
          task.percent = Math.round((task.currentChunk / task.totalChunks) * 100);

          if (task.currentChunk >= totalChunks) {
            const res = await mergeChunks(fileId, file.name, totalChunks);
            if (res.code === 200) {
              task.percent = 100;
              task.finalFileName = res.fileName;
              this.$message.success('上传完成：' + file.name);
            }
          }
        } catch (err) {
          console.error('分片上传失败', err);
        }
      }
    },

    // 暂停（仅分片）
    pause (task) {
      task.paused = true;
    },

    // 恢复（仅分片）
    resume (task) {
      task.paused = false;
      this.startChunkUpload(task);
    },

    // 删除
    async handleDelete (item, index) {
      item.paused = true;
      try {
        if (item.percent === 100 && item.finalFileName) {
          await deleteMinio(item.finalFileName);
        }
        this.uploadList.splice(index, 1);
        this.$message.success('删除成功');
      } catch (err) {
        this.$message.error('删除失败');
      }
    }
  }
};
</script>
