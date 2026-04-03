import Decimal from 'decimal.js';
import { Message } from 'element-ui';
export function uniqueArray (arr, key) {
  const obj = {};
  arr = arr.reduce(function (item, next) {
    // eslint-disable-next-line no-unused-expressions
    obj[next[key]] = obj[next[key]] ? '' : item.push(next);
    // obj[next[key]] ? '' : obj[next[key]] = item.push(next);
    return item;
  }, []);
  return arr;
}

/**
 *判断对象是否是一个纯粹的对象
 */
function isPlainObject (obj) {
  return typeof obj === 'object' && Object.prototype.toString.call(obj) === '[object Object]';
}

/**
 *深度合并多个对象的方法
 */
export function deepAssign () {
  const len = arguments.length;
  let target = arguments[0];
  if (!isPlainObject(target)) {
    target = {};
  }
  for (let i = 1; i < len; i++) {
    const source = arguments[i];
    if (isPlainObject(source)) {
      for (const s in source) {
        if (s === '__proto__' || target === source[s]) {
          continue;
        }
        if (isPlainObject(source[s])) {
          target[s] = deepAssign(target[s], source[s]);
        } else {
          target[s] = source[s];
        }
      }
    }
  }
  return target;
}

/**
 * @Description 升序
 * @author qianyinggenian
 * @date 2023/10/11 011
 */
export function sortUpDate (a, b) {
  return Date.parse(a.creatDate) - Date.parse(b.creatDate);
}

/**
 * @Description 降序
 * @author qianyinggenian
 * @date 2023/10/11 011
 */
export function sortDownDate (a, b, sortValue = 'creatDate') {
  return Date.parse(b[sortValue]) - Date.parse(a[sortValue]);
}

/**
 * @Description 文件就下载
 * @author qianyinggenian
 * @date 2024/3/14
 */
export function download (blob, filename = '新建文件.xlsx') {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.style.display = 'none';
  a.click();
  document.body.removeChild(a);
}
export function getFileExtension (filename) {
  if (!filename) return '';

  // 找到最后一个点的位置
  const lastDotIndex = filename.lastIndexOf('.');

  // 如果没有点，或者点在第一个字符之前（如 .gitignore），返回空字符串
  if (lastDotIndex === -1 || lastDotIndex === 0) {
    return '';
  }

  // 截取点之后的部分并转为小写（可选，方便比较）
  return filename.slice(lastDotIndex + 1).toLowerCase();
}
/**
 * @Description 下载文件
 * @author qianyinggenian
 * @param resultValue 二进制文件流
 * @param filename 文件名
 * @date 2024/3/14
 */
export function downloadFile (resultValue, filename = '新建文本文档.txt') {
  if (resultValue) {
    const fileType = getFileExtension(filename);
    const blob = new Blob([resultValue], { type: getMimeType(fileType) });
    const downloadElement = document.createElement('a');
    const href = window.URL.createObjectURL(blob); // 创建下载的链接
    downloadElement.href = href;
    downloadElement.download = filename; // 下载后文件名
    document.body.appendChild(downloadElement);
    downloadElement.click(); // 点击下载
    document.body.removeChild(downloadElement); // 下载完成移除元素
    window.URL.revokeObjectURL(href); // 释放掉blob对象
  } else {
    this.$message.error('内容为空，不可保存');
  }
}
const mimeTypeMap = {
  // --- 常用办公文档 (Office & PDF) ---
  pdf: 'application/pdf',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  csv: 'text/csv',
  rtf: 'application/rtf', // 富文本格式

  // --- 图片格式 (Images) ---
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  ico: 'image/x-icon',
  tiff: 'image/tiff',
  tif: 'image/tiff',

  // --- 音视频格式 (Audio & Video) ---
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  mp4: 'video/mp4',
  avi: 'video/x-msvideo',
  mov: 'video/quicktime',
  wmv: 'video/x-ms-wmv',
  flv: 'video/x-flv',
  webm: 'video/webm',
  m4a: 'audio/mp4',

  // --- 压缩包 (Archives) ---
  zip: 'application/zip',
  rar: 'application/x-rar-compressed',
  '7z': 'application/x-7z-compressed',
  tar: 'application/x-tar',
  gz: 'application/gzip',

  // --- 文本与代码 (Text & Code) ---
  txt: 'text/plain',
  html: 'text/html',
  htm: 'text/html',
  css: 'text/css',
  js: 'application/javascript', // 或 text/javascript
  json: 'application/json',
  xml: 'application/xml', // 或 text/xml
  md: 'text/markdown',
  java: 'text/x-java-source',
  py: 'text/x-python',
  c: 'text/x-c',
  cpp: 'text/x-c++src',
  h: 'text/x-c',
  yaml: 'application/x-yaml',
  yml: 'application/x-yaml',

  // --- 字体 (Fonts) ---
  ttf: 'font/ttf',
  otf: 'font/otf',
  woff: 'font/woff',
  woff2: 'font/woff2',
  eot: 'application/vnd.ms-fontobject',

  // --- 其他/特殊格式 ---
  apk: 'application/vnd.android.package-archive',
  exe: 'application/x-msdownload',
  msi: 'application/x-msdownload',
  dwg: 'application/acad', // CAD文件，有时也用 application/x-autocad
  psd: 'image/vnd.adobe.photoshop',
  ai: 'application/postscript',
  eps: 'application/postscript',
  jsonld: 'application/ld+json',
  mjs: 'text/javascript',

  // --- 默认兜底 ---
  default: 'application/octet-stream'
};

// 辅助函数：根据后缀获取类型
export function getMimeType (suffix) {
  const key = suffix.toLowerCase();
  return mimeTypeMap[key] || mimeTypeMap.default;
}
/**
 * @Description 生成随机数
 * @author qianyinggenian
 * @date 2024/01/09
 */
export function generateRandomNumbers () {
  let d = new Date().getTime();
  const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (d + Math.random() * 16) % 16 | 0;
    d = Math.floor(d / 16);
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
  return uuid;
}

/**
 * @Description
 * @author qianyinggenian
 * @date 2024/4/19
 * @str str 字符串
 * @separatorChar separatorChar 分割字符
 * @isIncludes isIncludes 是否包含分割字符
 * @isLastIndex isLastIndex 是否从最后出现的分割字符
 */
export function getStr (str, separatorChar, isIncludes = false, isLastIndex = false) {
  let index = str.indexOf(separatorChar);
  if (isLastIndex) {
    index = str.lastIndexOf(separatorChar);
  } else {
    index = str.indexOf(separatorChar);
  }
  if (index !== -1) {
    const endStr = isIncludes ? str.slice(index) : str.slice(index + 1);
    const startStr = isIncludes ? str.slice(0, index + 1) : str.slice(0, index);
    return {
      endStr,
      startStr
    };
  } else {
    return '';
  }
}
/**
 * @Description 数组求和
 * @author qianyinggenian
 * @date 2024/4/26
 */
export function getArraySum (list, field) {
  if (list?.length > 0) {
    if (field) {
      return list.reduce((acc, item) => {
        return getValue(acc, item[field]);
      }, 0);
    } else {
      return list.reduce((acc, val) => {
        return getValue(acc, val);
      }, 0);
    }
  } else {
    return 0;
  }
  function getValue (acc, value) {
    const fieldType = typeof value;
    if (['number', 'string'].includes(fieldType) && Number(value)) {
      return acc + Number(value);
    } else {
      return acc;
    }
  }
}
/**
 * @Description 数据格式化
 * @author qianyinggenian
 * @date 2024/4/28
 */
export function useMoneyFormatter (val, length = 2) {
  if (val === null || val === undefined) {
    return val;
  }
  const [a, b = ''] = String(val).split('.');

  return `${a.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${`${b}0000`.slice(
      0,
      length
  )}`;
}
export function largeIntegerSum (a, b) {
  a = a.toString();
  b = b.toString();
  if (isNumericWithoutLeadingZeros(a) && isNumericWithoutLeadingZeros(b)) {
    const obj = decimalZero(String(a), String(b));
    let firstValue = obj.str1;
    let lastValue = obj.str2;
    const len = Math.max(firstValue.length, lastValue.length);
    firstValue = firstValue.padStart(len, '0');
    lastValue = lastValue.padStart(len, '0');
    let carry = 0;
    let result = '';
    for (let i = len - 1; i >= 0; i--) {
      // if (a[i] !== '.' && b[i] !== '.') {
      //   const sum = +a[i] + +b[i] + carry;
      if (firstValue[i] !== '.' && lastValue[i] !== '.') {
        const sum = +firstValue[i] + +lastValue[i] + carry;
        const r = sum % 10;
        // const carry = Math.floor(sum / 10);
        carry = Math.floor(sum / 10);
        result = r + result;
      } else {
        result = '.' + result;
      }
    }
    return result;
  }

  function isNumericWithoutLeadingZeros (str) {
    // 此正则表达式匹配整数和浮点数，不允许数字前有前导零（除了整数部分为0的情况）
    const numericPattern = /^-?(0|[1-9]\d*)((\.\d+)?([eE][+-]?\d+)?)?$/;
    return numericPattern.test(str);
  }
  function decimalZero (str1, str2) {
    const flag1 = str1.includes('.');
    const flag2 = str2.includes('.');
    if (flag1 && flag2) {
      const len1 = str1.split('.')[1].length;
      const len2 = str2.split('.')[1].length;
      const len = Math.max(len1, len2);
      if (len1 > len2) {
        str2 = str2.padEnd((len - len2) + str2.length, '0');
      }
      if (len2 > len1) {
        str1 = str1.padEnd((len - len1) + str1.length, '0');
      }
      return {
        str1,
        str2
      };
    } else if (flag1 && !flag2) {
      // 1有，2没有
      return targetValue(str2, str1, 'str2');
    } else if (!flag1 && flag2) {
      // 1没有，2有
      return targetValue(str1, str2, 'str1');
    } else {
      return {
        str1,
        str2
      };
    }
    function targetValue (currentValue, comparisonValue, filed) {
      const len1 = comparisonValue.split('.')[1].length;
      const len2 = `${currentValue}.`.length;
      const len = len1 + len2;
      currentValue = `${currentValue}.`.padEnd(len, '0');
      let params = {};
      if (filed === 'str1') {
        params = {
          str1: currentValue,
          str2: comparisonValue
        };
      } else {
        params = {
          str1: comparisonValue,
          str2: currentValue
        };
      }
      return params;
    }
  }
}
/**
 * @Description
 * @author qianyinggenian
 * @date 2024/4/29
 * @x 第一个参数值
 * @y 第二个参数值
 * @len 保留小数位数
 * @type add-加法/sub-减法/div-除法/mul-乘法
 */
export function getTargetValue (x, y, len, type = 'add') {
  return new Decimal(x)[type](new Decimal(y)).toNumber().toFixed(len);
}
/**
 * @Description 跨标签页通信
 * @author qianyinggenian
 * @date 2024/4/29
 */
const channel = new BroadcastChannel('my-channel');
/**
 * @Description 发送信息
 * @author qianyinggenian
 * @date 2024/4/29
 */
export function sendMsg (type, msg) {
  channel.postMessage({ type, msg });
}
/**
 * @Description 监听通信
 * @author qianyinggenian
 * @date 2024/4/29
 */

export function listenMsg (callback) {
  const handler = (evt) => {
    callback && callback(evt.data);
  };
  channel.addEventListener('message', handler);
  return () => {
    channel.removeEventListener('message', handler);
  };
}

export const copyText = (function () {
  if (navigator.clipboard) {
    return (text) => navigator.clipboard.writeText(text).then(() => {
      Message({
        message: '复制成功',
        type: 'success',
        duration: 3000
      });
    });
  } else {
    return (text) => {
      const input = document.createElement('input');
      input.setAttribute('value', text);
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      Message({
        message: '复制成功',
        type: 'success',
        duration: 3000
      });
    };
  }
})();

/**
 * @Description 防抖函数
 * @author qianyinggenian
 * @params method 函数
 * @params delay 延时时间-毫秒
 * @date 2024/12/30
 */
export function debounce (method, delay) {
  let timer = null;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(timer);
    timer = setTimeout(function () {
      method(context, args);
    }, delay);
  };
}
export function getMatchedNames (str, arr, label = 'displayName', value = 'displayValue') {
  if (!str) {
    return {
      nameArray: [],
      nameString: ''
    };
  }
  // 1. 将字符串按逗号分割成数组（处理空字符串/多余空格等边界情况）
  const valueList = str.split(',').map(item => item.trim()).filter(item => item);

  // 2. 遍历codeList，匹配对应的roleName
  const matchedNames = valueList.map(key => {
    // 查找数组中roleCode匹配的项
    const matchedItem = arr.find(item => item[value] === key);
    // 匹配到则返回roleName，否则返回空字符串或自定义提示
    return matchedItem ? matchedItem[label] : '';
  });

  // 3. 返回匹配结果（可根据需求选择返回数组或拼接成字符串）
  return {
    nameArray: matchedNames, // 数组形式：['哈哈', 'sdf', '测试']
    nameString: matchedNames.join(',') // 字符串形式：'哈哈,sdf,测试'
  };
}
/**
 * 将扁平列表转换为树形结构
 * @param {Array} list - 原始扁平数组
 * @param {String} rootId - 根节点的 parentId 标识，默认为 'root'
 * @returns {Array} - 树形结构数组
 */
function listToTree (list, rootId = 'root') {
  // 1. 创建映射表：key 为 id，value 为节点对象
  // 使用 Map 或者普通对象都可以，这里用普通对象
  const map = {};
  const tree = [];

  // 2. 初始化：将所有节点放入 map，并初始化 children 数组
  // 注意：这里需要深拷贝或者直接引用，通常直接引用即可，但为了安全可以浅拷贝 children
  list.forEach(item => {
    // 确保 children 存在且为数组，防止后端传 null 导致 push 报错
    item.children = item.children || [];
    map[item.id] = item;
  });

  // 3. 构建树：再次遍历，将节点挂载到父节点下
  list.forEach(item => {
    const parent = map[item.parentId];

    if (parent) {
      // 如果找到了父节点，将当前节点加入父节点的 children
      parent.children.push(item);
    } else {
      // 如果没找到父节点（即 parentId 为 root 或 找不到对应 id），视为根节点
      // 这里做一个额外判断，确保只有真正的根节点才进入 tree 数组
      if (item.parentId === rootId || !item.parentId) {
        tree.push(item);
      } else {
        // 这种情况通常是数据脏数据（父节点不存在），可以选择忽略或单独处理
        console.warn(`发现孤立节点，ID: ${item.id}, 缺失的父ID: ${item.parentId}`);
        // 也可以选择将其强行放入根节点，视业务需求而定
        // tree.push(item);
      }
    }
  });

  return tree;
}
