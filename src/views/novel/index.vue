<template>
  <div class="container">
    <!-- 输入区域 -->
    <el-card shadow="hover">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-input
              v-model="htmlInput"
              type="textarea"
              :rows="10"
              placeholder="粘贴完整ul+所有li代码"
          ></el-input>
        </el-col>
        <el-col :span="24" style="margin-top: 15px">
          <el-button type="primary" @click="initData" :loading="loading">清空</el-button>
          <el-button type="primary" @click="runAll" :loading="loading">批量全自动执行抓取</el-button>
          <el-button class="" @click="handleClick">执行</el-button>
        </el-col>

      </el-row>
    </el-card>

    <!-- 分组URL展示 + 统一复制按钮 -->
    <el-card shadow="hover" style="margin-top: 20px" v-if="allUrl1 || allUrl2 || allUrl3">
      <!-- 一级链接组 -->
      <div class="url-group">
        <div class="group-title">一级链接合集: {{allUrlList1.length}}</div>
        <el-input
            v-model="allUrl1"
            type="textarea"
            :rows="4"
            readonly
            placeholder="暂无数据"
        ></el-input>
        <el-button size="small" icon="el-icon-copy-document" @click="copyText(allUrl1)" style="margin-top: 8px">
          复制全部一级链接
        </el-button>
      </div>

      <!-- 二级链接组 -->
      <div class="url-group">
        <div class="group-title">二级链接合集: {{allUrlList2.length}}</div>
        <el-input
            v-model="allUrl2"
            type="textarea"
            :rows="4"
            readonly
            placeholder="暂无数据"
        ></el-input>
        <el-button size="small" icon="el-icon-copy-document" @click="copyText(allUrl2)" style="margin-top: 8px">
          复制全部二级链接
        </el-button>
      </div>

      <!-- 三级链接组 -->
      <div class="url-group">
        <div class="group-title">三级链接(iframe)合集: {{allUrlList3.length}}</div>
        <el-input
            v-model="allUrl3"
            type="textarea"
            :rows="4"
            readonly
            placeholder="暂无数据"
        ></el-input>
        <el-button size="small" icon="el-icon-copy-document" @click="copyText(allUrl3)" style="margin-top: 8px">
          复制全部三级链接
        </el-button>
      </div>
    </el-card>

    <!-- 日志输出区域 -->
    <el-card shadow="hover" style="margin-top: 20px">
      <div class="log-box" ref="logBox">{{ logContent }}</div>
    </el-card>
  </div>
</template>

<script>
import axios from 'axios';
import * as cheerio from 'cheerio';
export default {
  name: 'CaptureTool',
  data () {
    return {
      htmlInput: '',
      logContent: '',
      loading: false,
      // 分组汇总链接，每行一条
      allUrl1: '',
      allUrlList1: [],
      allUrl2: '',
      allUrlList2: [],
      allUrl3: '',
      allUrlList3: [],
      parser: new DOMParser()
    };
  },
  methods: {
    initData () {
      this.logContent = '';
      this.htmlInput = '';
      this.allUrl1 = '';
      this.allUrl2 = '';
      this.allUrl3 = '';
      this.allUrlList1 = [];
      this.allUrlList2 = [];
      this.allUrlList3 = [];
    },
    runAll () {
      this.allUrl1 = '';
      this.allUrl2 = '';
      this.allUrl3 = '';
      this.allUrlList1 = [];
      this.allUrlList2 = [];
      this.allUrlList3 = [];
      const pastedHtml = this.htmlInput.trim();
      if (!pastedHtml) {
        alert('请先在输入框中粘贴 HTML 列表代码！');
        return;
      }

      this.processHtml(pastedHtml);
    },
    async copyText (text) {
      if (!text.trim()) {
        this.$message.warning('暂无内容可复制');
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        this.$message.success('复制成功');
      } catch (err) {
        // 兼容低版本浏览器
        const input = document.createElement('input');
        input.value = text;
        document.body.appendChild(input);
        input.select();
        document.execCommand('Copy');
        document.body.removeChild(input);
        document.body.removeChild(input);
        this.$message.success('复制成功');
      }
    },
    // 日志输出函数
    log (msg) {
      this.logContent += msg + '\n';
    },
    download () {},
    handleClick () {
      this.log('🔗 [3/3] 三级级获取列表开始');
      this.allUrlList2.forEach((item) => {
        try {
          axios({
            method: 'get',
            url: item.url.replace('https://www.pp', '/appPP')
          })
            .then(response => {
              const res = response.data;
              const $ = cheerio.load(res);

              // 1. 定位到包含目标 script 的父级 div
              const $videoDiv = $('.stui-player__video.clearfix');

              // 2. 提取 div 内部的所有 script 标签
              const $scripts = $videoDiv.find('script');

              let targetUrl = null;

              const that = this;
              // 3. 遍历 script 标签，查找包含 'thisUrl' 的代码块
              $scripts.each(function (i, elem) {
                const scriptContent = $(this).html(); // 获取 script 标签内的文本内容

                // 4. 使用正则表达式匹配 thisUrl 的值
                // 正则解释: thisUrl\s*=\s*"([^"]+)"
                // \s* 匹配任意空白字符（空格、换行等）
                // "([^"]+)" 匹配双引号内的任意非双引号字符，并将其捕获为第一组
                const match = scriptContent.match(/thisUrl\s*=\s*"([^"]+)"/);

                if (match && match[1]) {
                  targetUrl = match[1]; // 成功捕获到 URL 值
                  const url = targetUrl.replace('https://pp', 'https://pp2');

                  that.log(`🔗 [3/3] 三级级获取列表链接: ${url}`);
                  that.allUrl3 += `${item.title},${url}` + '\n';
                  that.allUrlList3.push({ url: url, title: item.title });
                  return false; // 找到后跳出遍历循环
                }
              });

              if (targetUrl === null) {
                console.log('未找到 thisUrl 的定义');
              }
            })
            .catch(error => {
              console.error('Error:', error);
            });
        } catch (error) {
          console.error('Error:', error);
        }
      });
      this.$nextTick(() => {
        console.log('that.allUrlList3', this.allUrlList3);
      });
    },

    // 核心解析逻辑
    async processHtml (htmlString) {
      const doc = this.parser.parseFromString(htmlString, 'text/html');
      // 寻找目标链接
      const firstLinks = doc.querySelectorAll('a.stui-vodlist__thumb.lazyload');

      if (firstLinks.length === 0) {
        this.log('❌ 未在粘贴的内容中找到目标链接 (a.stui-vodlist__thumb.lazyload)');
        return;
      }

      this.log(`🎯 成功找到 ${firstLinks.length} 个目标链接，开始处理...\n`);

      for (const link of firstLinks) {
        const firstHref = link.getAttribute('href');
        const title = link.getAttribute('title');
        this.allUrl1 += firstHref + '\n';
        this.allUrlList1.push({ url: firstHref, title });
        this.log(`🔗 [1/3] 获取列表链接: ${firstHref}`);
        try {
          axios({
            method: 'get',
            url: firstHref.replace('https://www.pp', '/appPP')
          })
            .then(response => {
              // console.log('response', response);
              const result = [];
              const res = response.data;
              const $ = cheerio.load(res);
              // const { info, title: tempTitle, author: tempAuthor, path: pt } = titleInfo;
              const titleInfo = {
                info: '.btn.btn-primary'
              };
              const that = this;
              // const that = this;
              $(`${titleInfo.info}`).each(function (i, elem) {
                console.log('i', i);
                const path = elem.attribs.href;

                that.log(`🔗 [2/3] 二级获取列表链接: ${path}`);
                that.allUrl2 += path + '\n';
                that.allUrlList2.push({ title: title, url: path, id: new Date().getTime() });
              });
              this.treeData = result;
              this.loading = false;
            })
            .catch(error => {
              console.error('Error:', error);
            });
        } catch (error) {
          console.error('Error:', error);
        }
      }
    }
  }
};
</script>

<style scoped>
.container {
  padding: 20px;
}

.log-box {
  white-space: pre-wrap;
  border: 1px solid #ccc;
  padding: 10px;
  min-height: 350px;
  max-height: 500px;
  overflow-y: auto;
  font-size: 13px;
  line-height: 1.6;
}

.url-group {
  margin-bottom: 20px;
}

.group-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #303133;
}
</style>
