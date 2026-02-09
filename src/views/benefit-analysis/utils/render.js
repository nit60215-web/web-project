/**
 * MinIO 静态切片全流程加载（配合 @/api/render.js）
 * -----------------------------------------------------
 * 自动完成：
 * 1. 触发多光谱融合切片（可选）
 * 2. 拉取 meta.json 信息
 * 3. 加载 Mars3D 图层
 * 4. 绘制边界 + 飞行定位
 * 5. 支持生态分析接口扩展
 */

import * as mars3d from 'mars3d'
import * as Cesium from 'mars3d-cesium'
import {
  getJenksCount,
  getZRangeAndType,
  getZRange,
  renderImage,
  getZByLatLng,
  getMultiSpectralSlice,
} from '@/api/render'

// ========== 工具函数 ==========

function objectNameWithoutExt(fileName) {
  return fileName.replace(/\.[^.]+$/, '')
}

/** 根据 meta.json 自动创建 XyzLayer */
function addXyzLayerByMeta(map, meta, tileRoot) {
  const proj = Number(meta?.proj) || 4326
  const is4326 = proj === 4326
  const isTms = String(meta?.tiletrans || '').toLowerCase() === 'tms'
  const size = Number(meta?.tilesize ?? 256)
  const minLevel = Number(meta?.minzoom ?? 0)
  const maxLevel = Number(meta?.maxzoom ?? 18)
  const b = meta?.bounds || meta?.latLonBounds

  let urlTpl = `${tileRoot}/{z}/{x}/{y}.png`
  if (isTms) urlTpl = urlTpl.replace('{y}', '{reverseY}')

  const tilingScheme = is4326
    ? new Cesium.GeographicTilingScheme()
    : new Cesium.WebMercatorTilingScheme()

  const layer = new mars3d.layer.XyzLayer({
    name: 'MinIO 静态影像',
    url: urlTpl,
    tileWidth: size,
    tileHeight: size,
    minimumLevel: minLevel,
    maximumLevel: maxLevel,
    tilingScheme,
    rectangle: b
      ? { west: b.west, south: b.south, east: b.east, north: b.north }
      : undefined,
    show: true,
  })
  map.addLayer(layer)

  if (b) {
    map.setCameraView({
      lng: (b.west + b.east) / 2,
      lat: (b.south + b.north) / 2,
      alt: 8000,
      pitch: -45,
      heading: 0,
    })
  }
  return layer
}

/** 绘制 Polygon 边界 */
function drawCoverageBoundary(map, spatialCoverage) {
  try {
    const gj = JSON.parse(spatialCoverage)
    if (gj.type === 'Polygon' && Array.isArray(gj.coordinates)) {
      const layer = new mars3d.layer.GraphicLayer()
      map.addLayer(layer)
      layer.addGraphic(
        new mars3d.graphic.PolygonEntity({
          positions: gj.coordinates[0],
          style: {
            color: '#00ffff',
            opacity: 0.2,
            outline: true,
            outlineWidth: 3,
          },
        })
      )
      let west = 180,
        south = 90,
        east = -180,
        north = -90
      gj.coordinates[0].forEach(([lng, lat]) => {
        west = Math.min(west, lng)
        east = Math.max(east, lng)
        south = Math.min(south, lat)
        north = Math.max(north, lat)
      })
      map.flyToExtent({ xmin: west, ymin: south, xmax: east, ymax: north })
    }
  } catch (e) {
    console.warn('spatialCoverage 解析失败', e)
  }
}

// ========== 核心主流程 ==========

/**
 * 从后台返回的记录对象加载 NDVI/影像图层
 * @param {mars3d.Map} map
 * @param {Object} record 后端返回的对象，含 bucketName, fileName, spatialCoverage
 * @param {Object} options
 * @param {string} options.minioBase MinIO 基础 URL
 * @param {boolean} options.ensureTiles 是否生成切片
 * @param {string} options.bands 波段
 */
export async function loadTifToMars3D(
  map,
  record,
  {
    minioBase = 'http://127.0.0.1:9000',
    ensureTiles = false,
    bands = 'RGB',
  } = {}
) {
  const bucket = record.bucketName
  const tifObject = record.fileName
  const objectNoExt = objectNameWithoutExt(tifObject)

  // ① 可选：生成切片
  if (ensureTiles) {
    await getMultiSpectralSlice({
      minioBucket: bucket,
      minioObject: tifObject,
      bands,
    })
  }

  // ② 获取 meta.json（从 MinIO 直读）
  const metaUrl = `${minioBase}/${bucket}/${objectNoExt}/meta.json`
  const metaResp = await fetch(metaUrl).then((r) => r.json())
  const meta = metaResp?.data ?? metaResp

  // ③ 拼接瓦片根目录
  const tileRoot = `${minioBase}/${bucket}/${objectNoExt}`

  // ④ 加载影像层
  const layer = addXyzLayerByMeta(map, meta, tileRoot)

  // ⑤ 绘制边界
  if (record.spatialCoverage) drawCoverageBoundary(map, record.spatialCoverage)

  return layer
}

// ========== 分析扩展函数（按需调用） ==========

export async function fetchZRange(record, jenksCount = 7) {
  return await getJenksCount({
    minioBucket: record.bucketName,
    minioObject: record.fileName,
    jenksCount,
  })
}

export async function fetchGlobalZRange(records, jenksCount = 7) {
  return await getZRange({
    tiffSet: records.map((r) => ({
      minioBucket: r.bucketName,
      minioObject: r.fileName,
    })),
    jenksCount,
  })
}

export async function renderTifHeatMap(record, colorTable) {
  return await renderImage({
    minioBucket: record.bucketName,
    minioObject: record.fileName,
    colorTable,
  })
}

export async function getValueByLatLng(record, lng, lat) {
  return await getZByLatLng({
    minioBucket: record.bucketName,
    minioObject: record.fileName,
    lng,
    lat,
  })
}

// =========================================================
// 示例调用：
// import { loadTifToMars3D } from "@/utils/minio-tms-flow.js"
// onMounted(async () => {
//   const record = {
//     bucketName: "inversion",
//     fileName: "NDVI_2025-10-30T14:10:51.367_1506221234.tif",
//     spatialCoverage: '{"type":"Polygon","coordinates":[[[111.25,39.79],[111.28,39.79],[111.28,39.80],[111.25,39.80],[111.25,39.79]]]}'
//   }
//   await loadTifToMars3D(map3d, record, { minioBase: "http://127.0.0.1:9000" })
// })
// =========================================================
