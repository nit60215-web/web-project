import * as mars3d from 'mars3d'
import * as Cesium from 'mars3d-cesium'
import { base64ToImageUrl } from '@/utils'

class mapUtil {
  mapInstance
  drawLayer
  taskRangeLayer // 添加任务范围图层
  wmsLayer // 添加 WMS 图层引用
  fieldGraphicLayer // 外业调查图层
  resultLayer // 反演结果图层
  constructor(map) {
    if (map) this.mapInstance = map
    else throw new Error('constructor参数不能为空！')

    this.drawLayer = new mars3d.layer.GraphicLayer()
    this.mapInstance.addLayer(this.drawLayer)

    // 初始化任务范围图层
    this.taskRangeLayer = new mars3d.layer.GraphicLayer()
    this.mapInstance.addLayer(this.taskRangeLayer)
    // this.clickHandler = null;  // 等待getTimeSeriesData接口实现

    this.fieldGraphicLayer = new mars3d.layer.GraphicLayer({
      id: 'fieldPoint',
    })
    this.mapInstance.addLayer(this.fieldGraphicLayer)

    // 生态参量图层组
    this.ecologicalGroupLayer = new mars3d.layer.GroupLayer()
    this.mapInstance.addLayer(this.ecologicalGroupLayer)

    // 结果反演
    this.resultLayer = new mars3d.layer.ImageLayer()
    this.mapInstance.addLayer(this.resultLayer)
  }

  /**
   * 加载生态参量-- 两个生态参量数据加载时解决了闪动的问题
   */
  addEcologicalData(data, callback, isflyTo = true) {
    const { imagedata, xmin, xmax, ymin, ymax } = data
    console.log(data)
    const imgUrl = base64ToImageUrl(`data:image/png;base64,${imagedata}`)
    console.log('imgUrl', imgUrl)
    let currentImgLayer =
      this.ecologicalGroupLayer.getLayerById('currentImgLayer')
    if (!currentImgLayer) {
      currentImgLayer = new mars3d.layer.ImageLayer({
        id: 'currentImgLayer',
        zIndex: 10,
        rectangle: {
          xmin,
          ymin,
          xmax,
          ymax,
        },
        url: imgUrl,
        pickEnabled: true,
        // invertColor: true,//反色
      })
      this.ecologicalGroupLayer.addLayer(currentImgLayer)
      currentImgLayer.readyPromise.then((layer) => {
        if (callback) {
          callback(currentImgLayer)
        }
      })
    } else {
      // 如果存在就直接更改
      let nextImgLayer = new mars3d.layer.ImageLayer({
        id: 'nextImgLayer',
        zIndex: currentImgLayer.zIndex - 1,
        rectangle: {
          xmin,
          ymin,
          xmax,
          ymax,
        },
        url: imgUrl,
        pickEnabled: true,
        // invertColor: true,//反色
      })
      this.ecologicalGroupLayer.addLayer(nextImgLayer)
      // 加个延时器 防止闪动
      setTimeout(() => {
        currentImgLayer.remove(true)
        nextImgLayer.id = 'currentImgLayer'
        nextImgLayer.zIndex = 10
        if (callback) {
          callback(nextImgLayer)
        }
      }, 300)
    }

    isflyTo && this.mapInstance.flyToExtent({ xmin, ymin, xmax, ymax })
  }

  // 清除生态参量
  clearEcological() {
    // this.mapInstance.viewer.entities.removeById("ecologicalImgLayer");
    this.ecologicalGroupLayer.removeAllLayer()
    // if (this.mapInstance.getLayerById("ecologicalImgLayer")) {
    //   this.mapInstance.removeLayer(
    //     this.mapInstance.getLayerById("ecologicalImgLayer")
    //   );
    // }
  }

  // 开始绘制
  async startDrawGraphic(callbackClick) {
    this.removeDrawGraphic()
    await this.drawLayer.startDraw({
      id: 'fenceId',
      type: 'polygon',
      style: {
        color: 'rgba(7, 22, 60, 1)',
        opacity: 0.1,
        outline: true,
        outlineColor: 'orange',
        outlineWidth: 4,
        clampToGround: true,
      },
      success: (graphic) => {
        callbackClick(graphic)
      },
    })
  }

  // 删除绘制
  async removeDrawGraphic() {
    if (this.drawLayer) {
      console.log('zoule==========', this.drawLayer)
      this.drawLayer.clear()
    }
  }

  // 添加点击事件处理（等待getTimeSeriesData接口实现）
  // addClickHandler(callback) {
  //   this.removeClickHandler(); // 移除之前的点击事件
  //   this.clickHandler = this.mapInstance.on('click', (event) => {
  //     const cartesian = event.position;
  //     if (cartesian) {
  //       const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
  //       const longitude = Cesium.Math.toDegrees(cartographic.longitude);
  //       const latitude = Cesium.Math.toDegrees(cartographic.latitude);
  //       const height = cartographic.height;
  //
  //       callback({
  //         x: longitude,
  //         y: latitude,
  //         z: height
  //       });
  //     }
  //   });
  // }

  // 移除点击事件（等待getTimeSeriesData接口实现）
  // removeClickHandler() {
  //   if (this.clickHandler) {
  //     this.clickHandler();
  //     this.clickHandler = null;
  //   }
  // }

  // 添加任务范围
  addTaskRange(data) {
    // 清除之前的范围
    this.taskRangeLayer.clear()

    // 创建多边形
    const polygon = new mars3d.graphic.PolygonPrimitive({
      positions: data.position,
      style: {
        fill: true,
        color: '#00d8ff',
        opacity: 0.3,
        outline: true,
        outlineColor: '#00d8ff',
        outlineWidth: 4,
        outlineOpacity: 1,
        clampToGround: true,
        label: {
          text: data.taskName,
          font_family: 'PangMen',
          color: '#ffff00',
          font_size: 18,
          setHeight: 400,
        },
      },
    })

    // 添加到图层
    this.taskRangeLayer.addGraphic(polygon)
    // 定位到范围
    this.taskRangeLayer.flyTo()
  }

  // 清除任务范围
  clearTaskRange() {
    if (this.taskRangeLayer) {
      this.taskRangeLayer.clear()
    }
  }

  // 添加 WMS 图层
  addWMSLayer(wmsUrl, layerName) {
    // // 清除之前的图层
    // if (this.mapInstance.getLayerById('wmsLayer')) {
    //   this.mapInstance.removeLayer(this.mapInstance.getLayerById('wmsLayer'))
    // }

    // // 创建 WMS 图层
    // this.wmsLayer = new mars3d.layer.WmsLayer({
    //   id: "wmsLayer",
    //   layers: layerName,
    //   url: wmsUrl,
    //   parameters: {
    //     transparent: true,
    //     format: "image/png",
    //     styles: "432",
    //   },
    //   flyTo: true,
    // });
    // console.log(this.wmsLayer)
    // // 添加图层
    // this.mapInstance.addLayer(this.wmsLayer)

    // 清除之前的图层
    if (this.mapInstance.getLayerById('wmsLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('wmsLayer'))
    }

    // 创建 WMS 图层
    this.wmsLayer = new mars3d.layer.WmsLayer({
      id: 'wmsLayer',
      name: '',
      url: wmsUrl,
      layers: layerName,
      parameters: {
        transparent: true,
        format: 'image/png',
        version: '1.1.1', // 使用1.1.1版本
        tiled: true, // 启用分块
      },
      crs: 'EPSG:4326', // 或者根据您的数据使用 EPSG:32649
      flyTo: true,
    })

    // 添加事件监听
    this.wmsLayer.on(mars3d.EventType.load, (event) => {
      console.log('WMS图层加载成功', event)
    })

    this.wmsLayer.on(mars3d.EventType.error, (event) => {
      console.error('WMS图层加载失败', event)
    })

    // 添加图层
    this.mapInstance.addLayer(this.wmsLayer)
    // this.mapInstance.flyTo(this.wmsLayer)
  }

  // 清除 WMS 图层
  clearWMSLayer() {
    if (this.wmsLayer) {
      this.mapInstance.removeLayer(this.wmsLayer)
      this.wmsLayer = null
    }
  }

  // 加载外业数据
  addInvestigateData(data) {
    data.forEach((item) => {
      const attr = {}
      attr['经度'] = item.longitude
      attr['纬度'] = item.latitude
      attr[
        '调查值'
      ] = `${item.investigateValue} ${item.fieldSurvey.investigateUnit}`
      const graphic = new mars3d.graphic.PointPrimitive({
        position: [item.longitude, item.latitude],
        style: {
          color: 'blue',
          pixelSize: 10,
          outlineWidth: 0,
          clampToGround: true,
          outlineColor: '#fff',
          outlineWidth: 1,
          clampToGroundExact: true,
          highlight: {
            type: mars3d.EventType.click, // 默认为鼠标移入高亮，也可以指定click单击高亮
            pixelSize: 15,
            outlineColor: '#ff0000',
            outlineWidth: 2,
          },
        },
        popup: mars3d.Util.getTemplateHtml({
          title: '调查信息',
          template: 'all',
          attr,
        }),
      })
      this.fieldGraphicLayer.addGraphic(graphic)
    })
    this.fieldGraphicLayer.flyTo()
  }

  // 清除外业数据
  clearInvestigateData() {
    if (this.fieldGraphicLayer) {
      this.fieldGraphicLayer.clear()
    }
  }

  // 清除外业数据
  clearInvestigateData() {
    if (this.fieldGraphicLayer) {
      this.fieldGraphicLayer.clear()
    }
  }

  // 清除反演结果
  clearResult() {
    if (this.resultLayer) {
      this.resultLayer.clear()
    }
  }
}

export default mapUtil
