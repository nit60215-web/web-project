import * as mars3d from 'mars3d'
import * as Cesium from 'mars3d-cesium'
import * as turf from '@turf/turf'
import basicData from "@/assets/data/basic.json";

class mapUtil {
  mapInstance
  // 边界范围图层
  boundaryLayer
  // 缓存原始样式
  originalStyles
  // 标题点击回调函数
  onTitleClickCallback
  //默认边界
  basicLayer
  constructor(map) {
    if (map) this.mapInstance = map
    else throw new Error('constructor参数不能为空！')

    // 创建边界范围图层
    this.boundaryLayer = new mars3d.layer.GraphicLayer()
    this.mapInstance.addLayer(this.boundaryLayer)
    this.basicLayer = new mars3d.layer.GraphicLayer()
    this.mapInstance.addLayer(this.basicLayer)

    // 初始化原始样式缓存
    this.originalStyles = new Map()
  }

  // 使用用户提供的实际边界范围数据
  generateBoundaryData() {
    // 用户提供的原始坐标数据
    const originalCoordinates = [
      [111.192262, 39.783428],
      [111.185369, 39.709064],
      [111.326146, 39.705931],
      [111.322859, 39.78152],
      [111.192262, 39.783428],
    ];

    // 计算中心点
    const center = this.calculateCenter(originalCoordinates);
    // 缩放因子，增大值使区域变大
    const scaleFactor = 0.3;
    
    // 生成不同形状的坐标
    const shapes = this.generateDifferentShapes(center, scaleFactor);

    // 生成3个边界范围，使用不同形状的坐标
    const boundaries = [
      {
        id: 'boundary1',
        name: '斑块1',
        type: 'default',
        coordinates: shapes.rectangle, // 矩形
        color: '#00d361', // 绿色
      },
      {
        id: 'boundary2',
        name: '斑块2',
        type: 'manual',
        coordinates: shapes.hexagon, // 六边形
        color: '#409eff', // 蓝色
      },
      {
        id: 'boundary3',
        name: '斑块3',
        type: 'record',
        coordinates: shapes.irregular, // 不规则图形
        color: '#f56c6c', // 红色
      }
    ]

    return boundaries
  }
  
  // 生成不同形状的坐标
  generateDifferentShapes(center, scaleFactor) {
    const radius = 0.005 * scaleFactor * 10; // 增大基础半径，使区域更明显
    
    return {
      // 矩形
      rectangle: this.generateRectangle(center, radius),
      // 六边形
      hexagon: this.generateRegularPolygon(center, radius, 6),
      // 不规则图形
      irregular: this.generateIrregularShape(center, radius)
    };
  }
  
  // 生成正多边形坐标
  generateRegularPolygon(center, radius, sides) {
    const coordinates = [];
    const angleStep = (Math.PI * 2) / sides;
    
    for (let i = 0; i < sides; i++) {
      const angle = i * angleStep;
      const x = center[0] + Math.cos(angle) * radius;
      const y = center[1] + Math.sin(angle) * radius;
      coordinates.push([x, y]);
    }
    
    // 闭合多边形
    coordinates.push(coordinates[0]);
    return coordinates;
  }
  
  // 生成星形多边形坐标
  generateStarPolygon(center, radius, points) {
    const coordinates = [];
    const angleStep = (Math.PI * 2) / points;
    const innerRadius = radius * 0.5;
    
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? radius : innerRadius;
      const angle = (i / 2) * angleStep - Math.PI / 2;
      const x = center[0] + Math.cos(angle) * r;
      const y = center[1] + Math.sin(angle) * r;
      coordinates.push([x, y]);
    }
    
    // 闭合星形
    coordinates.push(coordinates[0]);
    return coordinates;
  }
  
  // 生成矩形坐标
  generateRectangle(center, radius) {
    const coordinates = [];
    // 矩形宽高比例为2:1
    const width = radius * 2;
    const height = radius;
    
    // 计算矩形四个顶点
    coordinates.push([center[0] - width / 2, center[1] - height / 2]); // 左下
    coordinates.push([center[0] + width / 2, center[1] - height / 2]); // 右下
    coordinates.push([center[0] + width / 2, center[1] + height / 2]); // 右上
    coordinates.push([center[0] - width / 2, center[1] + height / 2]); // 左上
    
    // 闭合矩形
    coordinates.push(coordinates[0]);
    return coordinates;
  }
  
  // 生成不规则图形坐标
  generateIrregularShape(center, radius) {
    const coordinates = [];
    const pointCount = 8; // 8个顶点的不规则图形
    const angleStep = (Math.PI * 2) / pointCount;
    
    // 生成不规则形状（随机调整每个顶点的半径）
    for (let i = 0; i < pointCount; i++) {
      // 为每个顶点生成随机半径（0.7-1.3倍基础半径）
      const randomRadius = radius * (0.7 + Math.random() * 0.6);
      const angle = i * angleStep;
      const x = center[0] + Math.cos(angle) * randomRadius;
      const y = center[1] + Math.sin(angle) * randomRadius;
      coordinates.push([x, y]);
    }
    
    // 闭合不规则图形
    coordinates.push(coordinates[0]);
    return coordinates;
  }
  
  // 计算坐标中心点
  calculateCenter(coordinates) {
    let sumLng = 0;
    let sumLat = 0;
    const count = coordinates.length;
    
    for (const coord of coordinates) {
      sumLng += coord[0];
      sumLat += coord[1];
    }
    
    return [sumLng / count, sumLat / count];
  }
  
  // 缩放坐标
  scaleCoordinates(coordinates, center, scaleFactor) {
    return coordinates.map(coord => {
      // 计算坐标相对于中心点的偏移
      const offsetLng = (coord[0] - center[0]) * scaleFactor;
      const offsetLat = (coord[1] - center[1]) * scaleFactor;
      // 缩放后坐标 = 中心点 + 缩放后的偏移
      return [center[0] + offsetLng, center[1] + offsetLat];
    });
  }

  // 在地图上渲染边界范围
  renderBoundaries() {
    // 清除现有边界
    this.clearBoundaries()

    // 获取边界数据
    const boundaries = this.generateBoundaryData()

    // 渲染每个边界
    boundaries.forEach((boundary, index) => {
      let coordinates = boundary.coordinates;
      // 为不同区域添加不同的偏移，避免重叠
      const offsetDistance = 0.02; // 增大偏移量，避免区域重叠
      switch(index) {
        case 1:
          // 第二个区域：右方偏移
          coordinates = boundary.coordinates.map(coord => {
            return [coord[0] + offsetDistance * 2, coord[1]];
          });
          break;
        case 2:
          // 第三个区域：右下方偏移，增加向下移动距离
          coordinates = boundary.coordinates.map(coord => {
            return [coord[0] + offsetDistance, coord[1] - offsetDistance * 1.5];
          });
          break;
        default:
          // 第一个区域：中心位置
          break;
      }
      this.addBoundary(boundary, coordinates)
    })

    // 视角定位到边界区域
    this.flyToBoundaries()
  }

  // 添加单个边界到地图
  addBoundary(boundary, coordinates) {
    // 剥离高程，用于 Turf 和贴地显示
    const coords2D = coordinates;

    // 计算中心点
    const polygon = turf.polygon([coords2D])
    const center = turf.centerOfMass(polygon)
    const centerLngLat = center.geometry.coordinates

    // 创建多边形图形
    const graphic = new mars3d.graphic.PolygonPrimitive({
      id: boundary.id,
      attr: boundary,
      positions: coords2D, // 二维坐标
      style: {
        fill: true,
        color: boundary.color,
        opacity: 0.5,
        outline: true,
        outlineColor: '#fff',
        outlineWidth: 2,
        clampToGround: true, // 关键：确保贴地显示
      },
    })

    // 缓存原始样式
    this.originalStyles.set(graphic.id, { ...graphic.style })

    // 创建标题标签
    const titleGraphic = new mars3d.graphic.DivGraphic({
      id: 'title-' + boundary.id,
      attr: boundary,
      position: centerLngLat,
      style: {
        html: `<div class="marsBlueGradientPnl"><div>${boundary.name}</div></div>`,
        offsetY: -60,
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

    // 添加到图层
    this.boundaryLayer.addGraphic(graphic)
    this.boundaryLayer.addGraphic(titleGraphic)

    // 添加点击事件
    graphic.on(mars3d.EventType.click, (e) => {
      console.log('点击了边界:', e.graphic.options.attr.name)
      // 可以添加点击后的处理逻辑
    })

    titleGraphic.on(mars3d.EventType.click, (e) => {
      console.log('点击了标题:', e.graphic.options.attr.name)
      // 调用回调函数处理点击事件
      if (this.onTitleClickCallback) {
        this.onTitleClickCallback(e.graphic.options.attr)
      }
    })
  }

  // 视角定位到边界区域
  flyToBoundaries() {
    if (this.boundaryLayer.getGraphics().length > 0) {
      this.boundaryLayer.flyTo({ scale: 1, pitch: -45 })
    }
  }

  // 清除所有边界
  clearBoundaries() {
    if (this.boundaryLayer) {
      this.boundaryLayer.clear()
    }
    // 清空原始样式缓存
    this.originalStyles.clear()
  }

  // 重新渲染边界
  refreshBoundaries() {
    this.renderBoundaries()
  }

  // 获取指定类型的边界
  getBoundariesByType(type) {
    return this.boundaryLayer.getGraphics().filter((graphic) => {
      // 只返回多边形图形，不返回标题图形
      return graphic instanceof mars3d.graphic.PolygonPrimitive && 
             graphic.options.attr.type === type
    })
  }

  // 设置标题点击回调函数
  setOnTitleClickCallback(callback) {
    this.onTitleClickCallback = callback
  }

  // 高亮显示指定边界
  highlightBoundary(boundaryId) {
    // 清除所有高亮
    this.boundaryLayer.getGraphics().forEach((graphic) => {
      if (graphic instanceof mars3d.graphic.PolygonPrimitive) {
        const originalStyle = this.originalStyles.get(graphic.id)
        if (originalStyle) {
          graphic.style = { ...originalStyle }
        }
      }
    })

    // 高亮指定边界
    const graphic = this.boundaryLayer.getGraphicById(boundaryId)
    if (graphic) {
      graphic.style.outlineWidth = 5
      this.mapInstance.flyToGraphic(graphic, { scale: 1.5 })
    }
  }
  //添加默认边界
  addBasicBoundary (data) {
    let positions = data.geometry.coordinates
    if(data.geometry.type==='MultiPolygon'){
      data.geometry.coordinates.forEach((item,index)=>{
        const graphic = new mars3d.graphic.PolygonPrimitive({
          id: 'repair'+data.properties.id+'-'+index,
          positions: item, // 二维坐标
          style: {
            fill: false,
            outline: true,
            clampToGround: true,
            outlineStyle: {
              color: "#00e5d0",
              width: 5,
              opacity: 1,
            },
          },
        })
        this.basicLayer.addGraphic(graphic)
      })
    }else{
      const graphic = new mars3d.graphic.PolygonEntity({
        id: 'basic'+data.properties.dump_id,
        positions: positions,
        style: {
          fill: false,
          outline: true,
          clampToGround: true,
          outlineStyle: {
            color: "#00e5d0",
            width: 5,
            opacity: 1,
          },
        },
      });
      this.basicLayer.addGraphic(graphic);
    }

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
}

export default mapUtil