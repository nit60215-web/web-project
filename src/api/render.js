import request from '@/utils/request'

// 获取生态图Z值取值范围以及自然断点分级法断点数据成功
/**
 * 
    jenksCount?: number;断点数据数量
    minioBucket?: string;minio桶名
    minioObject?: string;minio中某文件的文件名
 */
export function getJenksCount(params) {
  return request({
    url: '/mapRender/getTifZRange',
    method: 'get',
    params: params,
  })
}

// 获取z值范围及分类数据
/**
 * @param minioBucket minio桶名
 * @param minioObject minio中某文件的文件名
 */
export function getZRangeAndType(params) {
  return request({
    url: '/mapRender/getTifClassfi',
    method: 'get',
    params: params,
  })
}

// 全局z值范围
/**
 * @param tiffSet {
 *  minioBucket: minio桶名
 *  minioObject: minio中某文件的文件名
 * }
 * @param jenksCount 断点数据数量
 */
export function getZRange(params) {
  return request({
    url: '/mapRender/getTifGlobalZRange',
    method: 'post',
    data: params,
  })
}

// 生成渲染图
/**
 * @param minioBucket minio桶名
 * @param minioObject minio中某文件的文件名
 * @param colorTable{
 *  color,
 * val
 *
 * }
 */
export function renderImage(params) {
  return request({
    url: '/mapRender/tif2HeatMap',
    method: 'post',
    data: params,
  })
}

// 根据经纬度获取Z
/**
 * @param minioBucket minio桶名
 * @param minioObject minio中某文件的文件名
 * @param lat 纬度
 * @param lng 经度
 */
export function getZByLatLng(params) {
  return request({
    url: '/mapRender/getTifzData',
    method: 'post',
    data: params,
  })
}

// 多光谱融合切片
/**
 * @param minioBucket minio桶名
 * @param minioObject minio中某文件的文件名
 * @param bands 波段数
 */
export function getMultiSpectralSlice(params) {
  return request({
    url: '/mapRender/multisbandstif2png',
    method: 'post',
    data: params,
  })
}

/**
 * 获取rgb融合切片元数据
 */
export function getRgbTilesMetadata(params) {
  return request({
    url: '/backend/satellite/metaJson',
    method: 'get',
    params: params,
  })
}

/**
 * 缩略图生成
 * @param minioBucket minio桶名
 * @param minioObject minio中某文件的文件名
 */
export function getTifThumbnail(data) {
  return request({
    url: '/mapRender/getTifThumbnail',
    method: 'post',
    data: data,
  })
}