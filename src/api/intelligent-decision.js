import request from "@/utils/request";

// 生态修复智能决策相关接口
// 斑块查询
/**
 * 斑块查询
 * @param {*} params
 * @param location 1:平台 2：边坡
 * @param landUseType 1：草地 2：林地 
 * @param ecologicalProblem 地质灾害/水土流失/植被退化/土壤损伤
 * @returns
 */
export function searchPatch(params) {
  return request({
    url: '/ers/patch/search',
    method: 'get',
    params: params,
  })
}
// 查询生态修复方案
/**
 * @param patchId  int 退化斑块Id 
 * @param schemeId int 生态修复方案Id
 */
export function searchScheme(params) {
  return request({
    url: '/ers/scheme/search',
    method: 'get',
    params: params,
  })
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

// 删除生态修复方案
/**
 * @param schemeId int 生态修复方案Id
 */
export function deleteScheme(data) {
  return request({
    url: '/ers/scheme/delete',
    method: 'delete',
    data,
  })
}

// 查询草本植物
export function searchHerbage(params) {
  return request({
    url: '/ers/plant/herbage',
    method: 'get',
    params: params,
  })
}

// 查询木本植物
export function searchWoodyPlant(params) {
  return request({
    url: '/ers/plant/xylophyta',
    method: 'get',
    params: params,
  })
}
