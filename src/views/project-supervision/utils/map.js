import * as mars3d from 'mars3d'
import * as Cesium from 'mars3d-cesium'
import * as turf from '@turf/turf'
import { base64ToImageUrl } from '@/utils'
// import WKT from "terraformer-wkt-parser";

class mapUtil {
  // 物联网设备
  mapInstance
  // 矿边界图层
  mineBoundaryLayer
  // 课题范围图层
  topicsLayer
  mapSplit
  oldBasemap
  measureMain // 主地图两侧变量
  // 双屏对比相关
  sideBySideContainer
  leftMapInstance
  rightMapInstance
  isSideBySideMode = false
  mapCompare // 双屏对比地图
  measureMapEx // 对比测量的变量
  slopeRangeOld
  slopeAreaOld
  plantGroupLayer
  breatheSetInv
  // 编辑模式相关
  isEditMode = false
  editModeCallback = null
  currentEditingTopic = null
  // 传感器编辑模式相关
  isSensorEditMode = false
  sensorEditModeCallback = null
  currentEditingSensor = null
  constructor(map) {
    if (map) this.mapInstance = map
    else throw new Error('constructor参数不能为空！')
    // 单个煤矿的图册组
    this.mineGroupLayer = new mars3d.layer.GroupLayer({
      show: true,
    })
    this.mapInstance.addLayer(this.mineGroupLayer)

    // 创建物联网设备图层
    // 点击土壤容重后采样点layer
    this.pointIndicatorsDustLayer = new mars3d.layer.GraphicLayer({id: 'pointIndicatorsDustLayerId'});
    this.mapInstance.addLayer(this.pointIndicatorsDustLayer);
    // 点击指标后显示的粉尘检测仪设备layer
    this.iotIndicatorsDustLayer = new mars3d.layer.GraphicLayer({id: 'iotIndicatorsDustLayerId'});
    this.mapInstance.addLayer(this.iotIndicatorsDustLayer);
    // 点击指标后显示的起沙风速仪设备layer
    this.iotIndicatorsWindLayer = new mars3d.layer.GraphicLayer({id: 'iotIndicatorsWindLayerId'});
    this.mapInstance.addLayer(this.iotIndicatorsWindLayer);
    // 点击指标后显示的土壤侵蚀监测站layer
    this.iotIndicatorsSoilLayer = new mars3d.layer.GraphicLayer({id: 'iotIndicatorsSoilLayerId'});
    this.mapInstance.addLayer(this.iotIndicatorsSoilLayer);
    // 粉尘监测仪layer
    this.iotDustLayer = new mars3d.layer.GraphicLayer({id: 'iotDustLayerId'});
    this.mapInstance.addLayer(this.iotDustLayer);

    // 物候相机layer
    this.iotCameraLayer = new mars3d.layer.GraphicLayer({id: 'iotCameraLayerId'});
    this.mapInstance.addLayer(this.iotCameraLayer);

    // 气象站layer
    this.iotQxLayer = new mars3d.layer.GraphicLayer({id: 'iotQxLayerId'});
    this.mapInstance.addLayer(this.iotQxLayer);

    // 创建边坡图层
    // this.mineBoundaryLayer = new mars3d.layer.GraphicLayer()
    // this.mapInstance.addLayer(this.mineBoundaryLayer)

    // 创建课题范围图层
    this.topicsLayer = new mars3d.layer.GraphicLayer({id: 'topicsLayerId'})
    this.mapInstance.addLayer(this.topicsLayer)

    // 生态参量图层组
    this.plantGroupLayer = new mars3d.layer.GroupLayer()
    this.mapInstance.addLayer(this.plantGroupLayer)
  }

  // 添加课题范围
  addTopicsRange(data, value, callbackClick) {
    const { callbackClickTitle, callbackClickArea, callbackClickCamera } = callbackClick
    if (data.position.type == 'MultiPolygon') {
      if (data.id == '1506221234002001') { // 立体保水-植被生态需水感知与精准灌溉
        // 标题
        const pointGraphic = new mars3d.graphic.DivGraphic({
          id: 'title' + data.id+'lt1',
          attr: data,
          position: [111.234234,39.756369], // 二维即可，clampToGround 会处理
          style: {
            html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
            offsetY: -40,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
            clampToGround: true,
            highlight: {
              type: mars3d.EventType.click,
              className: 'marsBlueGradientPnl-highlight',
            },
          },
        })
        const pointGraphic1 = new mars3d.graphic.DivGraphic({
          id: 'title' + data.id+'lt2',
          attr: data,
          position: [111.256952,39.772744], // 二维即可，clampToGround 会处理
          style: {
            html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
            offsetY: -40,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
            clampToGround: true,
            highlight: {
              type: mars3d.EventType.click,
              className: 'marsBlueGradientPnl-highlight',
            },
          },
        })
        this.topicsLayer.addGraphic(pointGraphic)
        this.topicsLayer.addGraphic(pointGraphic1)
        // 为标题点和多边形分别添加不同的点击事件
        pointGraphic.on(mars3d.EventType.click, function (e) {
          callbackClickTitle(e)
        })
        pointGraphic1.on(mars3d.EventType.click, function (e) {
          callbackClickTitle(e)
        })
      } else if (data.id == '1506221234002002') { // 排土场网格控流
        // 标题
        const pointGraphic = new mars3d.graphic.DivGraphic({
          id: 'title' + data.id+'lt3',
          attr: data,
          position: [111.239367,39.757176], // 二维即可，clampToGround 会处理
          style: {
            html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
            offsetY: -40,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
            clampToGround: true,
            highlight: {
              type: mars3d.EventType.click,
              className: 'marsBlueGradientPnl-highlight',
            },
          },
        })
        const pointGraphic1 = new mars3d.graphic.DivGraphic({
          id: 'title' + data.id+'lt4',
          attr: data,
          position: [111.255151,39.76893], // 二维即可，clampToGround 会处理
          style: {
            html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
            offsetY: -40,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
            clampToGround: true,
            highlight: {
              type: mars3d.EventType.click,
              className: 'marsBlueGradientPnl-highlight',
            },
          },
        })
        this.topicsLayer.addGraphic(pointGraphic)
        this.topicsLayer.addGraphic(pointGraphic1)
        // 为标题点和多边形分别添加不同的点击事件
        pointGraphic.on(mars3d.EventType.click, function (e) {
          callbackClickTitle(e)
        })
        pointGraphic1.on(mars3d.EventType.click, function (e) {
          callbackClickTitle(e)
        })
      } else if (data.id == '1506221234002003') { // 
        // 标题
        const pointGraphic = new mars3d.graphic.DivGraphic({
          id: 'title' + data.id+'lt5',
          attr: data,
          position: [111.236827,39.754685], // 二维即可，clampToGround 会处理
          style: {
            html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
            offsetY: -40,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
            clampToGround: true,
            highlight: {
              type: mars3d.EventType.click,
              className: 'marsBlueGradientPnl-highlight',
            },
          },
        })
        const pointGraphic1 = new mars3d.graphic.DivGraphic({
          id: 'title' + data.id+'lt6',
          attr: data,
          position: [111.250743,39.764445], // 二维即可，clampToGround 会处理
          style: {
            html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
            offsetY: -40,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
            clampToGround: true,
            highlight: {
              type: mars3d.EventType.click,
              className: 'marsBlueGradientPnl-highlight',
            },
          },
        })
        const pointGraphic2 = new mars3d.graphic.DivGraphic({
          id: 'title' + data.id+'lt7',
          attr: data,
          position: [111.243963,39.794236], // 二维即可，clampToGround 会处理
          style: {
            html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
            offsetY: -40,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
            clampToGround: true,
            highlight: {
              type: mars3d.EventType.click,
              className: 'marsBlueGradientPnl-highlight',
            },
          },
        })
        this.topicsLayer.addGraphic(pointGraphic)
        this.topicsLayer.addGraphic(pointGraphic1)
        this.topicsLayer.addGraphic(pointGraphic2)
        // 为标题点和多边形分别添加不同的点击事件
        pointGraphic.on(mars3d.EventType.click, function (e) {
          callbackClickTitle(e)
        })
        pointGraphic1.on(mars3d.EventType.click, function (e) {
          callbackClickTitle(e)
        })
        pointGraphic2.on(mars3d.EventType.click, function (e) {
          callbackClickTitle(e)
        })
      } else {
        // 剥离高程，用于 Turf 和贴地显示
        const coords2D = data.position.coordinates[0][0].map((pt) => [pt[0], pt[1]])
        // 计算中心点（二维）
        const polygon = turf.polygon([coords2D])
        const center = turf.centerOfMass(polygon)
        const centerLngLat = center.geometry.coordinates // [lng, lat]
        // 标题
        const pointGraphic = new mars3d.graphic.DivGraphic({
          id: 'title' + data.id,
          attr: data,
          position: centerLngLat, // 二维即可，clampToGround 会处理
          style: {
            html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
            offsetY: -40,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
            clampToGround: true,
            highlight: {
              type: mars3d.EventType.click,
              className: 'marsBlueGradientPnl-highlight',
            },
          },
        })
        this.topicsLayer.addGraphic(pointGraphic)
        // 为标题点和多边形分别添加不同的点击事件
        pointGraphic.on(mars3d.EventType.click, function (e) {
          callbackClickTitle(e)
        })
      }
      
      // 多边形（贴地）
      data.position.coordinates.forEach((item,index)=>{
        const graphic = new mars3d.graphic.PolygonPrimitive({
          id: 'topic'+data.id+'child'+index,
          attr: data,
          positions: item, // 二维坐标
          style: {
            fill: true,
            // color: data.color,
            color: value == 'sf' ? data.parentColor : data.color,
            opacity: 0.5,
            outline: true,
            outlineColor: '#fff',
            outlineWidth: 2,
            clampToGround: true, // ← 关键！
          },
        })
        this.topicsLayer.addGraphic(graphic)
        // 缓存原始样式
        if (!this.originalStyles) {
          this.originalStyles = new Map()
        }
        this.originalStyles.set(graphic.id, { ...graphic.style })
        // 保存 graphic 引用，用于后续批量操作
        if (!this.topicGraphics) this.topicGraphics = []
        this.topicGraphics.push(graphic)
      })
      // 保存 graphic 引用，用于后续批量操作
      if (!this.topicGraphics) this.topicGraphics = []
    } else {
      // 剥离高程，用于 Turf 和贴地显示
      const coords2D = data.position.coordinates[0].map((pt) => [pt[0], pt[1]])
      // 计算中心点（二维）
      const polygon = turf.polygon([coords2D])
      const center = turf.centerOfMass(polygon)
      const centerLngLat = center.geometry.coordinates // [lng, lat]
      // 标题
      const pointGraphic = new mars3d.graphic.DivGraphic({
        id: 'title' + data.id,
        attr: data,
        position: centerLngLat, // 二维即可，clampToGround 会处理
        style: {
          html: `<div class="marsBlueGradientPnl" style="background: linear-gradient(${data.parentColor}, rgba(16, 238, 220, 0.5))"><div>${data.topicName}</div></div>`,
          offsetY: -40,
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000),
          clampToGround: true,
          highlight: {
            type: mars3d.EventType.click,
            className: 'marsBlueGradientPnl-highlight',
          },
        },
      })
      // 多边形（贴地）
      const graphic = new mars3d.graphic.PolygonPrimitive({
        id: 'topic' + data.id,
        attr: data,
        positions: data.position.coordinates, // 二维坐标
        style: {
          fill: true,
          // color: data.color,
          color: value == 'sf' ? data.parentColor : data.color,
          opacity: 0.5,
          outline: true,
          outlineColor: '#fff',
          outlineWidth: 2,
          clampToGround: true, // ← 关键！
        },
      })
      // 缓存原始样式（用于后续恢复）
      if (!this.originalStyles) {
        this.originalStyles = new Map()
      }
      this.originalStyles.set(graphic.id, { ...graphic.style })

      // 保存 graphic 引用，用于后续批量操作
      if (!this.topicGraphics) this.topicGraphics = []
      this.topicGraphics.push(graphic)
      
      this.topicsLayer.addGraphic(graphic)
      this.topicsLayer.addGraphic(pointGraphic)

      // 为标题点和多边形分别添加不同的点击事件
      pointGraphic.on(mars3d.EventType.click, function (e) {
        callbackClickTitle(e)
      })
      // graphic.on(mars3d.EventType.click, function (e) {
      //   callbackClickArea(e)
      // })
    }
  }

  // 按父课题添加范围 - 所有子课题使用相同颜色，只显示一个父课题标签
  addParentTopicRange(parentTopic, callbackClick) {
    // console.log("父标题===",parentTopic)
    // const { callbackClickTitle, callbackClickArea, callbackClickCamera } =
    //   callbackClick

    // 收集所有子课题的坐标，用于计算父课题的中心点
    let allCoords = []
    parentTopic.subTopicList.forEach((child) => {
      const geoData = JSON.parse(child.subTopicCoverage)
      if (geoData.type == 'Polygon') {
        if (geoData && geoData.coordinates && geoData.coordinates.length > 0) {
          const coords2D = geoData.coordinates[0].map((pt) => [pt[0], pt[1]])
          allCoords = allCoords.concat(coords2D)
        }
      } 
      else if (geoData.type == 'MultiPolygon') {
        if (geoData && geoData.coordinates && geoData.coordinates.length > 0) {
          const coords2D = geoData.coordinates[0][0].map((pt) => [pt[0], pt[1]])
          allCoords = allCoords.concat(coords2D)
        }
      }
    })

    // 计算父课题的中心点（基于所有子课题的坐标）
    let centerLngLat = [0, 0]
    if (allCoords.length > 0) {
      // 使用所有坐标的平均值作为中心点
      const avgLng =
        allCoords.reduce((sum, coord) => sum + coord[0], 0) / allCoords.length
      const avgLat =
        allCoords.reduce((sum, coord) => sum + coord[1], 0) / allCoords.length
      centerLngLat = [avgLng, avgLat]
    }

    // 创建父课题的标题（只有一个，显示在所有子课题的中心）
    const parentTitleGraphic = new mars3d.graphic.DivGraphic({
      // id: 'parentTitle' + parentTopic.id,
      attr: parentTopic,
      position: centerLngLat,
      style: {
        html: `<div class="marsBlueGradientPnl" style="background: ${parentTopic.color}"><div>${parentTopic.topicName}</div></div>`,
        offsetY: -40,
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
          0,
          400000
        ),
        clampToGround: true,
        highlight: {
          type: mars3d.EventType.click,
          className: 'marsBlueGradientPnl-highlight',
        },
      },
    })

    // 为所有子课题添加多边形，使用父课题的颜色
    parentTopic.subTopicList.forEach((child) => {
      let geoData = JSON.parse(child.subTopicCoverage)
      if (geoData.type == 'Polygon') {
        // 多边形（贴地），使用父课题的颜色
        const graphic = new mars3d.graphic.PolygonPrimitive({
          id: 'topic' + child.subTopicId,
          attr: { ...child, parentTopic }, // 保存父课题信息
          positions: geoData.coordinates,
          style: {
            fill: true,
            color: parentTopic.color, // 使用父课题颜色
            opacity: 0.7,
            outline: true,
            outlineColor: '#fff',
            outlineWidth: 2,
            clampToGround: true,
          },
        })
        // 缓存原始样式
        if (!this.originalStyles) {
          this.originalStyles = new Map()
        }
        this.originalStyles.set(graphic.id, { ...graphic.style })

        // 保存 graphic 引用
        if (!this.topicGraphics) this.topicGraphics = []
        this.topicGraphics.push(graphic)

        this.topicsLayer.addGraphic(graphic)

        // 为多边形添加点击事件
        // graphic.on(mars3d.EventType.click, function (e) {
        //   callbackClickArea(e)
        // })
      } else if (geoData.type == 'MultiPolygon') {
        geoData.coordinates.forEach((item,index)=>{
          // 多边形（贴地），使用父课题的颜色
          const graphic = new mars3d.graphic.PolygonPrimitive({
            id: 'topic'+child.subTopicId+'son'+index,
            attr: { ...child, parentTopic }, // 保存父课题信息
            positions: item,
            style: {
              fill: true,
              color: parentTopic.color, // 使用父课题颜色
              opacity: 0.7,
              outline: true,
              outlineColor: '#fff',
              outlineWidth: 2,
              clampToGround: true,
            },
          })
          // 缓存原始样式
          if (!this.originalStyles) {
            this.originalStyles = new Map()
          }
          this.originalStyles.set(graphic.id, { ...graphic.style })

          // 保存 graphic 引用
          if (!this.topicGraphics) this.topicGraphics = []
          this.topicGraphics.push(graphic)
          this.topicsLayer.addGraphic(graphic)

          // 为多边形添加点击事件
          // graphic.on(mars3d.EventType.click, function (e) {
          //   callbackClickArea(e)
          // })
        })
      }
    })

    // 添加父课题标题和摄像头图标到图层
    this.topicsLayer.addGraphic(parentTitleGraphic)

    // 为父课题标题添加点击事件
    // parentTitleGraphic.on(mars3d.EventType.click, function (e) {
    //   callbackClickTitle(e)
    // })
  }

  // 呼吸效果
  breathePolygonPrimitive(parentTopic) {
    this.breatheSetInv?.forEach(item=>{
      clearInterval(item);
    })
    this.breatheSetInv = []
    console.log("sddadsa",parentTopic.subTopicList)
    parentTopic.subTopicList.forEach((child) => {
      let increasing = true
      
      const geoData = JSON.parse(child.subTopicCoverage)
      if (geoData.type == 'MultiPolygon') {
        geoData.coordinates.forEach((item,index)=>{
          const inter = setInterval(() => {
            const currentOpacity = this.topicsLayer.getGraphicById('topic'+child.subTopicId+'son'+index).options.style.opacity
            if (increasing) {
              this.topicsLayer.getGraphicById('topic'+child.subTopicId+'son'+index).setStyle({opacity: currentOpacity+0.02});
              if (currentOpacity >= 0.9) increasing = false;
            } else {
              this.topicsLayer.getGraphicById('topic'+child.subTopicId+'son'+index).setStyle({opacity: currentOpacity-0.02});
              if (currentOpacity <= 0.4) increasing = true;
            }
          }, 25)
          this.breatheSetInv.push(inter)
        })
      } else {
        const inter = setInterval(() => {
          const currentOpacity = this.topicsLayer.getGraphicById('topic'+child.subTopicId).options.style.opacity
          if (increasing) {
            this.topicsLayer.getGraphicById('topic'+child.subTopicId).setStyle({opacity: currentOpacity+0.02});
            if (currentOpacity >= 0.9) increasing = false;
          } else {
            this.topicsLayer.getGraphicById('topic'+child.subTopicId).setStyle({opacity: currentOpacity-0.02});
            if (currentOpacity <= 0.4) increasing = true;
          }
        }, 25)
        this.breatheSetInv.push(inter)
      }
    })
  }

  // 清理呼吸效果
  clearBreathe(parentTopic) {
    this.breatheSetInv?.forEach(item=>{
      clearInterval(item);
      item = null
    })
    parentTopic.subTopicList.forEach((child) => {
      this.topicsLayer.getGraphicById('topic'+child.subTopicId).setStyle({opacity: 0.7});
    })
  }

  // 根据id飞向目标地
  flyToTopic(id,type) {
    if (type == 'Polygon') {
      this.topicsLayer.getGraphicById('topic' + id).flyTo()
    } else {
      if (id == "1506221234001002") { // 粉尘多个，暂时写死
        this.mapInstance.setCameraView({"lat":39.731973,"lng":111.269188,"alt":7602.9,"heading":3.4,"pitch":-75})
      }
    }
  }

  // 视角返回
  flyToReturn() {
    this.topicsLayer.flyTo({ scale: 1.5 })
  }

  // 清除topiclayer
  clearTopicsRange() {
    if (this.topicsLayer) {
      this.topicsLayer?.clear()
      this.topicGraphics?.forEach((g) => g.remove())
      this.topicGraphics = []
      this.originalStyles = new Map()
    }
  }

  // 添加集成监管技术范围
  addIntegratedSupervisionRange(rangeData) {
    if (!this.topicsLayer) return
    // 剥离高程，用于 Turf 和贴地显示
    // const coords2D = rangeData.boundary.map((pt) => [pt[0], pt[1]])
    // 创建边界多边形（只显示轮廓，不填充）
    rangeData.boundary.forEach((item,index)=>{
      const boundaryGraphic = new mars3d.graphic.PolygonPrimitive({
        id: 'integratedSupervisionBoundary'+index,
        attr: rangeData,
        positions: item,
        show: false,
        style: {
          fill: false, // 不填充
          outline: true,
          clampToGround: true,
          outlineStyle: {
            color: rangeData.color || '#00d6ff',
            width: 3,
            opacity: 0.8,
          },
        },
      })

      this.topicsLayer.addGraphic(boundaryGraphic)
    })
    

    // 计算中心点用于显示标签
    // const polygon = turf.polygon([coords2D])
    // const center = turf.centerOfMass(polygon)
    // const centerLngLat = center.geometry.coordinates

    // 添加范围标签
    // const labelGraphic = new mars3d.graphic.DivGraphic({
    //   id: 'integratedSupervisionLabel',
    //   attr: rangeData,
    //   position: centerLngLat,
    //   style: {
    //     html: `<div class="marsBlueGradientPnl"><div>${rangeData.name}</div></div>`,
    //     offsetY: -60,
    //     horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
    //     verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
    //     distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
    //       0,
    //       400000
    //     ),
    //     clampToGround: true,
    //     highlight: {
    //       type: mars3d.EventType.click,
    //       className: 'marsBlueGradientPnl-highlight',
    //     },
    //   },
    // })

    // this.topicsLayer.addGraphic(labelGraphic)
  }

  // 清除集成监管技术范围
  showOrHideIntegratedSupervisionRange(rangeData, value) {
    if (!this.topicsLayer) return
    rangeData.boundary.forEach((item,index)=>{
      if (this.topicsLayer.getGraphicById('integratedSupervisionBoundary'+index)) {
        this.topicsLayer.getGraphicById('integratedSupervisionBoundary'+index).show = value
      }
    })
  }

  // 显示或隐藏集成监管技术范围
  clearIntegratedSupervisionRange() {
    if (!this.topicsLayer) return

    const boundaryGraphic = this.topicsLayer.getGraphicById(
      'integratedSupervisionBoundary'
    )
    if (boundaryGraphic) {
      this.topicsLayer.removeGraphic(boundaryGraphic)
    }

    const labelGraphic = this.topicsLayer.getGraphicById(
      'integratedSupervisionLabel'
    )
    if (labelGraphic) {
      this.topicsLayer.removeGraphic(labelGraphic)
    }
  }

  // 显示指定父课题的所有子课题，隐藏其他课题
  showOnlyParentTopics(parentTopic) {
    if (!this.topicsLayer) return

    // 获取该父课题的所有子课题ID
    const childIds = parentTopic.children
      ? parentTopic.children.map((c) => c.id)
      : []

    // 遍历图层中的所有图形
    this.topicsLayer.eachGraphic((graphic) => {
      if (!graphic.id) return

      // 集成监管技术范围 - 只隐藏标签，保留边界
      if (graphic.id === 'integratedSupervisionLabel') {
        graphic.show = false
        return
      }
      if (graphic.id === 'integratedSupervisionBoundary') {
        graphic.show = true // 始终显示边界
        return
      }

      // 提取图形的课题ID（去掉前缀 'topic'/'title'/'camera'/'parentTitle'/'parentCamera'/'childTitle'/'childCamera'）
      const graphicTopicId = parseInt(
        graphic.id.replace(
          /^(topic|title|camera|parentTitle|parentCamera|childTitle|childCamera)/,
          ''
        )
      )

      // 如果图形属于当前父课题的子课题，显示；否则隐藏
      if (childIds.includes(graphicTopicId)) {
        graphic.show = true
      } else {
        // 如果是父课题的标题或摄像头，根据父课题ID判断
        if (
          graphic.id.startsWith('parentTitle') ||
          graphic.id.startsWith('parentCamera')
        ) {
          graphic.show = graphicTopicId === parentTopic.id
        } else {
          graphic.show = false
        }
      }
    })

    // 添加子工程名称标签和摄像头图标
    this.showChildTopicLabels(parentTopic)
  }

  // 显示子工程名称标签
  showChildTopicLabels(parentTopic) {
    if (!parentTopic.children || parentTopic.children.length === 0) return

    // 先移除已有的子课题标签
    this.clearChildTopicLabels()

    // 为每个子课题添加名称标签
    parentTopic.children.forEach((child) => {
      if (!child.position || child.position.length === 0) return

      const coords2D = child.position.map((pt) => [pt[0], pt[1]])

      // 计算子课题的中心点
      const polygon = turf.polygon([coords2D])
      const center = turf.centerOfMass(polygon)
      const centerLngLat = center.geometry.coordinates

      // 创建子课题标签 - 使用和父课题相同的 marsBlueGradientPnl 样式
      const childTitleGraphic = new mars3d.graphic.DivGraphic({
        id: 'childTitle' + child.id,
        attr: child,
        position: centerLngLat,
        style: {
          html: `<div class="marsBlueGradientPnl"><div>${child.topicName}</div></div>`,
          offsetY: -60,
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
            0,
            400000
          ),
          clampToGround: true,
          highlight: {
            type: mars3d.EventType.click,
            className: 'marsBlueGradientPnl-highlight',
          },
        },
      })

      this.topicsLayer.addGraphic(childTitleGraphic)

      // 创建摄像头图标（显示在子课题中心，标签下方）
      const cameraBadge = new mars3d.graphic.DivGraphic({
        id: 'childCamera' + child.id,
        attr: child,
        position: centerLngLat,
        style: {
          html: `
            <div style="text-align: center;">
              <img class="camera-icon" src="/img/icon/camera.svg" width="40" height="40" />
            </div>`,
          offsetY: 0, // 使用0偏移，配合BOTTOM对齐，显示在连接线底部
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // 改回BOTTOM，与标签保持一致的定位方式
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
            0,
            400000
          ),
          clampToGround: true,
        },
      })

      this.topicsLayer.addGraphic(cameraBadge)

      // 为摄像头图标添加点击事件 - 点击后隐藏该子课题的名称标签
      cameraBadge.on(mars3d.EventType.click, (e) => {
        console.log('点击了子课题摄像头:', child.topicName)

        // 隐藏对应的子课题标签
        const titleGraphic = this.topicsLayer.getGraphicById(
          'childTitle' + child.id
        )
        if (titleGraphic) {
          titleGraphic.show = false
          console.log(`✅ 已隐藏 ${child.topicName} 的标签`)
        }

        // 触发摄像头回调（如果有的话，用于显示影像弹窗）
        if (this.cameraClickCallback) {
          this.cameraClickCallback(e)
        }
      })
    })
  }

  // 清除子课题标签
  clearChildTopicLabels() {
    if (!this.topicsLayer) return

    // 遍历并移除所有子课题标签和摄像头图标
    const labelsToRemove = []
    this.topicsLayer.eachGraphic((graphic) => {
      if (
        graphic.id &&
        (graphic.id.startsWith('childTitle') ||
          graphic.id.startsWith('childCamera'))
      ) {
        labelsToRemove.push(graphic)
      }
    })

    labelsToRemove.forEach((label) => {
      this.topicsLayer.removeGraphic(label)
    })
  }

  // 显示所有课题
  showAllTopics() {
    if (!this.topicsLayer) return

    // 遍历图层中的所有图形，全部显示
    this.topicsLayer.eachGraphic((graphic) => {
      graphic.show = true
    })

    // 清除子课题标签（工程总览模式不显示子课题标签）
    this.clearChildTopicLabels()
  }

  // 隐藏父课题名称标签
  hideParentTopicLabel(parentTopicId) {
    if (!this.topicsLayer) return

    const parentTitleGraphic = this.topicsLayer.getGraphicById(
      'parentTitle' + parentTopicId
    )
    if (parentTitleGraphic) {
      parentTitleGraphic.show = false
      console.log(`✅ 已隐藏父课题 ${parentTopicId} 的标签`)
    }

    // 同时隐藏父课题的摄像头图标
    const parentCameraGraphic = this.topicsLayer.getGraphicById(
      'parentCamera' + parentTopicId
    )
    if (parentCameraGraphic) {
      parentCameraGraphic.show = false
      console.log(`✅ 已隐藏父课题 ${parentTopicId} 的摄像头图标`)
    }
  }

  // 显示父课题名称标签
  showParentTopicLabel(parentTopicId) {
    if (!this.topicsLayer) return

    const parentTitleGraphic = this.topicsLayer.getGraphicById(
      'parentTitle' + parentTopicId
    )
    if (parentTitleGraphic) {
      parentTitleGraphic.show = true
      console.log(`✅ 已显示父课题 ${parentTopicId} 的标签`)
    }

    // 同时显示父课题的摄像头图标
    const parentCameraGraphic = this.topicsLayer.getGraphicById(
      'parentCamera' + parentTopicId
    )
    if (parentCameraGraphic) {
      parentCameraGraphic.show = true
      console.log(`✅ 已显示父课题 ${parentTopicId} 的摄像头图标`)
    }
  }

  // 卷帘对比
  rollerBlindCompare(leftData, rightData) {
    if (this.mapSplit) {
      return
    }
    this.oldBasemap = this.mapInstance.basemap
    this.mapInstance.basemap = null
    this.mapSplit = new mars3d.control.MapSplit({
      leftLayer: [
        { name: '天地图卫星', type: 'tdt', layer: 'img_d' },
        {
          name: '8月倾斜模型',
          type: '3dtiles',
          url: leftData.modelUrl,
          position: { alt: 0 },
          maximumScreenSpaceError: 1,
          maximumMemoryUsage: 1024,
          popup: '左侧：8月倾斜模型',
        },
      ],
      rightLayer: [
        { name: '天地图卫星', type: 'tdt', layer: 'img_d' },
        {
          name: '9月倾斜模型',
          type: '3dtiles',
          url: rightData.modelUrl,
          position: { alt: 0 },
          maximumScreenSpaceError: 1,
          maximumMemoryUsage: 1024,
          popup: '右侧：9月倾斜模型',
        },
      ],
    })
    this.mapInstance.addControl(this.mapSplit)
    // this.mapInstance.flyToPoint(new mars3d.LngLatPoint(111.29, 39.76, 2000), {
    //   heading: 0,
    //   pitch: -45,
    // })
    this.mapSplit.on(mars3d.EventType.mouseMove, function (event) {
      console.log('拖动了mapSplit控件', event)
    })

    window.mapSplit = this.mapSplit // only for test

    // 增加2个div文本
    const addHTML = `
      <div style="position: absolute;top: 150px;left: -335px;width: 300px;height: 48px;line-height: 48px;border-radius: 3px;background-color: rgba(0,0,0,.6);font-size: 16px;color: #fff;text-align: center;pointer-events: none;"> 左侧影像：8月倾斜模型 </div>
      <div style="position: absolute;top: 150px;left: 45px;width: 300px;height: 48px;line-height: 48px;border-radius: 3px;background-color: rgba(0,0,0,.6);font-size: 16px;color: #fff;text-align: center;pointer-events: none;"> 右侧影像：9月倾斜模型 </div>
    `
    const splitter = mars3d.DomUtil.parseDom(addHTML, true)
    this.mapSplit.container.appendChild(splitter)
  }
  // mapUtil.js 中新增方法
  setTopicsOutlineMode(isOutline, isCompare) {
    // 遍历所有已添加的 graphic（假设你保存了引用）
    this.topicGraphics?.forEach((graphic) => {
      if (graphic && graphic.setStyle) {
        const currentStyle = graphic.style
        if (isOutline) {
          // 轮廓模式：透明填充 + 显示边线
          graphic.setStyle({
            ...currentStyle,
            opacity: 0, // 填充透明
            outline: true, // 显示边线
            outlineWidth: 2,
            outlineColor: Cesium.Color.WHITE, // 或保留原边线色
          })
        } else {
          // 恢复原始样式（你可能需要缓存原始样式）
          graphic.setStyle(this.originalStyles.get(graphic.id) || currentStyle)
        }
      }
    })
    if (isCompare) {
      this.mapCompare.mapEx?.getLayerById('topicsLayerId').eachGraphic(graphic => {
        const currentStyle = graphic.style
        if (isOutline) {
          // 轮廓模式：透明填充 + 显示边线
          graphic.setStyle({
            ...currentStyle,
            opacity: 0, // 填充透明
            outline: true, // 显示边线
            outlineWidth: 2,
            outlineColor: Cesium.Color.WHITE, // 或保留原边线色
          })
        } else {
          // 恢复原始样式（你可能需要缓存原始样式）
          graphic.setStyle(this.originalStyles.get(graphic.id) || currentStyle)
        }
      })
    }
  }
  // 双屏对比
  sideBySideCompare(leftUrl, rightUrl, callbackMeasureEnd, indicatorName) {
    if (this.mapCompare) {
      // globalMsg("对比已存在,请勿重复创建!")
      return
    }
    const mapOptions2 = this.mapInstance.toJSON()
    // 用于双屏同图层，不同配置展示
    // for (let i = 0, len = mapOptions2.layers.length; i < len; i++) {
    //   const item = mapOptions2.layers[i]
    //   if (item.compare) {
    //     for (const key in item.compare) {
    //       item[key] = item.compare[key] // 存在compare属性时
    //     }
    //   }
    // }

    this.mapCompare = new mars3d.control.MapCompare({
      basemap: [],
      terrain: mapOptions2.terrain,
      layers: mapOptions2.layers,
      control: { baseLayerPicker: false, homeButton: false, zoom: false },
      sync: true
    })

    this.mapInstance.addControl(this.mapCompare)
    this.mapInstance.getLayerById(2022).show = false
    // 添加html
    // 增加2个div文本
    const addHTML = `
      <div style="position: absolute;top: 20px;left: -335px;width: 300px;height: 48px;line-height: 48px;border-radius: 3px;background-color: rgba(0,0,0,.6);font-size: 16px;color: #fff;text-align: center;pointer-events: none;"> 左侧影像：2022年9月18日航拍影像 </div>
    `
    // 给对比地图注册测量功能
    this.measureMapEx = new mars3d.thing.Measure({
      label: {
        color: '#ffffff',
        font_family: '楷体',
        font_size: 20,
        background: false,
      },
      isAutoEditing: false, // 关闭编辑功能（防止卡顿）
    })
    this.mapCompare.mapEx.addThing(this.measureMapEx)
    this.measureMapEx.on(mars3d.EventType.end, (e) => {
      if (indicatorName == '边坡角') {
        callbackMeasureEnd(e, this.slopeRangeOld)
      } else {
        callbackMeasureEnd(e, this.slopeAreaOld)
      }
      
    })
    // 隐藏除了边坡角的所有矢量
    this.showOrHideDevices(false)
    this.topicsLayer.eachGraphic((graphic) => {
      if (indicatorName == '边坡角' && graphic.options.id != 'topic1506221234001001') {
        graphic.show = false
      } else if (indicatorName == '土地压占面积' && graphic.options.id != 'topic1506221234001003') {
        graphic.show = false
      }
    })
    this.mapCompare.mapEx.getLayerById('topicsLayerId').eachGraphic((graphic) => {
      if (indicatorName == '边坡角' && graphic.options.id != 'topic1506221234001001') {
        graphic.show = false
      } else if (indicatorName == '土地压占面积' && graphic.options.id != 'topic1506221234001003') {
        graphic.show = false
      }
    })
    this.showOrHideDevicesCopyMap()
    // 左边地图加载
    if (leftUrl.satelliteUrl) {
      this.addWmsLayerCopy(leftUrl)
    }
    if (leftUrl.modelUrl) {
      this.add3DtilesCopy(leftUrl.modelUrl)
    }
    
    // 右边地图加载
    if (rightUrl.satelliteUrl) {
      this.addWmsLayerCopy(rightUrl, this.mapCompare.mapEx)
    }
    if (rightUrl.modelUrl) {
      this.add3DtilesCopy(rightUrl.modelUrl, this.mapCompare.mapEx)
    }
    // 
    const graphicLayer = new mars3d.layer.GraphicLayer({
      id: "mapExGraphicLayer",
    });
    graphicLayer.addTo(this.mapCompare.mapEx);
  }

  destroyControl() {
    if (!this.mapCompare) {
      return
    }
    this.mapInstance.removeControl(this.mapCompare)
    this.mapCompare = null
  }

  // 销毁对比
  clearCompare() {
    this.mapInstance.getLayerById(2022).show = true
    this.measureCommand('清除结果')
    this.showOrHideDevices(true)
    this.topicsLayer.eachGraphic((graphic) => {
      graphic.show = true
    })
    this.clear3Dtiles()
    this.clearWms()
    this.destroyControl()
    this.measureMapEx = null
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
    // const leftDiv = document.getElementById('leftMap')
    // const rightDiv = document.getElementById('rightMap')
    const parent = document.getElementById('sideBySideCompare')
    if (parent) {
      parent.remove() // 移除地图容器
    }
    if (this.oldBasemap) {
      this.mapInstance.basemap = this.oldBasemap
    }

    // 重置模式标志位
    this.isSideBySideMode = false
  }

  // 同步测量最终结果到副屏
  syncMeasureResult(e) {
    if (!this.mapCompare) return;
    const secondMap = this.mapCompare.mapEx;
    const graphiclayer = secondMap.getLayerById("mapExGraphicLayer");
    const {
      type,
      coordinates,
      style,
      label,
      _measureLable,
      point,
      _popupConfig,
    } = e.graphic;
    // debugger;
    // const graphic = mars3d.GraphicUtil.create(type, options);
    // graphiclayer.addGraphic(graphic);
    if (["distanceMeasure", "distanceSurfaceMeasure"].includes(type)) {
      const line = new mars3d.graphic.PolylineEntity({
        positions: coordinates,
        style: {
          color: '#00ff5e',
        },
      });
      graphiclayer.addGraphic(line);
    } else if (["areaSurfaceMeasure", "areaMeasure"].includes(type)) {
      // console.log("asdasdasdas",e.graphic)
      this.slopeAreaOld = e.graphic._measured.area.toFixed(2)
      // const polygon = new mars3d.graphic.PolygonEntity({
      //   positions: coordinates,
      //   style: {
      //     color: '#00ff5e',
      //   },
      // });
      // graphiclayer.addGraphic(polygon);
    } else if (type === "pointMeasure") {
      const pointGraphic = new mars3d.graphic.PointEntity({
        position: point,
        style: {
          color: '#00ff5e',
        },
        popup: _popupConfig.content,
      });
      graphiclayer.addGraphic(pointGraphic);
      pointGraphic.openPopup();
    } else if (type === "heightTriangleMeasure") {
      this.slopeRangeOld = e.graphic._measureLable._text.substring(e.graphic._measureLable._text.indexOf('角度:')+3,e.graphic._measureLable._text.indexOf('°'))
      // console.log("asdasdasdas",e.graphic)
      // e.graphic._measureDistanceLable._show = false
      // e.graphic._measureHorLable._show = false
      coordinates.push([
        coordinates[1][0],
        coordinates[1][1],
        coordinates[0][2],
      ]);
      coordinates.push(coordinates[0]);
      const line = new mars3d.graphic.PolylineEntity({
        positions: coordinates,
        style: {
          color: '#00ff5e',
        },
      });
      graphiclayer.addGraphic(line);
    }
    
  }

  // 添加边坡角量测线到地图
  addSlopeMeasurementLines(topic) {
    console.log('========== 开始添加边坡角量测线 ==========')
    console.log('topic:', topic)
    console.log('topic.slopeMeasurementLines:', topic.slopeMeasurementLines)

    // 清除之前的量测线
    this.clearSlopeMeasurementLines()

    if (!topic || !topic.slopeMeasurementLines) {
      console.error('❌ 没有量测线数据')
      return
    }

    // 创建量测线图层（如果不存在）
    if (!this.slopeLinesLayer) {
      this.slopeLinesLayer = new mars3d.layer.GraphicLayer()
      this.mapInstance.addLayer(this.slopeLinesLayer)
      console.log('✅ 创建了新的量测线图层')
    }

    console.log('当前图层数量:', this.mapInstance.getLayers().length)

    // 为每条量测线创建线图形
    topic.slopeMeasurementLines.forEach((line, index) => {
      console.log(`\n--- 处理测线 ${index + 1}: ${line.name} ---`)
      console.log('坐标数据:', line.coordinates)

      // 使用 Cesium.Color 确保颜色正确
      const colors = [
        Cesium.Color.fromCssColorString('#00ff00'), // 绿色
        Cesium.Color.fromCssColorString('#00ffff'), // 青色
        Cesium.Color.fromCssColorString('#ff8800'), // 橙色
      ]
      const color = colors[index % colors.length]

      try {
        // 为坐标添加明确的高度值（1150米），与实际地形高程一致
        const positionsWithHeight = line.coordinates.map((coord) => {
          return [coord[0], coord[1], 1150] // 添加1150米高度
        })

        // 创建线条 - 使用 PolylineEntity 替代 PolylinePrimitive，更好的高度支持
        const lineGraphic = new mars3d.graphic.PolylineEntity({
          id: line.id,
          positions: positionsWithHeight,
          style: {
            width: 15, // 增加宽度从8到15，使其更明显
            material: color,
            clampToGround: false, // 禁用贴地，使用明确高度
            depthFailMaterial: color, // 即使被遮挡也显示
          },
        })

        this.slopeLinesLayer.addGraphic(lineGraphic)
        console.log(`✅ 测线 ${line.name} 已添加到图层，高度: 1150米`)
        console.log('graphic对象:', lineGraphic)
        console.log('graphic.isAdded:', lineGraphic.isAdded)
        console.log('graphic.show:', lineGraphic.show)
      } catch (error) {
        console.error(`❌ 创建测线 ${line.name} 失败:`, error)
      }

      // 在线的起点和终点添加标记点
      const startPoint = [line.coordinates[0][0], line.coordinates[0][1], 1150]
      const endPoint = [
        line.coordinates[line.coordinates.length - 1][0],
        line.coordinates[line.coordinates.length - 1][1],
        1150,
      ]

      console.log('起点坐标:', startPoint)
      console.log('终点坐标:', endPoint)

      try {
        // 起点标记 - 使用 PointEntity
        const startMarker = new mars3d.graphic.PointEntity({
          id: `${line.id}-start`,
          position: startPoint,
          style: {
            color: '#ff0000',
            pixelSize: 12,
            outlineColor: '#ffffff',
            outlineWidth: 2,
            clampToGround: false,
          },
        })

        // 终点标记
        const endMarker = new mars3d.graphic.PointEntity({
          id: `${line.id}-end`,
          position: endPoint,
          style: {
            color: '#0000ff',
            pixelSize: 12,
            outlineColor: '#ffffff',
            outlineWidth: 2,
            clampToGround: false,
          },
        })

        this.slopeLinesLayer.addGraphic(startMarker)
        this.slopeLinesLayer.addGraphic(endMarker)
        console.log(`✅ 已添加起点和终点标记，高度: 1150米`)
      } catch (error) {
        console.error(`❌ 添加标记点失败:`, error)
      }

      // 在线的中点位置添加测线名称标签
      try {
        // 计算线的中点位置
        const midLng =
          (line.coordinates[0][0] +
            line.coordinates[line.coordinates.length - 1][0]) /
          2
        const midLat =
          (line.coordinates[0][1] +
            line.coordinates[line.coordinates.length - 1][1]) /
          2
        const midPoint = [midLng, midLat, 1150]

        // 获取对应的颜色（转换为CSS颜色字符串）
        const colorStrings = ['#00ff00', '#00ffff', '#ff8800']
        const labelColor = colorStrings[index % colorStrings.length]

        // 创建DivGraphic标签
        const labelGraphic = new mars3d.graphic.DivGraphic({
          id: `${line.id}-label`,
          position: midPoint,
          style: {
            html: `<div style="
              background: rgba(0, 0, 0, 0.7);
              color: ${labelColor};
              padding: 4px 10px;
              border-radius: 4px;
              border: 1px solid ${labelColor};
              font-size: 14px;
              font-weight: bold;
              white-space: nowrap;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
            ">${line.name}</div>`,
            offsetY: -10,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              0,
              50000
            ),
            clampToGround: false,
          },
        })

        this.slopeLinesLayer.addGraphic(labelGraphic)
        console.log(`✅ 已添加测线名称标签: ${line.name}`)
      } catch (error) {
        console.error(`❌ 添加测线标签失败:`, error)
      }
    })

    console.log('\n========== 量测线添加完成 ==========')
    console.log('图层中的图形数量:', this.slopeLinesLayer.length)

    // 添加完成后，飞向量测线区域
    console.log('准备飞向量测线区域...')
    if (this.slopeLinesLayer && this.slopeLinesLayer.length > 0) {
      setTimeout(() => {
        this.slopeLinesLayer.flyTo({
          scale: 2.0, // 增加缩放比例从1.5到2.0，更近距离观看
          duration: 2,
          pitch: -60, // 调整俯仰角从-45到-60，更倾斜的角度
        })
        console.log('✅ 已触发飞向动画')
      }, 500)
    } else {
      console.error('❌ 图层为空，无法飞向')
    }
  }

  // 清除边坡角量测线
  clearSlopeMeasurementLines() {
    if (this.slopeLinesLayer) {
      console.log('清除边坡角量测线')
      this.slopeLinesLayer.clear()
    }
  }

  // 启用编辑模式
  enableEditMode(topic, callback) {
    console.log('🖊️ 启用编辑模式')
    this.isEditMode = true
    this.editModeCallback = callback
    this.currentEditingTopic = topic

    // 清除当前的测线
    this.clearSlopeMeasurementLines()

    // 创建可编辑的测线图层
    if (!this.slopeLinesLayer) {
      this.slopeLinesLayer = new mars3d.layer.GraphicLayer()
      this.mapInstance.addLayer(this.slopeLinesLayer)
    }

    // 添加可编辑的测线
    topic.slopeMeasurementLines.forEach((line, index) => {
      const colors = ['#00ff00', '#00ffff', '#ff8800']
      const color = colors[index % colors.length]

      // 为坐标添加明确的高度值（1150米）
      const positionsWithHeight = line.coordinates.map((coord) => {
        return [coord[0], coord[1], 1150]
      })

      // 使用 PolylineEntity 替代 PolylinePrimitive，支持动态更新
      const lineGraphic = new mars3d.graphic.PolylineEntity({
        id: line.id,
        positions: positionsWithHeight,
        style: {
          width: 15, // 增加宽度使其更明显
          material: color,
          clampToGround: false, // 禁用贴地，使用明确高度
          depthFailMaterial: color,
        },
        attr: { lineIndex: index, lineName: line.name },
      })

      this.slopeLinesLayer.addGraphic(lineGraphic)
      console.log(`已添加测线: ${line.name}，高度: 1150米`)

      // 添加可拖动的端点标记（现在只有2个点：起点和终点）
      line.coordinates.forEach((coord, coordIndex) => {
        // 为标记点添加高度
        const coordWithHeight = [coord[0], coord[1], 1150]

        // 使用 PointEntity 作为可拖动标记
        const marker = new mars3d.graphic.PointEntity({
          id: `${line.id}-point-${coordIndex}`,
          position: coordWithHeight,
          style: {
            color: coordIndex === 0 ? '#ff0000' : '#0000ff', // 起点红色，终点蓝色
            pixelSize: 20, // 增加标记点大小从15到20
            outlineColor: '#ffffff',
            outlineWidth: 3, // 增加边框宽度从2到3
            clampToGround: false, // 禁用贴地
          },
          attr: {
            lineIndex: index,
            coordIndex: coordIndex,
            lineName: line.name,
            lineGraphic: lineGraphic, // 保存线条引用
          },
        })

        this.slopeLinesLayer.addGraphic(marker)

        // 启用标记点的编辑功能
        marker.hasEdit = true

        // 使用 setTimeout 确保图形已完全添加后再启动编辑
        setTimeout(() => {
          marker.startEditing()
          console.log(
            `✅ 已启用标记点 ${coordIndex + 1} (${
              coordIndex === 0 ? '红色起点' : '蓝色终点'
            }) 的编辑功能`
          )
        }, 100)

        // 监听标记点的编辑移动事件
        marker.on(mars3d.EventType.editMovePoint, (e) => {
          const newPosition = e.graphic.position

          // 确保获取正确的经纬度值
          let lng, lat
          if (newPosition.lng !== undefined && newPosition.lat !== undefined) {
            lng = newPosition.lng
            lat = newPosition.lat
          } else if (
            newPosition.longitude !== undefined &&
            newPosition.latitude !== undefined
          ) {
            lng = newPosition.longitude
            lat = newPosition.latitude
          } else {
            console.error('❌ 无法获取坐标:', newPosition)
            return
          }

          const newCoord = [lng, lat]
          console.log(
            `📌 ${line.name} - 标记点 ${coordIndex + 1} 移动到:`,
            newCoord
          )

          // 更新线条坐标数据（不含高度）
          line.coordinates[coordIndex] = newCoord

          // 重新设置线条的 positions（添加1150米高度）
          try {
            const positionsWithHeight = line.coordinates.map((coord) => {
              return [coord[0], coord[1], 1150]
            })
            lineGraphic.setPositions(positionsWithHeight)
            console.log(
              `✅ 已更新 ${line.name} 的线条显示，新坐标:`,
              line.coordinates,
              '高度: 1150米'
            )
          } catch (error) {
            console.error(`❌ 更新线条失败:`, error)
            // 如果 setPositions 失败，尝试直接赋值
            const positionsWithHeight = line.coordinates.map((coord) => {
              return [coord[0], coord[1], 1150]
            })
            lineGraphic.positions = positionsWithHeight
          }

          // 触发回调通知Vue组件 - 深拷贝坐标数组（不含高度）
          if (this.editModeCallback) {
            const copiedCoords = line.coordinates.map((c) => [c[0], c[1]])
            console.log('🔔 触发回调，传递坐标:', copiedCoords)
            this.editModeCallback({
              lineIndex: index,
              coordIndex: coordIndex,
              newCoordinates: copiedCoords,
            })
          }
        })

        console.log(
          `✅ 已添加可拖动标记点 ${coordIndex + 1} (${
            coordIndex === 0 ? '红色' : '蓝色'
          }): [${coord[0]}, ${coord[1]}]`
        )
      })

      console.log(`✅ 已完成 ${line.name} 的编辑配置`)
    })

    console.log('🖊️ 编辑模式已启用，拖动红色标记点可调整测线位置')
  }

  // 禁用编辑模式
  disableEditMode() {
    console.log('🔒 禁用编辑模式')
    this.isEditMode = false
    this.editModeCallback = null

    // 停止所有图形的编辑状态
    if (this.slopeLinesLayer) {
      this.slopeLinesLayer.eachGraphic((graphic) => {
        if (graphic.isEditing) {
          graphic.stopEditing()
        }
      })
    }

    // 重新添加非编辑模式的测线
    if (this.currentEditingTopic) {
      this.clearSlopeMeasurementLines()
      this.addSlopeMeasurementLines(this.currentEditingTopic)
    }

    this.currentEditingTopic = null
    console.log('🔒 编辑模式已禁用')
  }

  // 线条编辑时的回调
  onLineEdited(lineGraphic, lineIndex) {
    const newPositions = lineGraphic.positions
    console.log(`测线 ${lineIndex} 新坐标:`, newPositions)

    // 更新原始数据
    if (
      this.currentEditingTopic &&
      this.currentEditingTopic.slopeMeasurementLines[lineIndex]
    ) {
      this.currentEditingTopic.slopeMeasurementLines[lineIndex].coordinates =
        newPositions.map((pos) => [pos.lng, pos.lat])
    }

    // 触发回调通知Vue组件
    if (this.editModeCallback) {
      this.editModeCallback({
        lineIndex: lineIndex,
        newCoordinates: newPositions.map((pos) => [pos.lng, pos.lat]),
      })
    }
  }

  /**
   * 添加粉尘传感器到地图
   * @param {Array} sensors - 传感器数组，每个元素为原始传感器对象
   * @param {Function} onSensorClick - 点击回调函数
   */
  addDustSensors(sensors, onSensorClick) {
    console.log('========== 开始添加粉尘传感器 ==========')

    // 清除之前的传感器
    this.clearDustSensors()

    // 检查输入是否为有效数组
    if (!Array.isArray(sensors) || sensors.length === 0) {
      console.error('❌ 传入的传感器数据无效或为空')
      return
    }

    // 创建传感器图层（如果不存在）
    if (!this.dustSensorsLayer) {
      this.dustSensorsLayer = new mars3d.layer.GraphicLayer()
      this.mapInstance.addLayer(this.dustSensorsLayer)
      console.log('✅ 创建了新的传感器图层')
    }

    // 遍历并添加每个传感器
    sensors.forEach((sensor, index) => {
      console.log(`\n--- 处理传感器 ${index + 1}: ${sensor.sensorName} ---`)
      console.log('位置:', [sensor.longitude, sensor.latitude])
      console.log('状态:', sensor.runningStatus)

      try {
        // 构造 graphic 所需的数据（适配字段）
        const position = [sensor.longitude, sensor.latitude] // [lng, lat]
        const graphic = new mars3d.graphic.BillboardPrimitive({
          id: sensor.sensorId,
          attr: sensor, // 直接挂载原始对象，点击时可获取全部信息
          position: position,
          style: {
            image: 'img/marker/dust.png',
            scale: 1,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            visibleDepth: false,
            label: {
              font_size: 14,
              text: sensor.sensorName, // 显示名称
              background: true,
              pixelOffsetY: -48,
              distanceDisplayCondition: true,
              distanceDisplayCondition_far: 30000,
            },
            clampToGround: true,
          },
          popupOptions: {
            clampToGround: true,
          },
        })

        // 绑定点击事件
        graphic.on(mars3d.EventType.click, (e) => {
          if (onSensorClick) {
            onSensorClick(e)
          }
        })

        this.dustSensorsLayer.addGraphic(graphic)
        console.log(`✅ 传感器 ${sensor.sensorName} 已添加到图层`)
      } catch (error) {
        console.error(`❌ 创建传感器 ${sensor.sensorName} 失败:`, error)
      }
    })

    console.log('\n========== 传感器添加完成 ==========')
    console.log('图层中的图形数量:', this.dustSensorsLayer?.length || 0)
  }

  // 清除粉尘传感器（保持不变）
  clearDustSensors() {
    if (this.dustSensorsLayer) {
      console.log('清除粉尘传感器')
      this.dustSensorsLayer.clear()
    }
  }

  // 启用传感器编辑模式
  enableSensorEditMode(sensor, callback) {
    console.log('🖊️ 启用传感器编辑模式', sensor)
    this.isSensorEditMode = true
    this.sensorEditModeCallback = callback
    this.currentEditingSensor = sensor

    // 清除当前的传感器
    this.clearDustSensors()

    // 创建可编辑的传感器图层
    if (!this.dustSensorsLayer) {
      this.dustSensorsLayer = new mars3d.layer.GraphicLayer()
      this.mapInstance.addLayer(this.dustSensorsLayer)
    }

    // 使用 PointEntity 作为可拖动标记
    const marker = new mars3d.graphic.PointEntity({
      id: `${sensor.id}-edit`,
      position: sensor.position,
      style: {
        color: '#ff6600', // 橙色表示编辑状态
        pixelSize: 20,
        outlineColor: '#ffffff',
        outlineWidth: 3,
        clampToGround: true,
      },
      attr: sensor,
    })

    this.dustSensorsLayer.addGraphic(marker)

    // 启用标记点的编辑功能
    marker.hasEdit = true

    // 使用 setTimeout 确保图形已完全添加后再启动编辑
    setTimeout(() => {
      marker.startEditing()
      console.log(`✅ 已启用 ${sensor.name} 的编辑功能`)
    }, 100)

    // 监听标记点的编辑移动事件
    marker.on(mars3d.EventType.editMovePoint, (e) => {
      const newPosition = e.graphic.position

      // 确保获取正确的经纬度值
      let lng, lat
      if (newPosition.lng !== undefined && newPosition.lat !== undefined) {
        lng = newPosition.lng
        lat = newPosition.lat
      } else if (
        newPosition.longitude !== undefined &&
        newPosition.latitude !== undefined
      ) {
        lng = newPosition.longitude
        lat = newPosition.latitude
      } else {
        console.error('❌ 无法获取坐标:', newPosition)
        return
      }

      const newCoord = [lng, lat]
      console.log(`📌 ${sensor.name} 移动到:`, newCoord)

      // 触发回调通知Vue组件
      if (this.sensorEditModeCallback) {
        this.sensorEditModeCallback({
          sensorId: sensor.id,
          newPosition: newCoord,
        })
      }
    })

    console.log(`🖊️ 传感器编辑模式已启用，拖动橙色标记点可调整位置`)
  }

  // 禁用传感器编辑模式
  disableSensorEditMode() {
    console.log('🔒 禁用传感器编辑模式')
    this.isSensorEditMode = false
    this.sensorEditModeCallback = null

    // 停止所有图形的编辑状态
    if (this.dustSensorsLayer) {
      this.dustSensorsLayer.eachGraphic((graphic) => {
        if (graphic.isEditing) {
          graphic.stopEditing()
        }
      })
    }

    // 重新添加非编辑模式的传感器
    if (this.currentEditingSensor) {
      // 需要从外部重新添加传感器，这里只清除
      this.clearDustSensors()
    }

    this.currentEditingSensor = null
    console.log('🔒 传感器编辑模式已禁用')
  }

  addWmsLayer(data, mapCopy) {
    const tileLayer = new mars3d.layer.XyzLayer({
      id: 'rgbTmsLayer',
      name: 'RGB融合切片',
      url: `${data.satelliteUrl}/{z}/{x}/{y}.png`,
      minimumLevel: data.satelliteObj.minzoom,
      maximumLevel: data.satelliteObj.maxzoom,
      tileWidth: data.satelliteObj.tilesize,
      tileHeight: data.satelliteObj.tilesize,
      rectangle: {
        xmin: data.satelliteObj.bounds.west,
        xmax: data.satelliteObj.bounds.east,
        ymin: data.satelliteObj.bounds.south,
        ymax: data.satelliteObj.bounds.north,
      },
      crs: 'EPSG:4326',
      tms: data.satelliteObj.tiletrans === 'tms', // 启用 TMS 模式
      flyTo: true,
    })
    // 添加到图层组
    if (mapCopy) {
      mapCopy.addLayer(tileLayer)
    } else {
      this.mapInstance.addLayer(tileLayer)
    }
    
  }

  addWmsLayerCopy(data, mapCopy) {
    const tileLayer = new mars3d.layer.XyzLayer({
      id: 'rgbTmsLayer',
      name: 'RGB融合切片',
      url: `${data.satelliteUrl}/{z}/{x}/{y}.png`,
      minimumLevel: data.satelliteObj.minzoom,
      maximumLevel: data.satelliteObj.maxzoom,
      tileWidth: data.satelliteObj.tilesize,
      tileHeight: data.satelliteObj.tilesize,
      rectangle: {
        xmin: data.satelliteObj.bounds.west,
        xmax: data.satelliteObj.bounds.east,
        ymin: data.satelliteObj.bounds.south,
        ymax: data.satelliteObj.bounds.north,
      },
      crs: 'EPSG:4326',
      tms: data.satelliteObj.tiletrans === 'tms', // 启用 TMS 模式
    })
    // 添加到图层组
    if (mapCopy) {
      mapCopy.addLayer(tileLayer)
    } else {
      this.mapInstance.addLayer(tileLayer)
    }
    
  }

  // 清除wms
  clearWms() {
    if (this.mapInstance?.getLayerById('rgbTmsLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('rgbTmsLayer'));
    }
  }

  add3Dtiles(url, mapCopy) {
    if (this.mapInstance.getLayerById('mineTilesetLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('mineTilesetLayer'));
    }
    // 三维模型
    const option = {
      id: 'mineTilesetLayer',
      url: url,
      maximumScreenSpaceError: 8,
      cacheBytes: 4073741824, // 1024MB = 1024*1024*1024
      maximumCacheOverflowBytes: 2048 * 1024 * 1024 * 15, // 2048MB = 2048*1024*1024
      dynamicScreenSpaceError: true,
      cullWithChildrenBounds: false,
      skipLevelOfDetail: true, //是Cesium在1.5x 引入的一个优化参数，这个参数在金字塔数据加载中，可以跳过一些级别，这样整体的效率会高一些，数据占用也会小一些。但是带来的异常是：1） 加载过程中闪烁，看起来像是透过去了，数据载入完成后正常。2，有些异常的面片，这个还是因为两级LOD之间数据差异较大，导致的。当这个参数设置false，两级之间的变化更平滑，不会跳跃穿透，但是清晰的数据需要更长，而且还有个致命问题，一旦某一个tile数据无法请求到或者失败，导致一直不清晰。所以我们建议：对于网络条件好，并且数据总量较小的情况下，可以设置false，提升数据显示质量。
      loadSiblings: true, // 如果为true则不会在已加载完模型后，自动从中心开始超清化模型
      cullRequestsWhileMoving: true,
      cullRequestsWhileMovingMultiplier: 10, //【重要】 值越小能够更快的剔除
      preferLeaves: true, //【重要】这个参数默认是false，同等条件下，叶子节点会优先加载。但是Cesium的tile加载优先级有很多考虑条件，这个只是其中之一，如果skipLevelOfDetail=false，这个参数几乎无意义。所以要配合skipLevelOfDetail=true来使用，此时设置preferLeaves=true。这样我们就能最快的看见符合当前视觉精度的块，对于提升大数据以及网络环境不好的前提下有一点点改善意义。
      progressiveResolutionHeightFraction: 0.5, //【重要】 数值偏于0能够让初始加载变得模糊
      dynamicScreenSpaceError: true, // true时会在真正的全屏加载完之后才清晰化模型
      preloadWhenHidden: true, //tileset.show是false时，也去预加载数据
    };
    this.uav3Dlayer = new mars3d.layer.TilesetLayer(option);
    this.mapInstance.addLayer(this.uav3Dlayer);
    this.uav3Dlayer.readyPromise.then((layer) => {
      layer.flyTo({
        pitch: -45,
      });
    });
  }

  add3DtilesCopy(url, mapCopy) {
    // 三维模型
    const option = {
      id: mapCopy? "mineTilesetLayer123" : 'mineTilesetLayer',
      url: url,
      maximumScreenSpaceError: 8,
      cacheBytes: 4073741824, // 1024MB = 1024*1024*1024
      maximumCacheOverflowBytes: 2048 * 1024 * 1024 * 15, // 2048MB = 2048*1024*1024
      dynamicScreenSpaceError: true,
      cullWithChildrenBounds: false,
      skipLevelOfDetail: true, //是Cesium在1.5x 引入的一个优化参数，这个参数在金字塔数据加载中，可以跳过一些级别，这样整体的效率会高一些，数据占用也会小一些。但是带来的异常是：1） 加载过程中闪烁，看起来像是透过去了，数据载入完成后正常。2，有些异常的面片，这个还是因为两级LOD之间数据差异较大，导致的。当这个参数设置false，两级之间的变化更平滑，不会跳跃穿透，但是清晰的数据需要更长，而且还有个致命问题，一旦某一个tile数据无法请求到或者失败，导致一直不清晰。所以我们建议：对于网络条件好，并且数据总量较小的情况下，可以设置false，提升数据显示质量。
      loadSiblings: true, // 如果为true则不会在已加载完模型后，自动从中心开始超清化模型
      cullRequestsWhileMoving: true,
      cullRequestsWhileMovingMultiplier: 10, //【重要】 值越小能够更快的剔除
      preferLeaves: true, //【重要】这个参数默认是false，同等条件下，叶子节点会优先加载。但是Cesium的tile加载优先级有很多考虑条件，这个只是其中之一，如果skipLevelOfDetail=false，这个参数几乎无意义。所以要配合skipLevelOfDetail=true来使用，此时设置preferLeaves=true。这样我们就能最快的看见符合当前视觉精度的块，对于提升大数据以及网络环境不好的前提下有一点点改善意义。
      progressiveResolutionHeightFraction: 0.5, //【重要】 数值偏于0能够让初始加载变得模糊
      dynamicScreenSpaceError: true, // true时会在真正的全屏加载完之后才清晰化模型
      preloadWhenHidden: true, //tileset.show是false时，也去预加载数据
    };

    if (mapCopy) {
      const uavLayer = new mars3d.layer.TilesetLayer(option);
      mapCopy.addLayer(uavLayer);
      // uavLayer.readyPromise.then((layer) => {
      //   layer.flyTo({
      //     pitch: -45,
      //   });
      // });
    } else {
      this.uav3Dlayer = new mars3d.layer.TilesetLayer(option);
      this.mapInstance.addLayer(this.uav3Dlayer);
      // this.uav3Dlayer.readyPromise.then((layer) => {
      //   layer.flyTo({
      //     pitch: -45,
      //   });
      // });
    }
  }

  // 清除3d模型
  clear3Dtiles() {
    if (this.mapInstance.getLayerById('mineTilesetLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('mineTilesetLayer'));
    }
  }

  // 添加物联网设备
  addDevicePoints(data, callback) {
    // 增加离线模式判断
    for (let i=0; i<data.length; i++) {
      const position = [data[i].longitude, data[i].latitude, data[i].height];
      const graphic = new mars3d.graphic.BillboardPrimitive({
        id: `device_${data[i].sensorId}`,
        attr: data[i],
        position,
        style: {
          image:
              data[i].sensorType == '01'
              ? "img/marker/camera.png" :
              data[i].sensorType == '02'
              ? "img/marker/weather.png" : "img/marker/dust.png",
          scale: 1,
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          // visibleDepth: false,
          label: {
            font_size: 14,
            text: data[i].sensorName,
            background: true,
            pixelOffsetY: -48,
            distanceDisplayCondition: true,
            distanceDisplayCondition_far: 30000,
          },
          clampToGround: true,
        },
      })
      graphic.on(mars3d.EventType.click, (e) => {
        callback(e,true);
      });
      if (data[i].sensorType == '01') { // 物候相机
        this.iotQxLayer.addGraphic(graphic)
      } else if (data[i].sensorType == '02') { // 气象站
        this.iotCameraLayer.addGraphic(graphic)
      } else { // 粉尘监测仪
        this.iotDustLayer.addGraphic(graphic)
      }
    }
  }
// 添加指标下物联网设备
  addIndicatorsPoints(data, callback) {
    // 增加离线模式判断
    for (let i=0; i<data.length; i++) {
      const position = [data[i].longitude, data[i].latitude, data[i].height];
      const graphic = new mars3d.graphic.BillboardPrimitive({
        id: `device_${data[i].sensorId}`,
        attr: data[i],
        position,
        style: {
          image: data[i].sensorType == '04'
              ? "img/marker/wind.png" :
              data[i].sensorType == '05'
                  ? "img/marker/soil.png" : "img/marker/dust.png",
          scale: 1,
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          label: {
            font_size: 14,
            text: data[i].sensorName,
            background: true,
            pixelOffsetY: -48,
            distanceDisplayCondition: true,
            distanceDisplayCondition_far: 30000,
          },
          clampToGround: true,
        },
      })
      graphic.on(mars3d.EventType.click, (e) => {
        callback(e,true);
      });
      if (data[i].sensorType == '03') { // 粉尘仪
        this.iotIndicatorsDustLayer.addGraphic(graphic)
      }else if (data[i].sensorType == '04') { // 起沙风速监测仪
        this.iotIndicatorsWindLayer.addGraphic(graphic)
      }else if (data[i].sensorType == '05') { // 土壤侵蚀监测站
        this.iotIndicatorsSoilLayer.addGraphic(graphic)
      }
    }
  }
  deletecaiPoints(data){
    this.pointIndicatorsDustLayer.clear()
    const pointId = `cpoint_${data.subTopicId}_${data.measurePointId}`
    // console.log('要删除的id',pointId)
    // 尝试从 pointIndicatorsDustLayer 中查找并移除
    const graphic = this.pointIndicatorsDustLayer.getGraphicById(pointId)
    if (graphic) {
      this.pointIndicatorsDustLayer.removeGraphic(graphic)
      console.log(`已移除采样点: ${pointId}`)
      return true
    }
    console.log(`未找到采样点: ${pointId}`)
    return false
  }
  addcaiPoints(data, callback) {
    // 增加离线模式判断
    for (let i=0; i<data.length; i++) {
      console.log('`cpoint_${data[i].subTopicId}_${data[i].measurePointId}`',`cpoint_${data[i].subTopicId}_${data[i].measurePointId}`)
      const position = [data[i].longitude, data[i].latitude, data[i].height];
      const graphic = new mars3d.graphic.BillboardPrimitive({
        id: `cpoint_${data[i].subTopicId}_${data[i].measurePointId}`,
        attr: data[i],
        position,
        style: {
          image: "img/marker/cayang.png",
          scale: 1,
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          label: {
            font_size: 14,
            text: data[i].measureName,
            background: true,
            pixelOffsetY: -48,
            distanceDisplayCondition: true,
            distanceDisplayCondition_far: 30000,
          },
          clampToGround: false,
        },
      })
      graphic.on(mars3d.EventType.click, (e) => {
        callback(e,true);
      });
      if(data[i].indexId == 5){
        this.pointIndicatorsDustLayer.addGraphic(graphic)
      }
    }
  }

  //显示/隐藏点击指标后的粉尘设备
  showOrHideIndicatorsDust(status) {
    this.iotIndicatorsDustLayer.show = status;
  }
  showOrHidePoint(status) {
    this.pointIndicatorsDustLayer.show = status;
  }
  //显示/隐藏点击指标后的起沙风速监测仪设备
  showOrHideIndicatorsWind(status) {
    this.iotIndicatorsWindLayer.show = status;

  }
  //显示/隐藏点击指标后的土壤侵蚀监测站设备
  showOrHideIndicatorSoil(status) {
    this.iotIndicatorsSoilLayer.show = status;

  }
  clearIndicator(){
    this.pointIndicatorsDustLayer.clear()
    this.iotIndicatorsWindLayer.clear()
    this.iotIndicatorsSoilLayer.clear()
    this.pointIndicatorsDustLayer.clear()
  }
  // 显示/隐藏物联网设备
  showOrHideDevices(status) {
    this.iotQxLayer.show = status;
    this.iotCameraLayer.show = status;
    this.iotDustLayer.show = status;
  }

  // copy地图中显示/隐藏物联网设备
  showOrHideDevicesCopyMap(status) {
    this.mapCompare.mapEx.getLayerById('iotQxLayerId').show = false
    this.mapCompare.mapEx.getLayerById('iotCameraLayerId').show = false
    this.mapCompare.mapEx.getLayerById('iotDustLayerId').show = false
  }

  // 初始化测量工具
  initMeasurePlayer() {
    // 初始化量算工具
    this.measureMain = new mars3d.thing.Measure({
      label: {
        color: '#ffffff',
        font_family: '楷体',
        font_size: 20,
        background: false,
      },
      isAutoEditing: false, // 关闭编辑功能（放置卡顿）
    })
    this.mapInstance.addThing(this.measureMain)
    // 监听测里结束事件
    this.measureMain.on(mars3d.EventType.end, (e) => {
      this.syncMeasureResult(e)
    })
  }

  // 地图测量
  measureCommand(command) {
    switch (command) {
      case '清除结果':
        this.measureMain.clear()
        this.measureMapEx?.clear()
        if (this.mapCompare) {
          const graphiclayer = this.mapCompare.mapEx.getLayerById('mapExGraphicLayer')
          graphiclayer.clear(true)
        }
        break
      case '空间距离':
        this.measureMain.distance({
          showAddText: true,
        })
        this.measureMapEx?.distance({
          showAddText: true,
        })
        break
      case '贴地距离':
        this.measureMain.distanceSurface({
          showAddText: true,
          exact: false,
        })
        this.measureMapEx?.distanceSurface({
          showAddText: true,
          exact: false,
        })
        break
      case '水平面积':
        this.measureMain.area()
        this.measureMapEx?.area()
        break
      case '贴地面积':
        this.measureMain.areaSurface({
          style: {
            color: '#00a6ff',
          },
          splitNum: 10,
          exact: false,
        })
        this.measureMapEx?.areaSurface({
          style: {
            color: '#00a6ff',
          },
          splitNum: 10,
          exact: false,
        })
        break
      case '坐标测量':
        this.measureMain.point()
        this.measureMapEx?.point()
        break
      case '坡面角':
        this.measureMain.heightTriangle()
        this.measureMapEx?.heightTriangle()
        break
      default:
        break
    }
  }

  // 加载生态参量-- 两个生态参量数据加载时解决了闪动的问题
  addEcologicalData(data, callback, isflyTo = true) {
    const { imagedata, xmin, xmax, ymin, ymax } = data
    const imgUrl = base64ToImageUrl(`data:image/png;base64,${imagedata}`)
    let currentImgLayer = this.plantGroupLayer.getLayerById('currentImgLayerId')
    if (!currentImgLayer) {
      currentImgLayer = new mars3d.layer.ImageLayer({
        id: 'currentImgLayerId',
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
      this.plantGroupLayer.addLayer(currentImgLayer)
      currentImgLayer.readyPromise.then((layer) => {
        if (callback) {
          callback(currentImgLayer)
        }
      })
    } else {
      // 如果存在就直接更改
      let nextImgLayer = new mars3d.layer.ImageLayer({
        id: 'nextImgLayerId',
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
      this.plantGroupLayer.addLayer(nextImgLayer)
      // 加个延时器 防止闪动
      setTimeout(() => {
        currentImgLayer.remove(true)
        nextImgLayer.id = 'currentImgLayerId'
        nextImgLayer.zIndex = 10
        if (callback) {
          callback(nextImgLayer)
        }
      }, 300)
    }

    // this.mapInstance.flyToExtent({ xmin, ymin, xmax, ymax })
  }

  // 清除生态参量
  clearEcological() {
    this.plantGroupLayer.removeAllLayer()
  }
}

export default mapUtil
