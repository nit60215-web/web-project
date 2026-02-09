import request from '@/utils/request'

/**
 * 查询生态参量数据
 * @param {*} params
 * @returns
 */
export function ecologicalQuery(params) {
  return request({
    url: '/backend/ecological/massiveData',
    method: 'get',
    params: params,
  })
}
/**
 * 更新生态参量数据
 * @param {*} params
 * @returns
 */
export function ecologicalUpdate(params) {
  return request({
    url: '/backend/ecological/update',
    method: 'put',
    data: params,
  })
}
// 删除生态参量
export function deleteEcological(params) {
  return request({
    url: '/ecological/delete',
    method: 'delete',
    data: params,
  })
}

// 获取wms服务链接
export function getWmsUrl(params) {
  return request({
    url: '/integration/index/getWMSUrl',
    method: 'get',
    params: params,
  })
}

/**
 * 查询生外业调查数据
 * @param {*} params
 * @returns
 */
export function fieldQuery(params) {
  return request({
    url: '/mine/field/search',
    method: 'get',
    params: params,
  })
}
// 查询调查数据
export function surveyQuery(params) {
  return request({
    url: '/mine/survey',
    method: 'get',
    params: params,
  })
}

export function addInvestigate(params) {
  return request({
    url: '/mine/field/upload',
    method: 'post',
    data: params,
  })
}

// 新增外业调查数据
export function addInvestigateData(params) {
  return request({
    url: '/mine/survey/upload',
    method: 'post',
    data: params,
  })
}

/**
 * 保存卫星数据的属性数据
 * @param {*} params
 * @returns
 */
export function saveSatelliteAttr(params) {
  return request({
    url: '/backend/satellite/upload',
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 0,
  })
}

/**
 * 保存无人机数据的属性数据
 * @param {*} params
 * @returns
 */
export function saveUavsAttr(params) {
  return request({
    url: '/backend/uavs/upload',
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

// 保存生态参量数据
export function saveEcologialAttr(params) {
  return request({
    url: '/backend/ecological/uploadData',
    method: 'post',
    data: params,
  })
}
// 获取3dtiles服务链接http://10.100.255.37/get3DtilesUrl
export function get3DtilesUrl(params) {
  return request({
    url: '/backend/uavs/get3DtilesUrl',
    method: 'get',
    params: params,
  })
}

// /**
//  * 调用tif处理的算法接口
//  * @param {*} params
//  * @returns
//  */
// export function getTifEcologytools(params) {
//   return request({
//     url: "/ecologytools",
//     method: "post",
//     data: params
//   });
// }

/**
 * 调用tif处理的算法接口getTifZRange
 * @param {*} params
 * @returns
 */
export function getTifZRange(params) {
  return request({
    url: '/mapRender/getTifZRange',
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 调用tif处理的算法接口getTifClassfi
 * @param {*} params
 * @returns
 */
export function getTifClassfi(params) {
  return request({
    url: '/mapRender/getTifClassfi',
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 调用tif处理的算法接口getTifGlobalZRange
 * @param {*} params
 * @returns
 */
export function getTifGlobalZRange(formData) {
  return request({
    url: '/mapRender/getTifGlobalZRange',
    method: 'post',
    data: formData,
    // headers: {
    //   'Content-Type': 'multipart/form-data',
    // },
  })
}

/**
 * 调用tif处理的算法接口getTif2HeatMap
 * @param {*} params
 * @returns
 */
export function getTif2HeatMap(params) {
  return request({
    url: '/mapRender/tif2HeatMap',
    method: 'post',
    data: params,
    // headers: {
    //   "Content-Type": "multipart/form-data",
    // },
  })
}

/**
 * 调用tif处理的算法接口getTifzData
 * @param {*} params
 * @returns
 */
export function getTifzData(params) {
  return request({
    url: '/mapRender/getTifzData',
    method: 'post',
    data: params,
    // headers: {
    //   "Content-Type": "multipart/form-data",
    // },
  })
}

/**
 * 调用tif处理的算法接口muiltsbandstif2png
 * @param {*} params
 * @returns
 */
export function getMuiltsbandstif2png(params) {
  return request({
    url: '/mapRender/muiltsbandstif2png',
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 调用tif处理的算法接口tif2thumbnail
 * @param {*} params
 * @returns
 */
export function getTif2thumbnail(params) {
  return request({
    url: '/mapRender/tif2thumbnail',
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 调用tif处理的算法接口dwg2geojsin
 * @param {*} params
 * @returns
 */
export function getDwg2geojsin(params) {
  return request({
    url: '/mapRender/dwg2geojsin',
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 开始生态参量反演
 * @param {string} mineId 矿山ID
 * @param {string} dataTime 反演时间
 * @param {string} spatialCoverage 反演范围geojson格式
 * @param {number} is 反演精度(1:高精度,0:中低精度)
 * @param {Array} ecologicalIds 反演类型编号数组
 * @param {Array} sseId 长链接id
 * @returns {Promise}
 */
export function startInversion(dataParams) {
  return request({
    url: `/backend/ecological/inversion`,
    method: 'post',
    data: dataParams,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 获取反演任务结果
 * @param {string} mineId 矿山ID
 * @returns {Promise}
 */
export function getInversionStatus(mineId) {
  return request({
    url: `/inversion/temporary_ecological/result?mineId=${mineId}`,
    method: 'get',
  })
}

/**
 * 获取矿区范围
 * @param {Object} params 参数
 * @param {string} params.mine_id 矿区ID
 * @returns {Promise}
 */
export function getMineArea(params) {
  return request({
    url: '/mine/info/search',
    method: 'post',
    data: params,
  })
}

/**
 * 调用tif处理的算法接口
 * @param {*} params
 * @returns
 */
export function getAutoUpdateTasks(params) {
  return request({
    url: '/backend/tasks/all',
    method: 'get',
    data: params,
  })
}

/**
 * 删除反演结果
 * @param {string} fileName 文件名
 * @returns {Promise}
 */
export function deleteInversionResult(fileName) {
  return request({
    url: `/inversion/temporary_ecological/delete?fileName=${fileName}`,
    method: 'delete',
  })
}

/**
 * 保存反演结果
 * @param {string} fileName 文件名
 * @returns {Promise}
 */
export function saveInversionResult(fileName) {
  return request({
    url: `/inversion/temporary_ecological/save?fileName=${fileName}`,
    method: 'get',
  })
}

/**
 * 获取 WMS 服务 URL
 * @param {string} fileName - 影像文件路径
 * @returns {Promise} - 返回 WMS 服务信息
 */
export function getWMSURLC(params) {
  return request({
    url: `/integration/index/getWMSUrl`,
    method: 'get',
    params: params,
    // baseURL: "http://10.100.255.37:8001"
  })
}

/**
 * 查询生产数据
 * @param {*} params
 * @returns
 */
export function productionQuery(params) {
  return request({
    url: '/mine/productionData/search',
    method: 'get',
    params: params,
  })
}

/**
 * 查询生态参量反演结果接口
 * @param {*} params
 * @returns
 */
export function getInversionList(params) {
  return request({
    url: '/backend/ecological/getInversion',
    method: 'get',
    params: params,
  })
}

/**
 * 删除生态参量反演结果接口
 * @param {*} data
 * @returns
 */
export function deleteInversion(data) {
  return request({
    url: `/backend/ecological/inversion/delete`,
    method: 'delete',
    params: data,
  })
}
// /backend/ecological/deleteInversion
/**
 * 保留反演结果接口
 * @param {*} fileName
 * @returns
 */
export function saveInversion(fileName) {
  return request({
    url: `/backend/ecological/saveInversion`,
    method: 'put',
    params: fileName,
  })
}
