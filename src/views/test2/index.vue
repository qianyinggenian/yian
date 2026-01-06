
<template>
  <div>

    <div class="test2">
      <div class="left">
        <el-button @click="add">新增</el-button>
        <el-button @click="subtract">删除</el-button>
        <el-button @click="test">测试</el-button>
        <el-button @click="test2">测试2</el-button>
        <el-button @click="test3">测试3</el-button>
        <el-button @click="test4">测试4</el-button>
        <el-button @click="test5">测试5</el-button>
        <div class="item" v-for="item in count" :key="item"></div>
      </div>
      <div class="right">

        <div class="item2" v-for="item in 50" :key="item"></div>
      </div>
    </div>
  </div>
</template>
<script>
import { listenMsg } from '@/utils/util';
import userApi from '@/api/user/userApi';
import deptApi from '@/api/dept/index';
import loginApi from '@/api/login/index';
import dictionaryApi from '@/api/dictionary/index';
// import axios from 'axios';
export default {
  components: {},
  data () {
    return {
      count: 2
    };
  },
  mounted () {
    this.removeListen = listenMsg((info) => {
      console.log('info', info);
      if (info.msg) {
        this.count = info.msg;
      }
    });
    this.test();
  },
  destroyed () {
    this.removeListen();
  },
  methods: {
    add () {
      this.count += 1;
    },
    subtract () {
      if (this.count > 0) {
        this.count -= 1;
      }
    },
    async test () {
      const { code, data } = await userApi.getInfo();
      if (code === 200) {
        console.log('data', data);
      }
    },
    async test2 () {
      const { code, data } = await userApi.getInfo2({ username: 'admin', password: '123456' });
      if (code === 200) {
        console.log('data', data);
      }
    },

    async test3 () {
      const params = {
        page: 0, // 第1页 → 传 0（Spring 0-based）
        size: 2,
        sort: 'createDate,asc' // 注意：合并为一个字符串
      };
      const { code, data } = await deptApi.listJson(params);
      if (code === 200) {
        console.log('data', data);
      }
      const list = [
        {
          id: 'root',
          name: '根节点',
          parentId: 'root',
          parentIds: 'root'
        },
        {
          id: '1-1',
          name: '1-1',
          parentId: 'root',
          parentIds: 'root'
        },
        {
          id: '1-1-1',
          name: '1-1-1',
          parentId: '1-1',
          parentIds: 'root,1-1'
        },
        {
          id: '2-1',
          name: '2-1',
          parentId: '2-1',
          parentIds: '2-1'
        },
        {
          id: '2-1-1',
          name: '2-1-1',
          parentId: '2-1',
          parentIds: 'root,2-1'
        }
      ];
    },

    async test4 () {
      const params = {
        page: 0, // 第1页 → 传 0（Spring 0-based）
        size: 10,
        sort: 'createDate,asc' // 注意：合并为一个字符串
      };
      const { code, data } = await loginApi.logout(params);
      if (code === 200) {
        console.log('data', data);
      }
    },

    async test5 () {
      const params = {};
      const { code, data } = await dictionaryApi.getTree(params);
      if (code === 200) {
        console.log('data', data);
      }
    }
  }
};
</script>
<style scoped lang="scss">
.item {
  width: 100%;
  height: 100px;
  margin-bottom: 10px;
  background: #4ade80;
  &:last-child {
    margin-bottom: 0;
  }
}
.item2 {
  width: 100%;
  height: 100px;
  margin-bottom: 10px;
  background: #4fcbf0;
  &:last-child {
    margin-bottom: 0;
  }
}
/* 隐藏默认的滚动条 */
.test2 {
  position: relative;
  .left {
    width: calc(100% - 200px - 16px);
    margin-right: 16px;
  }
  .right {
    overflow-y: auto;
    width: 200px;
    //background: #4fcbf0;
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
  }
}

/* 定制滚动条整体外观 */
::-webkit-scrollbar {
  width: 8px; /* 滚动条宽度 */
}

/* 定制滚动条轨道（滚动条本身）的背景 */
::-webkit-scrollbar-track {
  background-color: #f0f0f0; /* 背景颜色 */
}

/* 定制滚动条滑块（当前滚动位置）的背景 */
::-webkit-scrollbar-thumb {
  background-color: #999; /* 滑块颜色 */
  border-radius: 4px; /* 滑块圆角半径 */
  background-clip: padding-box; /* 让圆角不超出滚动条区域 */
}

/* 当鼠标悬停在滚动条上时，改变滑块的颜色 */
::-webkit-scrollbar-thumb:hover {
  background-color: #666; /* 悬浮时滑块颜色 */
}
</style>
