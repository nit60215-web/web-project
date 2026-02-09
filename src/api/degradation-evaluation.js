import request from '@/utils/request';

// 退化等级评价相关接口

/**
 * 开始退化等级评价
 * @param {object} data - 评价参数
 * @param {number} data.areaId - 区域ID
 * @param {string} data.evaluationType - 评价类型
 * @param {object} data.params - 评价参数配置
 * @returns {Promise}
 */
export function startDegradationEvaluation(data) {
  return request({
    url: '/ers/degradation/evaluation/start',
    method: 'post',
    data: data
  });
}

/**
 * 获取评价进度
 * @param {object} params - 查询参数
 * @param {string} params.evaluationId - 评价任务ID
 * @returns {Promise}
 */
export function getEvaluationProgress(params) {
  return request({
    url: '/ers/degradation/evaluation/progress',
    method: 'get',
    params: params
  });
}

/**
 * 获取评价结果
 * @param {object} params - 查询参数
 * @param {string} params.evaluationId - 评价任务ID
 * @returns {Promise}
 */
export function getEvaluationResult(params) {
  return request({
    url: '/ers/degradation/evaluation/result',
    method: 'get',
    params: params
  });
}

/**
 * 确认评价结果
 * @param {object} data - 确认数据
 * @param {string} data.evaluationId - 评价任务ID
 * @param {boolean} data.confirmed - 是否确认
 * @returns {Promise}
 */
export function confirmEvaluationResult(data) {
  return request({
    url: '/ers/degradation/evaluation/confirm',
    method: 'post',
    data: data
  });
}

/**
 * 重新评价
 * @param {object} data - 重新评价参数
 * @param {string} data.evaluationId - 原评价任务ID
 * @param {object} data.params - 新的评价参数配置
 * @returns {Promise}
 */
export function reevaluateDegradation(data) {
  return request({
    url: '/ers/degradation/evaluation/reevaluate',
    method: 'post',
    data: data
  });
}

/**
 * 获取退化评价指标
 * @returns {Promise}
 */
export function getEvaluationIndicators() {
  return request({
    url: '/ers/degradation/evaluation/indicators',
    method: 'get'
  });
}
