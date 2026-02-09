import requestKd from "@/utils/request";

//获取所有矿山
export function getMineAll(data) {
  return requestKd({
    url: "/mine/info/searchAllInfo",
    method: "get",
    params: data,
  });
}

// 根据矿id获取矿山信息
export function getMineById(data) {
  return requestKd({
    url: "/mine/info/search",
    method: "POST",
    data: data,
  });
}

// 根据条件搜索矿山
export function searchMine(data) {
  return requestKd({
    url: "/mine/info/search",
    method: "post",
    data: data,
  });
}

// 根据矿id获取传感器数据
export function getDeviceAllById(data) {
  return requestKd({
    url: "/iot/sensor",
    method: "get",
    params: data,
  });
}

// 查询气象站数据
export function getWeatherInfo(data) {
  return requestKd({
    url: '/iot/weather',
    method: "get",
    params: data,
  })
}


// 查询粉尘监测仪数据
export function getDustInfo(data) {
  return requestKd({
    url: '/iot/dust',
    method: "get",
    params: data,
  })
}
 
// 查询物候相机数据
export function getCameraInfo(data) {
  return requestKd({
    url: '/iot/camera',
    method: "get",
    params: data,
  })
}

// 查询矿山文件
export function getMineFile(data) {
  return requestKd({
    url: "/mine/files/search",
    method: "get",
    params: data,
  });
}

// 上传矿山文件
export function uploadMineFile(data) {
  return requestKd({
    url: '/mine/files/upload',
    method: 'post',
    data: data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}


// 查询卫星文件
export function getSatelliteDataList(data) {
  return requestKd({
    url: "/backend/satellite/search",
    method: "get",
    params: data,
  });
}

// 查询wms链接
export function getWMSUrl(data) {
  return requestKd({
    url: '/integration/index/getWMSUrl',
    method: 'get',
    params: data,
  })
}

/**
 * 获取rgb融合切片元数据
 */
export function getRgbTilesMetadata(params) {
  return requestKd({
    url: '/backend/satellite/metaJson',
    method: 'get',
    params: params,
  })
}

// 查询三维模型文件
export function getUav3DtilesList(data) {
  return requestKd({
    url: "/backend/uavs/search",
    method: "get",
    params: data,
  });
}

// 获取3dtiles服务链接http://10.100.255.37/get3DtilesUrl
export function get3DtilesUrl(params) {
  return requestKd({
    url: "/backend/uavs/get3DtilesUrl",
    method: "get",
    params: params,
  });
}

// 查询传感器详细信息
export function getDeviceInfo(url,data) {
  return requestKd({
    url: url,
    method: "get",
    params: data,
  });
}