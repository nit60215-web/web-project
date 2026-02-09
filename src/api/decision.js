import request from '@/utils/request'

//斑块查询接口
export function getPatchList(data) {
  return request({
    url: "/ers/patch/search",
    method: "get",
    params: data,
  });
}

//斑块查询接口
export function getPlanByPatchId(data) {
  return request({
    url: "/ers/scheme/search",
    method: "get",
    params: data,
  });
}

//查询草本植物信息
export function getGrassList() {
  return request({
    url: "/ers/plant/herbage",
    method: "get"
  });
}

//查询木本植物信息
export function getWoodList() {
  return request({
    url: "/ers/plant/xylophyta",
    method: "get"
  });
}

// 新增生态修复方案
/**
 * @param patchId  int 退化斑块Id 
 * @param repairScheme object 修复方案
 * @param schemeId int 生态修复方案Id
 */
export function addScheme(data) {
  return request({
    url: '/ers/scheme/create',
    method: 'post',
    data,
  })
}

// 更新生态修复方案
/**
 * @param patchId  int 退化斑块Id 
 * @param repairScheme object 修复方案
 * @param schemeId int 生态修复方案Id
 */
export function updateScheme(data) {
  return request({
    url: '/ers/scheme/update',
    method: 'put',
    data,
  })
}

// 单价管理查询
export function selectPriceList(data) {
  return request({
    url: '/ers/template/listAll',
    method: 'get'
  })
}

// 单价管理新增
export function addPrice(data) {
  return request({
    url: '/ers/template/add',
    method: 'post',
    data: data
  })
}

// 单价管理修改
export function updatePrice(data) {
  return request({
    url: '/ers/template/update',
    method: 'put',
    data: data
  })
}

// 单价管理删除
export function deletePrice(id) {
  return request({
    url: `/ers/template/delete/${id}`,
    method: 'delete'
  })
}



