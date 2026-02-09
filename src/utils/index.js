import { dayjs } from "element-plus";
import CryptoJS from "crypto-js";
/**
 * 数字格式化 将整数部分逢三一断
 * @param value
 * @returns
 */
export function numberFormat(value) {
  if (!value) {
    return "0";
  }
  const intPartFormat = value.toString().replace(/\d+/, function (n) {
    return n.replace(/(\d)(?=(?:\d{3})+$)/g, "$1,");
  }); // 将整数部分逢三一断
  return intPartFormat;
}
/**
 * 范围内随机整数
 * @param min
 * @param max
 * @returns
 */
export function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
/**
 * 将路径中重复的正斜杆替换成单个斜杆隔开的字符串
 * @param path 要处理的路径
 * @returns {string} 将/去重后的结果
 */
export const uniqueSlash = (path) =>
  path.replace(/(https?:\/)|(\/)+/g, "$1$2");

/**
* 参数处理
* @param {*} params  参数
*/
export function tansParams(params) {
  let result = ''
  for (const propName of Object.keys(params)) {
    const value = params[propName];
    var part = encodeURIComponent(propName) + "=";
    if (value !== null && typeof (value) !== "undefined") {
      if (typeof value === 'object') {
        for (const key of Object.keys(value)) {
          if (value[key] !== null && typeof (value[key]) !== 'undefined') {
            let params = propName + '[' + key + ']';
            var subPart = encodeURIComponent(params) + "=";
            result += subPart + encodeURIComponent(value[key]) + "&";
          }
        }
      } else {
        result += part + encodeURIComponent(value) + "&";
      }
    }
  }
  return result
}

// 验证是否为blob格式
export function blobValidate(data) {
  return data.type !== 'application/json'
}

/**
 * 将object中key的命名方式从下划线变为驼峰
 * @param {*} obj
 * @returns
 */
export function convertKeysToCamelCase(obj) {
  if (typeof obj !== "object" || obj === null) {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => convertKeysToCamelCase(item));
  }
  return Object.keys(obj).reduce((acc, key) => {
    let newKey = key
      .split("_")
      .map((part, index) => {
        if (index > 0) {
          return part.charAt(0).toUpperCase() + part.slice(1);
        }
        return part;
      })
      .join("");
    acc[newKey] = convertKeysToCamelCase(obj[key]);
    return acc;
  }, {});
}
/**
 * 将object中key的命名方式从驼峰变为下划线
 * @param {*} obj
 * @returns
 */
export function convertKeysToUnderscore(obj) {
  if (typeof obj !== "object" || obj === null) {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => convertKeysToUnderscore(item));
  }
  return Object.keys(obj).reduce((acc, key) => {
    let parts = key.split(/(?=[A-Z])/);
    let newKey = parts
      .map((part, index) => {
        return index === 0 ? part : part.toLowerCase();
      })
      .join("_");
    acc[newKey] = convertKeysToUnderscore(obj[key]);
    return acc;
  }, {});
}

/**
 * 获取n天以前到现在的时间范围
 * @param {*} day n天
 * @returns
 */
export function getBeforeDateRange(day) {
  let startTime,
    endTime = dayjs().format("YYYY-MM-DD HH:mm:ss");
  startTime = dayjs().subtract(day, "day").format("YYYY-MM-DD HH:mm:ss");

  return [startTime, endTime];
}

/**
 * 表格时间格式化
 */
export function formatDate(cellValue) {
  if (cellValue == null || cellValue == "") return "";
  var date = new Date(cellValue);
  var year = date.getFullYear();
  var month =
    date.getMonth() + 1 < 10
      ? "0" + (date.getMonth() + 1)
      : date.getMonth() + 1;
  var day = date.getDate() < 10 ? "0" + date.getDate() : date.getDate();
  var hours = date.getHours() < 10 ? "0" + date.getHours() : date.getHours();
  var minutes =
    date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes();
  var seconds =
    date.getSeconds() < 10 ? "0" + date.getSeconds() : date.getSeconds();
  return (
    year + "-" + month + "-" + day + " " + hours + ":" + minutes + ":" + seconds
  );
}

/**
 * This is just a simple version of deep copy
 * Has a lot of edge cases bug
 * If you want to use a perfect deep copy, use lodash's _.cloneDeep
 * @param {Object} source
 * @returns {Object}
 */
export function deepClone(source) {
  if (!source && typeof source !== "object") {
    throw new Error("error arguments", "deepClone");
  }
  const targetObj = source.constructor === Array ? [] : {};
  Object.keys(source).forEach((keys) => {
    if (source[keys] && typeof source[keys] === "object") {
      targetObj[keys] = deepClone(source[keys]);
    } else {
      targetObj[keys] = source[keys];
    }
  });
  return targetObj;
}

// file 转blob
export function fileToBlob(file) {
  // 创建 FileReader 对象
  let reader = new FileReader();
  return new Promise((resolve) => {
    // FileReader 添加 load 事件
    reader.addEventListener("load", (e) => {
      let blob;
      if (typeof e.target.result === "object") {
        blob = new Blob([e.target.result]);
      } else {
        blob = e.target.result;
      }
      console.log(Object.prototype.toString.call(blob));
      resolve(blob);
    });
    // FileReader 以 ArrayBuffer 格式 读取 File 对象中数据
    reader.readAsArrayBuffer(file);
  });
}

export function getFileExtension(filename) {
  return filename
    .slice(((filename.lastIndexOf(".") - 1) >>> 0) + 2)
    .toLowerCase();
}

export const parseFilesize = (size) => {
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)}K`;
  } else if (size < 1024 * 1024 * 1024) {
    return `${(size / 1024 / 1024).toFixed(1)}M`;
  } else {
    return `${(size / 1024 / 1024 / 1024).toFixed(1)}G`;
  }
};

export function bboxToWkt(bbox) {
  // bbox 应该是一个包含四个元素的数组，分别表示最小经度、最小纬度、最大经度、最大纬度
  if (bbox.length !== 4) {
    throw new Error(
      "Invalid bbox. The bbox should contain four elements: [minLon, minLat, maxLon, maxLat]"
    );
  }
  const minLon = Number(bbox[0]);
  const minLat = Number(bbox[1]);
  const maxLon = Number(bbox[2]);
  const maxLat = Number(bbox[3]);
  return `POLYGON((${minLon} ${minLat},${minLon} ${maxLat},${maxLon} ${maxLat},${maxLon} ${minLat},${minLon} ${minLat}))`;
}

export function bboxToGeometry(bbox) {
  // 解构 BBOX 数组
  const minX = Number(bbox[0]);
  const minY = Number(bbox[1]);
  const maxX = Number(bbox[2]);
  const maxY = Number(bbox[3]);
  // 创建一个多边形的坐标数组
  const coordinates = [
    [
      [minX, minY],
      [minX, maxY],
      [maxX, maxY],
      [maxX, minY],
      [minX, minY],
    ],
  ];
  // 创建 GeoJSON 几何对象
  const geometry = {
    type: "Polygon",
    coordinates: coordinates,
  };
  return geometry;
}

/**
 * base64 图片转本地url
 * @param {*} base64Data
 * @returns
 */
export function base64ToImageUrl(base64Data) {
  // 提取 MIME 类型
  const parts = base64Data.split(";base64,");
  const mimeType = parts[0].split(":")[1];
  const base64 = parts[1];

  // 将 Base64 数据转换为二进制数据
  const binaryData = atob(base64);
  const arrayBuffer = new ArrayBuffer(binaryData.length);
  const uint8Array = new Uint8Array(arrayBuffer);
  for (let i = 0; i < binaryData.length; i++) {
    uint8Array[i] = binaryData.charCodeAt(i);
  }

  // 创建 Blob 对象
  const blob = new Blob([arrayBuffer], { type: mimeType });

  // 生成本地图片 URL
  const imageUrl = URL.createObjectURL(blob);

  return imageUrl;
}

/**
 * 时间转换LocalDateTime格式
 * @param {*} value
 * @returns
 */
export function dataTimeToLocalDateTime(value) {
  const times = new Date(value)
  const formattedDateString = times.toISOString();
  // 验证数字是否在最大值和最小值之间
  return formattedDateString;
}

/**
 * 时间转换LocalDateTime格式
 * @param {*} value
 * @returns
 */
export function getNowLocalDateTime(value) {
  const times = new Date()
  const dateTimes = times.toISOString();
  // 验证数字是否在最大值和最小值之间
  return dateTimes;
}

/**
 * 生成随机md5
 */
export function generateMd5(length = 16) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return CryptoJS.MD5(result).toString();
}

/**
 * 将object对象转成formdata
 * @param {*} obj
 * @param {*} formData
 * @param {*} parentKey
 * @returns
 */
export function objectToFormData(
  obj,
  formData = new FormData(),
  parentKey = ""
) {
  // 处理 null 和 undefined 值
  if (obj === null || obj === undefined) {
    return formData;
  }

  // 处理数组
  if (Array.isArray(obj)) {
    obj.forEach((value, index) => {
      const key = parentKey ? `${parentKey}[${index}]` : `[${index}]`;
      objectToFormData(value, formData, key);
    });
    return formData;
  }

  // 处理对象
  if (typeof obj === "object" && !(obj instanceof File)) {
    Object.keys(obj).forEach((key) => {
      const newKey = parentKey ? `${parentKey}[${key}]` : key;
      objectToFormData(obj[key], formData, newKey);
    });
    return formData;
  }

  // 处理基本类型值
  formData.append(parentKey, obj);
  return formData;
}