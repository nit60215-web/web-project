import * as mars3d from 'mars3d'
import * as Cesium from 'mars3d-cesium'
import * as turf from '@turf/turf'
// import WKT from "terraformer-wkt-parser";

class mapUtil {
  mapInstance
  // 矿边界图层
  mineBoundaryLayer
  // 课题范围图层
  plaqueLayer
  basicLayer
  mapSplit
  oldBasemap
  // 双屏对比相关
  sideBySideContainer
  leftMapInstance
  rightMapInstance
  isSideBySideMode = false
  constructor(map) {
    if (map) this.mapInstance = map
    else throw new Error('constructor参数不能为空！')

    // 单个煤矿的图册组
    this.mineGroupLayer = new mars3d.layer.GroupLayer({
      show: true,
    })
    this.mapInstance.addLayer(this.mineGroupLayer)

    // 创建边坡图层
    this.mineBoundaryLayer = new mars3d.layer.GraphicLayer()
    this.mapInstance.addLayer(this.mineBoundaryLayer)

    // 创建课题范围图层
    this.plaqueLayer = new mars3d.layer.GraphicLayer()
    this.mapInstance.addLayer(this.plaqueLayer)
    this.basicLayer = new mars3d.layer.GraphicLayer()
    this.mapInstance.addLayer(this.basicLayer)
  }
// 清除默认边界
  clearBasicBoundaries() {
    if (this.basicLayer) {
      this.basicLayer.clear()
    }

  }
  //添加修复板块
  addRepairBoundary(data){
    // 多边形（贴地）
    data.geometry.coordinates.forEach((item,index)=>{
      const graphic = new mars3d.graphic.PolygonPrimitive({
        id: 'repair'+data.properties.id+'-'+index,
        positions: item, // 二维坐标
        style: {
          fill: true,
          color: data.properties.color,
          opacity: 0.9,
          outline: false,
          outlineColor: '#fff',
          outlineWidth: 2,
          clampToGround: true, // ← 关键！
        },
      })
      this.basicLayer.addGraphic(graphic)
    })

  }
  // 添加退化斑块
  addPlaque(data, callbackClick) {
    const polygonJson = JSON.parse(data.spatialCoverage)
    const polygon = turf.polygon(polygonJson.coordinates)
    const center = turf.centerOfMass(polygon)
    const pointGraphic = new mars3d.graphic.BillboardEntity({
      position: center.geometry.coordinates,
      style: {
        image: data.degradationLevel == 0 ? "img/marker/qd.png" : data.degradationLevel == 1 ? 'img/marker/zd.png' : 'img/marker/mzd.png',
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        clampToGround: true,
      },
      attr: data
    })
    const graphic = new mars3d.graphic.PolygonPrimitive({
      id: 'plaque' + data.fid,
      attr: data,
      positions: polygonJson.coordinates,
      style: {
        fill: true,
        color: data.degradationLevel == 0 ? "yellow" : data.degradationLevel == 1 ? 'orange' : 'red',
        opacity: 0.3,
        outline: true,
        outlineColor: data.isPlan == 0 ? '#fff':'#67C23A',
        outlineWidth: 2,
        outlineOpacity: 1,
        // outlineStyle: {
        //   materialType: mars3d.MaterialType.PolylineDash,
        // },
        // clampToGround: true,
        label: {
          text: data.isPlan == 0 ? '未生成修复方案':'',
          font_family: "PangMen",
          color: data.isPlan == 0 ? '#fff':'#409EFF',
          font_size: 16,
          setHeight: 400,
          clampToGround: true,
        }
      },
    })
    this.plaqueLayer.addGraphic(pointGraphic)
    this.plaqueLayer.addGraphic(graphic)

    // 为标题点和多边形分别添加不同的点击事件
    pointGraphic.on(mars3d.EventType.click, (e) => {
      // console.log("eeeeee",e)
      callbackClick(e.graphic.options.attr)
      this.flyToTopic(e.graphic.options.attr.id)
    })

    graphic.on(mars3d.EventType.click, (e) => {
      callbackClick(e.graphic.options.attr)
      this.flyToTopic(e.graphic.options.attr.id)
    })
  }

  // 根据id飞向目标地
  flyToTopic(id) {
    this.plaqueLayer.getGraphicById('plaque' + id).flyTo({ scale:1.6 })
  }

  // 视角返回
  flyToReturn() {
    this.plaqueLayer.flyTo({ scale: 1.5 })
  }

  // 清除topiclayer
  clearTopicsRange() {
    if (this.plaqueLayer) {
      this.plaqueLayer?.clear()
    }
  }

  // 卷帘对比
  rollerBlindCompare() {
    if (this.mapSplit) {
      return
    }
    this.oldBasemap = this.mapInstance.basemap
    this.mapInstance.basemap = null
    this.mapSplit = new mars3d.control.MapSplit({
      leftLayer: [
        { name: '天地图卫星', type: 'tdt', layer: 'img_d' },
        {
          name: '0918工地模型',
          type: '3dtiles',
          url: 'https://data.mars3d.cn/3dtiles/qx-gongdi-0918/tileset.json',
          position: { alt: 26.6 },
          maximumScreenSpaceError: 1,
          popup: '我是left侧模型',
        },
      ],
      rightLayer: [
        { name: '天地图卫星', type: 'tdt', layer: 'img_d' },
        {
          name: '1108工地模型',
          type: '3dtiles',
          url: 'https://data.mars3d.cn/3dtiles/qx-gongdi-1108/tileset.json',
          position: { alt: 26.6 },
          maximumScreenSpaceError: 1,
          popup: '我是right侧模型',
        },
      ],
    })
    this.mapInstance.addControl(this.mapSplit)
    this.mapInstance.flyToPoint(
      new mars3d.LngLatPoint(118.65795, 32.160865, 504.7),
      { heading: 357.2, pitch: -57.4 }
    )
    this.mapSplit.on(mars3d.EventType.mouseMove, function (event) {
      console.log('拖动了mapSplit控件', event)
    })

    window.mapSplit = this.mapSplit // only for test

    // 增加2个div文本
    const addHTML = `
      <div style="position: absolute;top: 150px;left: -335px;width: 300px;height: 48px;line-height: 48px;border-radius: 3px;background-color: rgba(0,0,0,.6);font-size: 16px;color: #fff;text-align: center;pointer-events: none;"> 左侧影像：2022年9月18日航拍影像 </div>
      <div style="position: absolute;top: 150px;left: 45px;width: 300px;height: 48px;line-height: 48px;border-radius: 3px;background-color: rgba(0,0,0,.6);font-size: 16px;color: #fff;text-align: center;pointer-events: none;"> 右侧影像：2022年11月8日航拍影像 </div>
    `
    const splitter = mars3d.DomUtil.parseDom(addHTML, true)
    this.mapSplit.container.appendChild(splitter)
  }

  // 双屏对比
  sideBySideCompare(leftUrl, rightUrl) {
    if (this.isSideBySideMode) return
    if (!leftUrl || !rightUrl) return console.error('双屏对比数据URL不能为空')

    this.isSideBySideMode = true

    this.oldBasemap = this.mapInstance.basemap

    // 从主图取到底图配置
    let baseOpt
    try {
      baseOpt = this.mapInstance?.basemap?.toJSON?.()
    } catch (_) {}
    const basemaps = [baseOpt]

    // 父容器
    const parent = document.createElement('div')
    parent.style.cssText = 'position:absolute;inset:0;display:flex;'
    parent.innerHTML = `
      <div id="leftMap"  style="flex:1;height:100%;position:relative;"></div>
      <div id="rightMap" style="flex:1;height:100%;position:relative;border-left:2px solid rgba(255,255,255,.25)"></div>
    `
    parent.id = 'sideBySideCompare'
    this.mapInstance.container.appendChild(parent)

    // 左右地图——使用与主图一致的 basemap
    const commonScene = {
      center: {
        lat: 32.160865,
        lng: 118.65795,
        alt: 504.7,
        heading: 357.2,
        pitch: -57.4,
      },
      globe: { show: true },
    }

    this.leftMapInstance = new mars3d.Map('leftMap', {
      basemaps,
      scene: commonScene,
    })
    this.rightMapInstance = new mars3d.Map('rightMap', {
      basemaps,
      scene: commonScene,
    })

    // 加载不同期的 3D Tiles
    const leftTiles = new mars3d.layer.TilesetLayer({
      name: '0918工地模型',
      type: '3dtiles',
      url: 'https://data.mars3d.cn/3dtiles/qx-gongdi-0918/tileset.json',
      position: { alt: 26.6 },
      maximumScreenSpaceError: 1,
      popup: '左侧模型',
    })

    const rightTiles = new mars3d.layer.TilesetLayer({
      name: '1108工地模型',
      type: '3dtiles',
      url: 'https://data.mars3d.cn/3dtiles/qx-gongdi-1108/tileset.json',
      position: { alt: 26.6 },
      maximumScreenSpaceError: 1,
      popup: '右侧模型',
    })

    this.leftMapInstance.addLayer(leftTiles)
    this.rightMapInstance.addLayer(rightTiles)

    // 视角同步
    // this.leftMapInstance.scene.camera = this.rightMapInstance.scene.camera

    // 飞到目标位置
    leftTiles.on(mars3d.EventType.load, function (event) {
      console.log('leftTiles加载完成', event)
      this.leftMapInstance.flyToPoint(
        new mars3d.LngLatPoint(118.65795, 32.160865, 504.7),
        { heading: 357.2, pitch: -57.4 }
      )
    })

    rightTiles.on(mars3d.EventType.load, function (event) {
      console.log('rightTiles加载完成', event)
      this.rightMapInstance.flyToPoint(
        new mars3d.LngLatPoint(118.65795, 32.160865, 504.7),
        { heading: 357.2, pitch: -57.4 }
      )
    })

    // 在左侧地图添加文本
    const leftTextHTML = `
          <div style="position: absolute; top: 150px; right:45px; width: 300px; height: 48px; line-height: 48px; border-radius: 3px; background-color: rgba(0, 0, 0, .6); font-size: 16px; color: #fff; text-align: center; pointer-events: none;">
            左侧影像：2022年9月18日航拍影像
          </div>
        `
    const leftText = mars3d.DomUtil.parseDom(leftTextHTML, true)
    console.log(leftText)
    this.leftMapInstance.container.appendChild(leftText)

    // 在右侧地图添加文本
    const rightTextHTML = `
          <div style="position: absolute; top: 150px; left: 45px; width: 300px; height: 48px; line-height: 48px; border-radius: 3px; background-color: rgba(0, 0, 0, .6); font-size: 16px; color: #fff; text-align: center; pointer-events: none;">
            右侧影像：2022年11月8日航拍影像
          </div>
        `
    const rightText = mars3d.DomUtil.parseDom(rightTextHTML, true)
    this.rightMapInstance.container.appendChild(rightText)
  }

  // 销毁对比
  clearCompare() {
    // 销毁卷帘对比
    if (this.mapSplit) {
      this.mapInstance.removeControl(this.mapSplit)
      this.mapSplit = null
    }
    // 销毁左右地图容器
    if (this.leftMapInstance) {
      this.leftMapInstance.destroy()
      this.leftMapInstance = null
    }
    if (this.rightMapInstance) {
      this.rightMapInstance.destroy()
      this.rightMapInstance = null
    }
    // 移除左侧和右侧地图的 DOM 元素
    const leftDiv = document.getElementById('leftMap')
    const rightDiv = document.getElementById('rightMap')
    const parent = document.getElementById('sideBySideCompare')
    if (parent) {
      parent.remove() // 移除地图容器
    }
    this.mapInstance.basemap = this.oldBasemap
    this.flyToReturn()

    // 重置模式标志位
    this.isSideBySideMode = false
  }
}

export default mapUtil
