// utils/fastFileFingerprint.js
import SparkMD5 from 'spark-md5'

export async function computeFileMD5(file) {
  const size = file.size

  // 极小文件：直接全量计算
  if (size <= 64 * 1024) {
    const buf = await file.arrayBuffer()
    return SparkMD5.ArrayBuffer.hash(buf)
  }

  // 取：前 64KB + 后 64KB + 文件大小
  const head = await file.slice(0, 64 * 1024).arrayBuffer()
  const tail = await file.slice(-64 * 1024).arrayBuffer()

  const spark = new SparkMD5()
  spark.appendBinary(new Uint8Array(head))
  spark.appendBinary(new Uint8Array(tail))
  spark.append(size.toString()) // 防止不同大小但头尾相同

  return spark.end()
}
