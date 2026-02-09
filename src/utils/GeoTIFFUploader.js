// GeoTIFFUploader.js
import { ref, computed } from "vue"; // 引入 Vue 中的响应式函数和计算属性函数
import { TIFFParser } from "./geotiffParser.js"; // 引入外部的TIFF解析器类

// 定义useGeoTIFFUploader函数，负责处理GeoTIFF文件上传、解析和状态管理
export function useGeoTIFFUploader() {
  // 定义响应式变量
  const statusMessage = ref(""); // 存储状态信息（成功、错误等）
  const statusType = ref(""); // 存储状态类型（success, error, processing）
  const fileInfo = ref(null); // 存储文件信息，如文件名、坐标系等
  const rawMetadata = ref(null); // 存储解析得到的原始元数据
  const showMetadata = ref(false); // 控制是否显示元数据的标志

  // 重置状态函数，清空所有响应式变量
  const resetState = () => {
    fileInfo.value = null;
    rawMetadata.value = null;
    showMetadata.value = false;
    statusMessage.value = "";
    statusType.value = "";
  };

  // 更新状态消息和类型
  const updateStatus = (message, type) => {
    statusMessage.value = message; // 更新状态消息
    statusType.value = type; // 更新状态类型
    // 如果是成功状态，5秒后自动清除状态信息
    if (type === "success") {
      setTimeout(() => {
        statusMessage.value = "";
        statusType.value = "";
      }, 5000);
    }
  };

  // 错误处理函数，输出错误信息并更新状态
  const handleError = (error) => {
    console.error("解析错误:", error); // 打印错误到控制台
    updateStatus(`解析失败: ${error.message}`, "error"); // 更新状态为错误
  };

  // 处理文件上传函数
  const handleFileUpload = async (event) => {
    const file = event.target.files[0]; // 获取上传的第一个文件
    if (!file) return; // 如果没有文件，返回

    resetState(); // 重置状态
    updateStatus("文件解析中...", "processing"); // 更新状态为处理中

    try {
      // 记录开始时间
      const startTime = performance.now();
      // 调用TIFFParser类的静态方法解析TIFF文件头
      const header = await TIFFParser.parseTIFFHeader(file);
      // 读取IFD（图像文件目录）标签
      const tags = await TIFFParser.readIFD(
        file,
        header.firstIFDOffset,
        header.littleEndian,
        header.isBigTIFF
      );
      // 解析地理信息
      const geoData = await TIFFParser.parseGeoInfo(
        file,
        tags,
        header.littleEndian
      );

      // 获取影像宽度和高度
      // TIFF标签256和257的值存储在valueOffset字段中(当数据小于等于4字节时)
      const imageWidth = tags[256]?.valueOffset || null;
      const imageHeight = tags[257]?.valueOffset || null;

      console.log("调试信息 - 影像尺寸:", {
        width: imageWidth,
        height: imageHeight,
        tag256: tags[256],
        tag257: tags[257],
      });

      rawMetadata.value = geoData; // 保存原始地理数据

      fileInfo.value = {
        fileName: file.name, // 文件名
        ...TIFFParser.parseCoordinateSystem(geoData), // 解析坐标系信息
        bbox: TIFFParser.calculateBoundingBox(geoData, imageWidth, imageHeight), // 计算边界框
      };

      // 更新状态为成功，并显示解析耗时
      updateStatus(
        `解析成功 (${(performance.now() - startTime).toFixed(1)}ms)`,
        "success"
      );
    } catch (error) {
      handleError(error); // 如果解析过程出错，调用错误处理函数
    }
  };

  // 处理文件上传函数
  const resolveTifFile = (file) => {
    return new Promise(async (resolve, reject) => {
      if (!file) reject("文件对象是空的！"); // 如果没有文件，返回
      else {
        try {
          // 记录开始时间
          const startTime = performance.now();
          // 调用TIFFParser类的静态方法解析TIFF文件头
          const header = await TIFFParser.parseTIFFHeader(file);
          // 读取IFD（图像文件目录）标签
          const tags = await TIFFParser.readIFD(
            file,
            header.firstIFDOffset,
            header.littleEndian,
            header.isBigTIFF
          );
          // 解析地理信息
          const geoData = await TIFFParser.parseGeoInfo(
            file,
            tags,
            header.littleEndian
          );

          // 获取影像宽度和高度
          // TIFF标签256和257的值存储在valueOffset字段中(当数据小于等于4字节时)
          const imageWidth = tags[256]?.valueOffset || null;
          const imageHeight = tags[257]?.valueOffset || null;

          console.log("调试信息 - 影像尺寸:", {
            width: imageWidth,
            height: imageHeight,
            tag256: tags[256],
            tag257: tags[257],
          });

          rawMetadata.value = geoData; // 保存原始地理数据

          resolve({
            fileName: file.name, // 文件名
            ...TIFFParser.parseCoordinateSystem(geoData), // 解析坐标系信息
            bbox: TIFFParser.calculateBoundingBox(
              geoData,
              imageWidth,
              imageHeight
            ), // 计算边界框
          });

          console.log(
            `TIF解析成功 (${(performance.now() - startTime).toFixed(1)}ms)`
          );
        } catch (error) {
          // handleError(error); // 如果解析过程出错，调用错误处理函数
          reject(`解析失败: ${error.message}`);
        }
      }
    });
  };

  // 计算属性：格式化的元数据
  const formattedMetadata = computed(() => {
    return rawMetadata.value ? JSON.stringify(rawMetadata.value, null, 2) : ""; // 如果有元数据，格式化输出
  });

  // 切换显示元数据的状态
  const toggleMetadata = () => {
    showMetadata.value = !showMetadata.value; // 切换布尔值
  };

  // 返回需要暴露给外部的响应式数据和方法
  return {
    statusMessage, // 当前状态消息
    statusType, // 当前状态类型
    fileInfo, // 文件信息
    showMetadata, // 是否显示元数据
    handleFileUpload, // 文件上传处理函数
    formattedMetadata, // 格式化后的元数据
    toggleMetadata, // 切换显示元数据函数
    resolveTifFile,
  };
}
