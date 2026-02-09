import request from '@/utils/request'

export const FileBucket = {
  rgb: 'rgb-fusion-slices',
  satellite: 'satellite',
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

/**
 * 获取文件列表
 * @param {*} parameter
 * @returns
 */
export function getLinkList(parameter) {
  return request({
    url: '/file/fileLink/list',
    method: 'get',
    params: parameter,
  })
}

/**
 * 逻辑删除文件
 * @param {*} parameter
 * @returns
 */
export function delLinks(parameter) {
  return request({
    url: '/file/fileLink/deleteLogical',
    method: 'delete',
    params: parameter,
  })
}

/**
 * 下载文件
 * @param {*} parameter
 * @returns
 */
export function downloadFile(parameter) {
  return request({
    url: '/file/fileLink/download',
    method: 'get',
    params: parameter,
    responseType: 'blob',
  })
}

/**
 * 上传文件分片
 * @param bucketName  存储桶名称
 * @param fileId  文件ID
 * @param fileName  文件名
 * @param filePart  当前分片数据
 * @param chunkIndex  当前分片索引
 * @param totalChunks 总分片数
 */
export function uploadPart(parameter) {
  return request({
    url: '/backend/minio/uploadPart',
    method: 'post',
    data: parameter,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 查看当前已上传分片
 * @param fileId
 */
export function getUploadedParts(fileId) {
  return request({
    url: '/backend/minio/checkUploadedChunks',
    method: 'get',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    params: { fileId },
  })
}

/**
 * 合并文件分片
 * @param fileId
 * @param fileName
 * @param partNames
 * @param bucketName
 */
export function mergeFile(parameter) {
  return request({
    url: '/backend/minio/mergePartsPresigned',
    method: 'post',
    data: parameter,
    timeout: 0,
  })
}

/**
 * 秒传检测：判断文件是否存在
 * @param bucketName
 * @param fileId
 * @param fileName
 */
export function checkFile(params) {
  return request({
    url: '/backend/minio/checkFileExists',
    method: 'get',
    params: params,
  })
}

/**
 * 获取文件分片上传签名URL
 * @param bucketName
 * @param objectName
 * @param fileId
 * @param chunkIndex
 * @param fileName
 */
export function getPresignedPartUrl(parameter) {
  return request({
    url: '/backend/minio/getPresignedPartUrl',
    method: 'get',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    params: parameter,
  })
}
