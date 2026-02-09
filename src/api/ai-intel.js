import request from '@/utils/request'

/**
 * 智能决策-工程造价模块查询
 * @param {}
 * @returns
 */
export function getProjectData(params) {
  return request({
    url: '/ers/template/listAll',
    method: 'get',
    params,
  })
}
// 子工程采样点按子工程ID和监控指标ID查询接口
export function getPoints(params) {
  return request({
    url: '/supervision/samplePoint',
    method: 'get',
    params,
  })
}
// 查询采样点数据
export function getPonlist(params) {
  return request({
    url: '/supervision/spotSample',
    method: 'get',
    params,
  })
}

// 新增生态修复方案
/**
 * @param patchId  int 退化斑块Id
 * @param repairScheme object 修复方案
 * @param schemeId int 生态修复方案Id
 */
export function addproformfirst(data) {
  return request({
    url: '/supervision/samplePoint/first',
    method: 'post',
    data: data,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
export function addproform(data) {
  return request({
    url: '/supervision/spotSample',
    method: 'post',
    data: data,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
// 删除采样点
/**
 * @param schemeId int 生态修复方案Id
 */
export function deletepoint(data) {
  return request({
    url: '/supervision/samplePoint',
    method: 'delete',
    params: data,
  })
}

/**
 *上传文件
 * @param {*} parameter
 * @returns
 */
export const uploadFile = (parameter) => {
  return request({
    url: '/file/fileLink/uploadLink',
    method: 'post',
    data: parameter,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000, // 增加超时时间到60秒
  })
}