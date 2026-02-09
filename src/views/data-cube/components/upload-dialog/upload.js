import {
  getPresignedPartUrl,
  mergeFile,
  getUploadedParts,
  checkFile,
  uploadPart,
} from '@/api/file-link.js'
import {
  saveSatelliteAttr,
  saveUavsAttr,
  saveEcologialAttr,
} from '@/api/home/data-manage.js'
import axios from 'axios'

import SparkMD5 from 'spark-md5'
import { computeFileMD5 } from './compute.js'
// 使用 crypto-js 计算 MD5
// 工具：把 Blob 读成 ArrayBuffer（Promise 化）
function readBlobAsArrayBuffer(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsArrayBuffer(blob)
  })
}

// 🔥 核心：使用预签名URL直接上传分片到MinIO
async function uploadChunkWithPresignedUrl(presignedUrl, chunk) {
  try {
    console.log(`开始使用预签名URL上传分片，大小: ${chunk.size} bytes`)

    // 直接使用axios向预签名URL上传分片数据
    const response = await axios.put(presignedUrl, chunk.chunk, {
      headers: {
        'Content-Type': 'application/octet-stream',
      },
      // 不处理响应数据，避免处理大型响应
      responseType: 'text',
    })
    console.log('MinIO上传响应状态:', response.status, response.statusText)

    if (response.status >= 200 && response.status < 300) {
      console.log('分片直接上传到MinIO成功')
      return { success: true }
    } else {
      // axios中错误信息在response.data中，而不是通过text()方法获取
      const errorText = response.data || '未知错误'
      console.error('MinIO上传失败:', response.status, errorText)
      return { success: false, error: `MinIO上传失败: ${response.status}` }
    }
  } catch (error) {
    console.error('预签名URL上传异常:', error)
    return { success: false, error: error.message || '上传异常' }
  }
}

// 检测上传进度
async function checkFileExistence(bucketName, fileId, fileName) {
  try {
    const response = await checkFile({ bucketName, fileId, fileName })
    return response.data.exists
  } catch (error) {
    console.error('秒传检测失败:', error)
    return false
  }
}

// 查看已上传分片
async function getUploadedChunks(fileId) {
  try {
    const response = await getUploadedParts(fileId)
    console.log('获取已上传分片响应:', response)

    if (response.data && Array.isArray(response.data)) {
      return response.data
    }
    return []
  } catch (error) {
    console.error('获取已上传分片失败:', error)
    return []
  }
}

// 合并分片
async function mergeUploadedParts(fileId, fileName, bucketName, totalChunks,partNames) {
  try {
    // 构建partNames数组
    const response = await mergeFile({
      fileId,
      fileName,
      partNames,
      bucketName,
    })
    return response.data
  } catch (error) {
    console.error('合并分片失败:', error)
    throw error
  }
}

// 上传卫星数据
export const uploadSatelliteData = async (params) => {
  const {
    dataSource,
    dataTime,
    epsgCode,
    mineId,
    productName,
    productType,
    satelliteType,
    spatialCoverage,
    bandSituation,
    cloudCoverage,
    file,
    originalImagePath,
    productLevel,
    satelliteId,
    minioBucketName,
    minioFileName,
  } = params

  try {
    const formData = new FormData()
    formData.append('dataSource', dataSource)
    formData.append('dataTime', dataTime)
    formData.append('epsgCode', epsgCode)
    formData.append('mineId', mineId)
    formData.append('productName', productName)
    formData.append('productType', productType)
    formData.append('satelliteType', satelliteType)
    formData.append('spatialCoverage', spatialCoverage)
    formData.append('bandSituation', bandSituation)
    formData.append('cloudCoverage', cloudCoverage)
    formData.append('file', file)
    formData.append('originalImagePath', originalImagePath)
    formData.append('productLevel', productLevel)
    formData.append('satelliteId', satelliteId)
    formData.append('minioBucketName', minioBucketName)
    formData.append('minioFileName', minioFileName)

    const response = await saveSatelliteAttr(params)
    return response
  } catch (error) {
    console.log(error)
  }
}

// 上传无人机数据
export const uploadUavData = async (params) => {
  const {
    dataType,
    epsgCode,
    mineId,
    saveType,
    spatialCoverage,
    uavName,
    uavTime,
    uavId,
    ...rest
  } = params

  try {
    const formData = new FormData()
    formData.append('dataType', dataType)
    formData.append('epsgCode', epsgCode)
    formData.append('mineId', mineId)
    formData.append('saveType', saveType)
    formData.append('spatialCoverage', spatialCoverage)
    formData.append('uavName', uavName)
    formData.append('uavTime', uavTime)
    formData.append('uavId', uavId)
    const response = await saveUavsAttr(params)
    return response
  } catch (error) {
    console.log(error)
  }
}

// 上传生态参量
export const uploadEcologialData = async (params) => {

  let params_upload = {
    mineId: params.mineId,
    fileName: params.fileName,
    spatialCoverage: params.spatialCoverage,
    ecologicalCategory: params.dataCode,
    dataTime: params.dataTime,
    epsgCode: params.epsgCode,
    resolution: params.resolution,
  }
  try {

    const response = await saveEcologialAttr(params_upload)
    return response
  } catch (error) {
    console.log(error)
  }
}

/**
 * 生成分片 chunkId: MD5(`${fileName}_${fileSize}_${index}_${timestamp}`)
 */
export function genChunkId(file, index, timestamp) {
  const base = `${file.name}_${file.size}_${index}_${timestamp}`
  return SparkMD5.hash(base)
}

/**
 * 并发控制工具（可复用）
 */
async function runWithConcurrency(tasks, concurrency = 4) {
  const executing = []

  for (const task of tasks) {
    const promise = Promise.resolve()
      .then(task)
      .finally(() => {
        const index = executing.indexOf(promise)
        if (index !== -1) executing.splice(index, 1)
      })
    executing.push(promise)

    if (executing.length >= concurrency) {
      await Promise.race(executing)
    }
  }

  return Promise.allSettled(executing)
}

export async function uploadLargeFile(file, options = {}) {
  const {
    bucketName,
    onProgress = () => {},
    chunkSize = 64 * 1024 * 1024,
    maxConcurrency = 5,
    fileName = file.name,
  } = options

  console.time('整个上传流程耗时')
  const totalChunks = Math.ceil(file.size / chunkSize)

  // 第一步：计算整文件 MD5
  console.time('整文件 MD5 计算')
  const fileId = await computeFileMD5(file, 64 * 1024 * 1024)
  console.timeEnd('整文件 MD5 计算')

  const fileInfo = { fileId, fileName, bucketName }

  // 第二步：秒传检测
  const exists = await checkFileExistence(bucketName, fileId, fileName)
  if (exists) {
    onProgress(100)
    return {
      success: true,
      fileId,
      fileName,
      fileSize: file.size,
      isSecondPass: true,
    }
  }

  // 第三步：获取已上传分片（断点续传）
  const uploadedIndices = new Set(await getUploadedChunks(fileId))
  let completedCount = uploadedIndices.size
  onProgress(Math.floor((completedCount / totalChunks) * 100))

  // ==============================
  // 🟢 阶段 1：并行获取所有预签名 URL
  // ==============================
  console.log('开始并行获取预签名 URL...')
  const presignedUrls = new Array(totalChunks) // 索引对应 chunkIndex
  const partNames = new Array(totalChunks) // 索引对应 chunkIndex

  const urlTasks = []
  for (let i = 0; i < totalChunks; i++) {
    if (uploadedIndices.has(i)) {
      presignedUrls[i] = null // 已上传，跳过
      continue
    }

    urlTasks.push(async () => {
      const start = i * chunkSize
      const end = Math.min(start + chunkSize, file.size)
      const chunkBlob = file.slice(start, end)
      const buffer = await readBlobAsArrayBuffer(chunkBlob)
      const chunkId = SparkMD5.ArrayBuffer.hash(buffer)

      const res = await getPresignedPartUrl({
        bucketName: fileInfo.bucketName,
        objectName: `${fileInfo.fileId}/${fileInfo.fileName}-${i}`,
        fileId: fileInfo.fileId,
        chunkIndex: i,
        fileName: fileInfo.fileName,
      })

      if (!res.data?.url) throw new Error(`分片 ${i} 获取预签名 URL 失败`)
      presignedUrls[i] = res.data.url
      partNames[i] = res.data.objectName
      console.log(`✅ 分片 ${i} 预签名 URL 获取成功`)
    })
  }

  // 并行获取 URL（可适当提高并发，比如 10）
  if (urlTasks.length > 0) {
    const urlResults = await runWithConcurrency(urlTasks, 30)
    const failedUrl = urlResults.find((r) => r.status === 'rejected')
    if (failedUrl) {
      console.error('获取预签名 URL 失败:', failedUrl.reason)
      onProgress(0)
      return { success: false, error: '获取上传地址失败，请重试' }
    }
  }

  // ==============================
  // 🟢 阶段 2：并行上传所有分片
  // ==============================
  console.log('开始并行上传分片...')
  const uploadTasks = []

  for (let i = 0; i < totalChunks; i++) {
    if (uploadedIndices.has(i) || !presignedUrls[i]) continue

    uploadTasks.push(async () => {
      const start = i * chunkSize
      const end = Math.min(start + chunkSize, file.size)
      const chunkBlob = file.slice(start, end)

      const result = await uploadChunkWithPresignedUrl(presignedUrls[i], {
        chunk: chunkBlob,
        size: end - start,
      })

      if (!result.success) {
        throw new Error(result.error || `分片 ${i} 上传失败`)
      }

      completedCount++
      const progress = Math.min(
        100,
        Math.floor((completedCount / totalChunks) * 100)
      )
      onProgress(progress)

      return { index: i, success: true }
    })
  }

  if (uploadTasks.length > 0) {
    const uploadResults = await runWithConcurrency(uploadTasks, maxConcurrency)
    const failedUpload = uploadResults.find((r) => r.status === 'rejected')
    if (failedUpload) {
      console.error('上传分片失败:', failedUpload.reason)
      onProgress(0)
      return {
        success: false,
        error: failedUpload.reason?.message || '上传失败',
      }
    }
  }

  // 第四步：合并分片
  console.log('所有分片上传完成，开始合并...')
  await mergeUploadedParts(fileId, fileName, bucketName, totalChunks,partNames)
  onProgress(100)
  console.timeEnd('整个上传流程耗时')

  return {
    success: true,
    fileId,
    fileName,
    fileSize: file.size,
  }
}
