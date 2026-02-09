import request from '@/utils/request'

/**
 * 查询剥采排复范围信息
 * @param {*} params satelliteId 卫星ID
 * @param {*} params category 类别区域类型1: 剥离区2: 采空区3: 排土场4: 复垦区
 * @returns
 */
export function getGreenMinesData(params) {
  return request({
    url: '/stripping/area/search',
    method: 'get',
    params,
  })
}

/**
 * 获取卫星列表
 * @param dataSource
 * @param endTime
 * @param mineId
 * @param productLevel 
 * @param productName 
 * @param productType
 * @param satelliteType 
 * @param stratTime
 * @returns 
 */
export function getSatelliteList(params) {
  return request({
    url: '/backend/satellite/search',
    method: 'get',
    params,
  })
}
