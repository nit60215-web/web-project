// src/utils/MapUtil.js 或 src/views/green-mines/utils/map.js

import * as mars3d from 'mars3d'
import * as Cesium from 'mars3d-cesium'
import * as turf from '@turf/turf'
import proj4 from 'proj4'

// 定义 EPSG:4490 投影（CGCS2000 / 3° GK zone 39）
if (!proj4.defs['EPSG:4490']) {
  proj4.defs(
    'EPSG:4490',
    '+proj=tmerc +lat_0=0 +lon_0=117 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +units=m +no_defs'
  )
}

class MapUtil {
  mapInstance
  taskRangeLayer
  topicGraphics = [] // 只存 Polygon 图形
  originalStyles = new Map()
  categoryTitles = new Map() // 存储每个类型的标题图形
  categoryMaxAreas = new Map() // 存储每个类型的最大区域

  constructor(map) {
    if (!map) throw new Error('MapUtil 构造函数参数 map 不能为空！')
    this.mapInstance = map

    this.taskRangeLayer = new mars3d.layer.GraphicLayer({
      name: '绿色矿山范围',
      visible: true,
      zIndex: 100,
    })

    const added = this.mapInstance.addLayer(this.taskRangeLayer)
    console.log('图层是否添加成功:', added)
  }

  addTopicsRange(data, callbackClick) {
    console.log('课题数据', data)
    if (!data || !data.coordinates || !data.coordinates[0]) {
      console.error('无效的GeoJSON数据:', data)
      return
    }

    let coords2D = []
    if (Array.isArray(data.coordinates[0][0])) {
      // 多环 Polygon: [[ring1], [ring2]]
      coords2D = data.coordinates[0]
    } else if (Array.isArray(data.coordinates[0])) {
      // 单环 Polygon: [pt1, pt2, ...]
      coords2D = data.coordinates
    } else {
      console.error('无法解析 coordinates 结构:', data.coordinates)
      return
    }

    // 验证坐标有效性（假设后端返回的是 EPSG:4326）
    const validCoords = coords2D.every(
      ([lng, lat]) =>
        typeof lng === 'number' &&
        typeof lat === 'number' &&
        lng >= -180 &&
        lng <= 180 &&
        lat >= -90 &&
        lat <= 90
    )

    if (!validCoords) {
      console.error('存在无效坐标，跳过此图形')
      return
    }

    let topicName = ''
    switch (data.category) {
      case 1:
        topicName = '剥离区'
        break
      case 2:
        topicName = '采煤区'
        break
      case 3:
        topicName = '排土场'
        break
      case 4:
        topicName = '修复区'
        break
      default:
        topicName = '未命名区域'
        break
    }
    const color = data.color || '#00eaff'

    // 创建多边形图形
    const graphic = new mars3d.graphic.PolygonPrimitive({
      id: 'topic' + (data.id || Math.random().toString(36).slice(2)),
      attr: data,
      positions: coords2D,
      style: {
        fill: true,
        color: color,
        opacity: 0.5,
        outline: true,
        outlineColor: '#fff',
        outlineWidth: 2,
        clampToGround: true,
        visible: true,
      },
    })

    // 存入管理数组
    this.topicGraphics.push(graphic)
    this.originalStyles.set(graphic.id, { ...graphic.style })

    // 绑定点击事件（仅区域）
    if (callbackClick?.callbackClickArea) {
      graphic.on(mars3d.EventType.click, callbackClick.callbackClickArea)
    }

    // 添加点击事件，实现近距离飞行
    graphic.on(mars3d.EventType.click, (event) => {
      console.log('点击了区域，执行近距离飞行动作')
      this.flyToGraphic(graphic, true) // 传入true参数，表示近距离飞行
    })

    // 计算区域面积，并跟踪每个类别的最大区域
    const polygon = turf.polygon([coords2D])
    const area = turf.area(polygon) // 单位：平方米

    // 获取当前类别的最大区域
    const currentMaxArea = this.categoryMaxAreas.get(data.category)

    // 添加到图层
    if (this.taskRangeLayer) {
      this.taskRangeLayer.addGraphic(graphic)
      // 只在当前区域是最大区域时才飞到该区域
      if (!currentMaxArea || area > currentMaxArea.area) {
        // this.flyToGraphic(graphic)
      }
    }

    // 如果当前区域更大，更新最大区域
    if (!currentMaxArea || area > currentMaxArea.area) {
      this.categoryMaxAreas.set(data.category, {
        area: area,
        coords: coords2D,
        name: topicName,
        color: color,
      })

      // 如果已经有标题，先移除旧标题
      if (this.categoryTitles.has(data.category)) {
        const oldTitle = this.categoryTitles.get(data.category)
        if (this.taskRangeLayer) {
          this.taskRangeLayer.removeGraphic(oldTitle)
        }
        this.categoryTitles.delete(data.category)
      }

      // 创建并添加新标题到最大区域
      this.addCategoryTitle(data.category, topicName, coords2D, color)
    }
  }
  //添加默认边界
  addBoundary (data) {
    let positions = data.coordinates

    if(data.type==='MultiPolygon'){
      console.log(9999)
      console.log(positions)
      positions.forEach((item,index)=>{
        console.log(item)
        const graphic = new mars3d.graphic.PolygonPrimitive({
          id: data.id+'-'+index,
          positions: item, // 二维坐标
          style: {
            fill: true,
            color: data.color,
            opacity: 0.5,
            outline: true,
            outlineColor: '#fff',
            outlineWidth: 2,
            clampToGround: true,
            visible: true,
          },
        })
        this.taskRangeLayer.addGraphic(graphic)
      })
    }else{
      const graphic = new mars3d.graphic.PolygonEntity({
        id: data.id,
        positions: positions,
        style: {
          fill: true,
          color: data.color,
          opacity: 0.5,
          outline: true,
          outlineColor: '#fff',
          outlineWidth: 2,
          clampToGround: true,
          visible: true,
        },
      });
      this.taskRangeLayer.addGraphic(graphic);
    }

  }
  // 添加类型标题
  addCategoryTitle(category, name, coords, color) {
    // 计算区域中心点作为标题位置
    const polygon = turf.polygon([coords])
    const center = turf.centerOfMass(polygon)
    const [lng, lat] = center.geometry.coordinates

    // 创建标题图形 - 参考project-supervision的样式，使用DivGraphic
    const titleGraphic = new mars3d.graphic.DivGraphic({
      id: `title-category-${category}`,
      attr: { category, name },
      position: [lng, lat], // 二维坐标，clampToGround会处理高度
      style: {
        html: `<div class="marsBlueGradientPnl"><div>${name}</div></div>`,
        offsetY: -60, // 向上偏移，避免被区域遮挡
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
          0,
          400000
        ), // 与project-supervision保持一致
        clampToGround: true,
        highlight: {
          type: mars3d.EventType.click,
          className: 'marsBlueGradientPnl-highlight',
        },
      },
    })

    // 存入管理数组
    this.categoryTitles.set(category, titleGraphic)

    // 添加到图层
    if (this.taskRangeLayer) {
      this.taskRangeLayer.addGraphic(titleGraphic)
      console.log(`已添加${name}标题，位置：${lng}, ${lat}`)
    }
  }

  /**
   * 飞行动作，支持近距离和远距离飞行
   * @param {Object} graphic - 要飞行到的图形对象
   * @param {boolean} isClose - 是否近距离飞行，默认false
   */
  flyToGraphic(graphic, isClose = false) {
    if (!graphic || !this.mapInstance) return

    try {
      console.log(
        '飞行动作 - graphic类型:',
        graphic.constructor.name,
        'isClose:',
        isClose
      )

      // 根据是否近距离飞行设置不同的缩放比例
      const scale = isClose ? 0.8 : 1.2 // 0.8表示合适的近距离，不要太近

      // 优先使用graphic内置的flyTo方法，这是最可靠的方式
      if (typeof graphic.flyTo === 'function') {
        console.log('使用graphic内置的flyTo方法，缩放比例:', scale)
        graphic.flyTo({
          scale: scale, // 缩放比例，控制飞行后看到的区域大小
          duration: 2, // 飞行持续时间，单位秒
          pitch: -63, // 视角倾斜度，负值表示向下倾斜
          heading: 25, // 视角方向，0表示正北
        })
        return
      }

      // 如果graphic没有flyTo方法，尝试直接让图层flyTo
      if (
        this.taskRangeLayer &&
        typeof this.taskRangeLayer.flyTo === 'function'
      ) {
        console.log('使用图层的flyTo方法，缩放比例:', scale)
        this.taskRangeLayer.flyTo({
          scale: scale,
          duration: 2,
          pitch: -63,
          heading: 25,
        })
        return
      }

      console.warn('没有找到合适的flyTo方法，跳过飞行动作')
    } catch (error) {
      console.error('飞行到图形失败:', error)
      console.error('错误详情:', error.stack)
    }
  }

  /**
   * 将 CGCS2000 高斯-克吕格 3° 分带坐标（如 EPSG:4490）转换为 WGS84 经纬度
   */
  transformToEPSG4326(coords) {
    if (!coords || coords.length === 0) return coords

    const [firstX, firstY] = coords[0] || []
    if (typeof firstX !== 'number' || typeof firstY !== 'number') {
      console.warn('坐标非数值，跳过转换:', coords[0])
      return coords
    }

    const isProjected =
      firstX > 100000 &&
      firstX < 1000000 &&
      firstY > 1000000 &&
      firstY < 6000000

    if (!isProjected) {
      console.log('坐标已是经纬度（EPSG:4326），跳过转换')
      return coords
    }

    const sourceProj =
      '+proj=tmerc +lat_0=0 +lon_0=117 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +units=m +no_defs'
    const targetProj = 'EPSG:4326'

    try {
      const transformed = coords.map((pt) => {
        const [x, y] = pt
        if (typeof x !== 'number' || typeof y !== 'number') return pt
        const [lng, lat] = proj4(sourceProj, targetProj, [x, y])
        return [lng, lat]
      })

      const valid = transformed.every(
        ([lng, lat]) => lng >= 73 && lng <= 136 && lat >= 18 && lat <= 54
      )

      if (!valid) {
        console.error(
          '⚠️ 转换结果超出中国范围，可能投影参数错误！原始坐标:',
          coords[0]
        )
        return coords
      }

      console.log(
        `✅ 成功将 ${coords.length} 个点从 EPSG:4490 转换为 EPSG:4326`
      )
      return transformed
    } catch (error) {
      console.error('❌ proj4 转换失败:', error)
      return coords
    }
  }

  addMergedTopicRange(data, callbackClick) {
    console.log('addMergedTopicRange 方法被调用，数据:', data)
    const { category, mergedGeometry, color } = data

    const polygonsToAdd = []
    if (mergedGeometry.type === 'Polygon') {
      polygonsToAdd.push(mergedGeometry.coordinates)
    } else if (mergedGeometry.type === 'MultiPolygon') {
      mergedGeometry.coordinates.forEach((polygonCoords) => {
        polygonsToAdd.push(polygonCoords)
      })
    }

    polygonsToAdd.forEach((polygonCoords, index) => {
      const graphic = new mars3d.graphic.PolygonPrimitive({
        id: `merged-category-${category}-${index}`,
        attr: { category, coordinates: polygonCoords },
        positions: polygonCoords[0],
        style: {
          fill: true,
          color: color,
          opacity: 0.5,
          outline: true,
          outlineColor: '#fff',
          outlineWidth: 2,
          clampToGround: true,
          visible: true,
        },
      })

      this.topicGraphics.push(graphic)

      if (this.taskRangeLayer) {
        this.taskRangeLayer.addGraphic(graphic)
        if (callbackClick?.callbackClickArea) {
          graphic.on(mars3d.EventType.click, callbackClick.callbackClickArea)
        }

        // 添加点击事件，实现近距离飞行
        graphic.on(mars3d.EventType.click, (event) => {
          console.log('点击了合并区域，执行近距离飞行动作')
          this.flyToGraphic(graphic, true) // 传入true参数，表示近距离飞行
        })
      }
    })

    // 只飞到最大的区域
    if (maxAreaCoords && this.taskRangeLayer) {
      // 找到最大区域对应的graphic
      const maxGraphic = this.topicGraphics.find((graphic) => {
        if (graphic.attr?.coordinates) {
          const coords = graphic.attr.coordinates[0] || graphic.attr.coordinates
          return JSON.stringify(coords) === JSON.stringify(maxAreaCoords)
        }
        return false
      })

      if (maxGraphic) {
        this.flyToGraphic(maxGraphic)
      }
    }

    // 获取类型名称
    let topicName = ''
    switch (category) {
      case 1:
        topicName = '剥离区'
        break
      case 2:
        topicName = '采煤区'
        break
      case 3:
        topicName = '排土场'
        break
      case 4:
        topicName = '修复区'
        break
      default:
        topicName = '未命名区域'
        break
    }

    // 找出合并后最大的区域
    let maxArea = 0
    let maxAreaCoords = null

    polygonsToAdd.forEach((polygonCoords) => {
      // 计算当前多边形的面积
      const polygon = turf.polygon([polygonCoords[0]])
      const area = turf.area(polygon) // 单位：平方米

      // 更新最大区域
      if (area > maxArea) {
        maxArea = area
        maxAreaCoords = polygonCoords[0]
      }
    })

    // 获取当前类别的最大区域
    const currentMaxArea = this.categoryMaxAreas.get(category)

    // 如果合并后的最大区域更大，更新标题
    if (maxAreaCoords && (!currentMaxArea || maxArea > currentMaxArea.area)) {
      // 更新最大区域记录
      this.categoryMaxAreas.set(category, {
        area: maxArea,
        coords: maxAreaCoords,
        name: topicName,
        color: color,
      })

      // 移除旧标题
      if (this.categoryTitles.has(category)) {
        const oldTitle = this.categoryTitles.get(category)
        if (this.taskRangeLayer) {
          this.taskRangeLayer.removeGraphic(oldTitle)
        }
        this.categoryTitles.delete(category)
      }

      // 添加新标题到最大区域
      this.addCategoryTitle(category, topicName, maxAreaCoords, color)
    }
    // 如果还没有标题，添加一个
    else if (maxAreaCoords && !this.categoryTitles.has(category)) {
      this.addCategoryTitle(category, topicName, maxAreaCoords, color)
    }
  }

  /**
   * 清除所有任务范围图形及事件监听器（包含标题）
   */
  clearTaskRange() {
    if (!this.taskRangeLayer) return

    // 解绑所有 click 事件
    this.topicGraphics.forEach((graphic) => {
      if (graphic && typeof graphic.off === 'function') {
        graphic.off(mars3d.EventType.click)
      }
    })

    // 清空图层
    this.taskRangeLayer.clear()

    // 重置状态
    this.topicGraphics = []
    this.originalStyles.clear()
    this.categoryTitles.clear()
    this.categoryMaxAreas.clear()

    console.log('✅ MapUtil: 所有多边形图形、标题、最大区域记录及事件已清理')
  }
}

export default MapUtil
