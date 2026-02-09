import request from '@/utils/request'

//设备总列表
export function getDustDeviceList(data) {
  return request({
    url: "/safety/api/dustDevice/list",
    method: "get",
    params: data,
  });
}

//获取所有设备的最新一条数据
export function getNewDustData(data) {
  return request({
    url: "/safety/api/dustData/lastData",
    method: "get",
    params: data
  });
}

//根据deviceId获取时限数据
export function getDustDataAll(data) {
  return request({
    url: "/safety/api/dustData/all",
    method: "get",
    params: data
  });
}

//根据TrackId获取无人机轨迹数据
export function getUavDataByTrackId(data) {
  return request({
    url: "/safety/api/dustUavData/all",
    method: "get",
    params: data
  });
}

//根据TrackId获取矿卡轨迹数据
export function getCarDataByTrackId(data) {
  return request({
    url: "/safety/api/dustCarData/all",
    method: "get",
    params: data
  });
}