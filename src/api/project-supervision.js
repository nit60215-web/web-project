import request from '@/utils/request'

// 工程监管模块相关接口

// 示范工程总览页面相关接口

/**
 * 查询所有示范工程信息
 * @returns {Promise}
 */
export function getAllDemonstrationProjects(query) {
  return request({
    url: '/supervision/trialProject',
    method: 'get',
    params: query
  })
}

/**
 * 查询所有示范工程传感器状态信息
 * @returns {Promise}
 */
export function getAllSensorStatus() {
  return request({
    url: '/supervision/trialProject/sensor',
    method: 'get',
  })
}

/**
 * 根据id查询指定示范工程详细信息
 * @param {object} params - 查询参数
 * @param {string|number} params.id - 示范工程ID
 * @returns {Promise}
 */
export function getProjectDetailById(topicId) {
  return request({
    url: '/supervision/trialProject/details',
    method: 'get',
    params: {
      topicId,
    },
  })
}

/**
 * 查询指定示范工程现场拍摄照片
 * @param {object} params - 查询参数
 * @param {string|number} params.id - 示范工程ID
 * @returns {Promise}
 */
export function getProjectPhotos(topicId) {
  return request({
    url: '/supervision/trialProject/images',
    method: 'get',
    params: {
      topicId,
    },
  })
}

/**
 * 查询指定示范工程监测指标
 * @param {object} params - 查询参数
 * @param {string|number} params.id - 示范工程ID
 * @returns {Promise}
 */
export function getProjectMonitoringIndicators(topicId) {
  return request({
    url: '/supervision/trialProject/monitoringIndex',
    method: 'get',
    params: {
      topicId,
    },
  })
}

/**
 * 查询指定工程最新传感器数据
 * @param {object} params - 查询参数
 * @param {string|number} params.id - 示范工程ID
 * @returns {Promise}
 */
export function getLatestSensorData(topicId) {
  return request({
    url: '/supervision/trialProject/latestSensorData',
    method: 'get',
    params: {
      topicId,
    },
  })
}

// 边坡角监测点数据相关接口

/**
 * 查询边坡角监测点信息
 * @returns {Promise}
 */
export function getSlopeAngleMonitoringPoints(monitorIndexId, subTopicId) {
  return request({
    url: '/supervision/slopeAngle/monitorPoints',
    method: 'get',
    params: {
      monitorIndexId,
      subTopicId,
    },
  })
}

/**
 * 查询边坡角测量数据
 * @param {object} params - 查询参数
 * @returns {Promise}
 */
export function getSlopeAngleMeasurementData(slopeId) {
  return request({
    url: '/supervision/slopeAngle/measure',
    method: 'get',
    params: {
      slopeId,
    },
  })
}

/**
 * 新增边坡角监测点数据
 * @param {object} params - 新增参数
 * @param {string|number} params.monitorIndexId - 监测指标ID
 * @param {string|number} params.subTopicId - 子工程ID
 * @param {string|number} params.slopeName - 监测点名称
 * @param {string|number} params.startLongitude - 开始经度
 * @param {string|number} params.endLongitude - 结束经度
 * @param {string|number} params.startLatitude - 开始纬度
 * @param {string|number} params.endLatitude - 结束纬度
 * @param {string|number} params.startHeight - 开始高度
 * @param {string|number} params.endHeight - 结束高度
 * @returns {Promise}
 */
export function addSlopeAngleMonitoringData(params) {
  return request({
    url: '/supervision/slopeAngle/monitorPoints',
    method: 'post',
    data: params,
  })
}

/**
 * 更新边坡角监测点数据
 * @param {object} params - 更新参数
 * @param {string|number} params.monitorIndexId - 监测指标ID
 * @param {string|number} params.subTopicId - 子工程ID
 * @param {string|number} params.slopeName - 监测点名称
 * @param {string|number} params.startLongitude - 开始经度
 * @param {string|number} params.endLongitude - 结束经度
 * @param {string|number} params.startLatitude - 开始纬度
 * @param {string|number} params.endLatitude - 结束纬度
 * @param {string|number} params.startHeight - 开始高度
 * @param {string|number} params.endHeight - 结束高度
 * @returns {Promise}
 */
export function updateSlopeAngleMonitoringData(data) {
  return request({
    url: '/supervision/slopeAngle/monitorPoints',
    method: 'put',
    data: data,
  })
}

/**
 * 删除边坡角监测点数据
 * @param {object} params - 删除参数
 * @param {string|number} params.slopeId - 监测点ID
 * @returns {Promise}
 */
export function deleteSlopeAngleMonitoringData(slopeId) {
  return request({
    url: '/supervision/slopeAngle/monitorPoints',
    method: 'delete',
    params: {
      slopeId,
    },
  })
}



// 现场采样数据相关接口

/**
 * 查询指定子工程和指定监测指标的现场采样数据
 * @param {object} params - 查询参数
 * @returns {Promise}
 */
export function getFieldSamplingData(monitorIndexId, subTopicId) {
  return request({
    url: '/supervision/spotSample',
    method: 'get',
    params: {
      monitorIndexId,
      subTopicId,
    },
  })
}

// 生态影像数据相关接口

/**
 * 查询指定子工程和指定监测指标的生态影像数据
 * @param {object} params - 查询参数
 * @returns {Promise}
 */
export function getEcologicalImageData(data) {
  return request({
    url: '/supervision/ecologicalImage',
    method: 'get',
    params: data,
  })
}

// 子工程相关接口

/**
 * 查询指定主工程的所有子工程信息
 * @param {object} params - 查询参数
 * @param {string|number} params.id - 主工程ID
 * @returns {Promise}
 */
export function getSubProjects(topicId) {
  return request({
    url: '/supervision/subTopic/all',
    method: 'get',
    params: {
      topicId,
    },
  })
}

/** */
/**
 * 查询指定子工程的拍摄照片
 * @param {object} params - 查询参数
 * @param {string|number} params.subTopicId - 子工程ID
 * @returns {Promise}
 */
export function getSubProjectPhotos(subTopicId) {
  return request({
    url: '/supervision/siteShootingImage',
    method: 'get',
    params: {
      subTopicId,
    },
  })
}

// 监测指标相关接口
/**
 * 查询指定子工程的监测指标
 * @param {object} params - 查询参数
 * @param {string|number} params.subTopicId - 子工程ID
 * @returns {Promise}
 */
export function getSubProjectMonitoringIndicators(subTopicId) {
  return request({
    url: '/supervision/indicators/sub',
    method: 'get',
    params: {
      subTopicId,
    },
  })
}

/**
 * 查询所有示范工程监测指标
 */
export function getAllProjectMonitoringIndicators() {
  return request({
    url: '/supervision/indicators/topic',
    method: 'get',
  })
}

/**
 * 查询指定监测指标对应测量方式
 * @param {object} params - 查询参数
 * @param {string|number} params.indexId - 监测指标ID
 * @returns {Promise}
 */
export function getMonitoringIndexMeasurementMethods(indexId) {
  return request({
    url: '/supervision/indicators/measurement',
    method: 'get',
    params: {
      indexId,
    },
  })
}

// 传感器相关接口
/**
 * 传感器查询
 * @param {object} params - 查询参数
 * @param {string|number} params.mineId - 项目ID
 * @param {string|number} params.runningState - 运行状态 0-运行中 1-已停止
 * @param {string|number} params.sensorType - 传感器类型 01-物候相机 02-气象站 03-粉尘检测仪
 * @returns {Promise}
 */
export function searchSensor(params) {
  return request({
    url: '/iot/sensor',
    method: 'get',
    params,
  })
}

/**
 * 查询所有传感器
 */
export function getAllSensors() {
  return request({
    url: '/iot/sensor/all',
    method: 'get',
  })
}
/**
 * 查询传感器当天数据
 */
export function getDustDay(params) {
  return request({
    url: '/iot/dust/dayAvg',
    method: 'get',
    params,
  })
}/**
 * 查询传感器当周数据
 */
export function getDustYear(params) {
  return request({
    url: '/iot/dust/yearAvg',
    method: 'get',
    params,
  })
}
/**
 * 查询传感器当月数据
 */
export function getDustMonth(params) {
  return request({
    url: '/iot/dust/monthAvg',
    method: 'get',
    params,
  })
}
/**
 * 查询起沙风速仪当天数据
 */
export function getWindDay(params) {
  return request({
    url: '/iot/sandBlownSpeed/day',
    method: 'get',
    params,
  })
}/**
 * 查询起沙风速仪当周数据
 */
export function getWindYear(params) {
  return request({
    url: '/iot/sandBlownSpeed/year',
    method: 'get',
    params,
  })
}
/**
 * 查询起沙风速仪当月数据
 */
export function getWindMonth(params) {
  return request({
    url: '/iot/sandBlownSpeed/month',
    method: 'get',
    params,
  })
}
/**
 * 查询土壤侵蚀监测站当天数据
 */
export function getSoilDay(params) {
  return request({
    url: '/iot/soilErosion/day',
    method: 'get',
    params,
  })
}/**
 * 查询土壤侵蚀监测站当周数据
 */
export function getSoilYear(params) {
  return request({
    url: '/iot/soilErosion/year',
    method: 'get',
    params,
  })
}
/**
 * 查询土壤侵蚀监测站当月数据
 */
export function getSoilMonth(params) {
  return request({
    url: '/iot/soilErosion/month',
    method: 'get',
    params,
  })
}