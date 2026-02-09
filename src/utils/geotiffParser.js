// tiffParser.js
export class TIFFParser {
    // 定义TIFF文件的标签常量
    static TIFF_TAGS = {
      256: 'ImageWidth',  // 影像宽度
      257: 'ImageLength',  // 影像高度
      33922: 'ModelTiepointTag',  // 模型绑定点标签
      33550: 'ModelPixelScaleTag',  // 模型像素比例标签
      34735: 'GeoKeyDirectoryTag',  // 地理关键目录标签
      34737: 'GeoAsciiParamsTag'  // 地理ASCII参数标签
    };
  
    // 定义TIFF数据类型的字典，包括数据类型对应的字节大小和读取方法
    static DATA_TYPES = {
      1: { size: 1, reader: 'getUint8' },  // 无符号8位整数
      2: { size: 1, reader: 'getUint8' },  // 无符号8位整数
      3: { size: 2, reader: 'getUint16' },  // 无符号16位整数
      4: { size: 4, reader: 'getUint32' },  // 无符号32位整数
      12: { size: 8, reader: 'getFloat64' },  // 双精度浮点数
      16: { size: 8, reader: 'getBigUint64' }  // 无符号64位大整数
    };
  
    // 解析TIFF文件头部信息
    static async parseTIFFHeader(file) {
      const headerBlob = file.slice(0, 16);  // 获取TIFF文件的前16字节作为头部
      const buffer = await headerBlob.arrayBuffer();
      const view = new DataView(buffer);
      
      // 读取文件字节顺序（Little-endian 或 Big-endian）
      const bom = String.fromCharCode(...new Uint8Array(buffer, 0, 2));
      const version = view.getUint16(2, bom === 'II');
      const isBigTIFF = version === 43;  // 判断是否为BigTIFF文件
  
      // 校验TIFF文件格式是否有效
      if ((bom !== 'II' && bom !== 'MM') || (version !== 42 && !isBigTIFF)) {
        throw new Error('无效的TIFF文件格式');
      }
  
      // 返回TIFF文件的相关信息
      return {
        littleEndian: bom === 'II',
        isBigTIFF,
        firstIFDOffset: isBigTIFF ? 
          Number(view.getBigUint64(8, bom === 'II')) : 
          view.getUint32(4, bom === 'II')
      };
    }
  
    // 读取TIFF文件中的IFD（图像文件目录）信息
    static async readIFD(file, offset, littleEndian, isBigTIFF) {
      const getCount = isBigTIFF ? 
        (view, pos) => Number(view.getBigUint64(pos, littleEndian)) :
        (view, pos) => view.getUint16(pos, littleEndian);
  
      const countSize = isBigTIFF ? 8 : 2;
      const countBuffer = await file.slice(offset, offset + countSize).arrayBuffer();
      const numEntries = getCount(new DataView(countBuffer), 0);
      
      const entrySize = isBigTIFF ? 20 : 12;
      const entriesBuffer = await file.slice(
        offset + countSize,
        offset + countSize + numEntries * entrySize
      ).arrayBuffer();
      const view = new DataView(entriesBuffer);
  
      const tags = {};
      // 遍历IFD条目，提取标签信息
      for (let i = 0; i < numEntries; i++) {
        const entryOffset = i * entrySize;
        
        const tagId = isBigTIFF ?
          view.getUint16(entryOffset, littleEndian) :
          view.getUint16(entryOffset, littleEndian);
  
        // 提取每个条目的类型、计数和值偏移
        tags[tagId] = {
          type: view.getUint16(entryOffset + 2, littleEndian),
          count: isBigTIFF ? 
            Number(view.getBigUint64(entryOffset + 4, littleEndian)) :
            view.getUint32(entryOffset + 4, littleEndian),
          valueOffset: isBigTIFF ?
            Number(view.getBigUint64(entryOffset + 12, littleEndian)) :
            view.getUint32(entryOffset + 8, littleEndian)
        };
      }
      return tags;
    }
  
    // 解析Geo信息并提取相关坐标系和其他地理数据
    static async parseGeoInfo(file, tags, littleEndian) {
      const result = {};
      const targetTags = [33922, 33550, 34735, 34737];  // 需要解析的标签ID
  
      // 遍历目标标签并提取相应信息
      for (const tagId of targetTags) {
        const tagInfo = tags[tagId];
        if (!tagInfo) continue;
  
        const dataType = TIFFParser.DATA_TYPES[tagInfo.type];
        if (!dataType) continue;
  
        try {
          let values;
          
          // 处理ASCII类型的Geo标签
          if (tagInfo.type === 2) {
            const dataBuffer = await file.slice(
              tagInfo.valueOffset,
              tagInfo.valueOffset + tagInfo.count
            ).arrayBuffer();
            result[TIFFParser.TIFF_TAGS[tagId]] = new TextDecoder().decode(dataBuffer);
            continue;
          }
  
          // 处理其他数据类型
          const dataSize = dataType.size * tagInfo.count;
          const dataOffset = dataSize <= 4 ? tagInfo.valueOffset : tagInfo.valueOffset;
  
          const dataBuffer = await file.slice(
            dataOffset,
            dataOffset + dataSize
          ).arrayBuffer();
          const view = new DataView(dataBuffer);
  
          values = [];
          for (let i = 0; i < tagInfo.count; i++) {
            const value = view[dataType.reader](
              i * dataType.size,
              littleEndian
            );
            values.push(dataType.reader === 'getFloat64' ? value : Number(value));
          }
  
          result[TIFFParser.TIFF_TAGS[tagId]] = values.length === 1 ? values[0] : values;
        } catch (e) {
          console.warn(`解析标签 ${tagId} 时出错:`, e);
        }
      }
  
      return result;
    }
  
    // 解析坐标系信息（地理坐标系或投影坐标系）
    static parseCoordinateSystem(geoData) {
      const GEO_KEYS = {
        2048: 'GeographicTypeGeoKey',  // 地理坐标系类型
        3072: 'ProjectedCSTypeGeoKey',  // 投影坐标系类型
        2054: 'GeogAngularUnitsGeoKey',  // 地理坐标单位类型
        3076: 'ProjLinearUnitsGeoKey'  // 投影坐标单位类型
      };
  
      let coordSystem = '未知坐标系';
      let epsgCode = null;
      const coordInfo = { isProjected: false, isGeographic: false };
  
      if (geoData.GeoKeyDirectoryTag) {
        const entries = geoData.GeoKeyDirectoryTag;
        for (let i = 0; i < entries.length; i += 4) {
          const keyId = entries[i];
          const value = entries[i + 3];
  
          // 根据标签值提取坐标系信息
          switch (keyId) {
            case 3072:
              if (value !== 32767) {
                epsgCode = value;
                coordInfo.isProjected = true;
              }
              break;
            case 2048:
              if (value !== 32767) {
                epsgCode = value;
                coordInfo.isGeographic = true;
              }
              break;
            case 2054:
              coordInfo.angularUnit = value === 9102 ? '度' : '弧度';
              break;
            case 3076:
              coordInfo.linearUnit = value === 9001 ? '米' : '未知单位';
              break;
          }
        }
      }
  
      // 根据坐标系类型构建坐标系字符串
      if (coordInfo.isProjected) {
        coordSystem = `EPSG:${epsgCode}`;
      } else if (coordInfo.isGeographic) {
        coordSystem = `EPSG:${epsgCode}`;
      }
  
      if (geoData.GeoAsciiParamsTag) {
        const [mainDesc] = geoData.GeoAsciiParamsTag.split('|');
        if (mainDesc) {
          coordSystem = mainDesc.trim();
          if (epsgCode) coordSystem += ` (EPSG:${epsgCode})`;
        }
      }
  
      if (coordInfo.linearUnit) {
        coordSystem += ` - 单位：${coordInfo.linearUnit}`;
      } else if (coordInfo.angularUnit) {
        coordSystem += ` - 单位：${coordInfo.angularUnit}`;
      }
  
      return { 
        coordSystem: coordSystem || '未知坐标系',
        epsgCode: epsgCode || null
      };
    }
  
    // 计算影像的边界框（Bounding Box）
    static calculateBoundingBox(geoData, imageWidth, imageHeight) {
      if (!geoData.ModelTiepointTag || !geoData.ModelPixelScaleTag) return null;
      if (!imageWidth || !imageHeight) return null;

      const [,,, easting, northing] = geoData.ModelTiepointTag;
      const [scaleX, scaleY] = geoData.ModelPixelScaleTag;

      return [
        easting,                      // 西 (左下角 X)
        northing - scaleY * imageHeight,  // 南 (左下角 Y)
        easting + scaleX * imageWidth,    // 东 (右上角 X)
        northing                      // 北 (右上角 Y)
      ];
    }
  }