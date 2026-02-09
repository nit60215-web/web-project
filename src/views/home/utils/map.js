import * as mars3d from "mars3d";
import * as Cesium from "mars3d-cesium";
import { base64ToImageUrl } from "@/utils";

// import * as turf from "@turf/turf";

// import WKT from "terraformer-wkt-parser";

class mapUtil {
  mapInstance;
  // 矿边界图层
  mineBoundaryLayer;
  // 物联网设备
  iotDeviceLayer;
  // 卫星图层
  satelliteLayer;
  // 三维模型图层
  uav3Dlayer;
  // 绘制图层
  drawLayer;
  // 预警范围图层
  alarmRangeLayer;
  constructor (map) {
    if (map) this.mapInstance = map;
    else throw new Error("constructor参数不能为空！");

    // 单个煤矿的图册组
    this.mineGroupLayer = new mars3d.layer.GroupLayer({
      show: true,
    });
    this.mapInstance.addLayer(this.mineGroupLayer);

    // 创建边坡图层
    this.mineBoundaryLayer = new mars3d.layer.GraphicLayer({id: 'mineBoundaryLayerId'});
    this.mapInstance.addLayer(this.mineBoundaryLayer);

    // 创建物联网设备图层
    this.iotDeviceLayer = new mars3d.layer.GraphicLayer({id: 'iotDeviceLayerId'});
    this.mapInstance.addLayer(this.iotDeviceLayer);

    this.alarmRangeLayer = new mars3d.layer.GraphicLayer();
    this.mapInstance.addLayer(this.alarmRangeLayer);

  }
  /**
   * 添加物联网设备
   */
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
          visibleDepth: false,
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
        popupOptions: {
          clampToGround: true,
        },
      })
      graphic.on(mars3d.EventType.click, (e) => {
        callback(e,true);
      });
      this.iotDeviceLayer.addGraphic(graphic)
    }
    // graphicPoint.on(mars3d.EventType.popup, function (e) {
    //   callback(e);
    // });
  }
  /**
   * 显示/隐藏物联网设备
   */
  showOrHideDevices(status) {
    this.iotDeviceLayer.show = status;
  }

  /**
   * 加载卫星图层
   */
  addWms(layers, url) {
    if (this.mapInstance.getLayerById('wmsLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('wmsLayer'));
    }
    this.satelliteLayer = new mars3d.layer.WmsLayer({
      id: "wmsLayer",
      layers: layers,
      url: url,
      parameters: {
        transparent: true,
        format: "image/png",
        styles:"432",
      },
      flyTo: true,
    });
    this.mapInstance.addLayer(this.satelliteLayer);
  }

  clearWms() {
    if (this.mapInstance?.getLayerById('wmsLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('wmsLayer'));
    }
  }

  add3Dtiles(url) {
    if (this.mapInstance.getLayerById('mineTilesetLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('mineTilesetLayer'));
    }
    // 三维模型
    const option = {
      id: "mineTilesetLayer",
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

  clear3Dtiles() {
    if (this.mapInstance.getLayerById('mineTilesetLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('mineTilesetLayer'));
    }
  }
  /**
     * 显示/隐藏物联网设备
     */
  showOrHideWms(status) {
    this.satelliteLayer.show = status;
  }

   /**
   * 清除绘制
   */
  clearDrawLayer() {
    // if (this.drawLayer) {
    //   this.drawLayer.clear();
    // }
    if (this.mineBoundaryLayer) {
      this.mineBoundaryLayer.clear();
    }
  }
  /**
   * 边界加载
   */
  addMineBoundary (positions) {
    const graphic = new mars3d.graphic.PolygonEntity({
      id: 'mine1',
      positions: positions,
      style: {
        fill: false,
        outline: true,
        clampToGround: true,
        outlineStyle: {
          color: "#1fc6ff",
          width: 4,
          opacity: 1,
        },
      },
    });
    this.mineBoundaryLayer.addGraphic(graphic);
    // this.mineBoundaryLayer.flyTo({ scale: 1, pitch: -45 });
  }

  // 添加预警范围
  addAlarmRange(data) {
    if (this.alarmRangeLayer) {
      this.alarmRangeLayer.clear()
    }
    let graphic
    if (data.status == 0) {
      graphic = new mars3d.graphic.PolygonPrimitive({
        positions: data.position,
        style: {
          fill: true,
          color: data.level==1?'#f56c6c':data.level==2?'orange':data.level==3?'yellow':"#409eff",
          opacity: 0.3,
          outline: true,
          outlineColor: data.level==1?'#f56c6c':data.level==2?'orange':data.level==3?'yellow':"#409eff",
          outlineWidth: 4,
          outlineOpacity: 1,
          clampToGround: true,
          label: {
            text: data.riskType+'\n'+'(未处置)',
            font_family: "PangMen",
            color: "#ffff00",
            font_size: 18,
            setHeight: 400
          }
        }
      })
    } else {
      graphic = new mars3d.graphic.PolygonPrimitive({
        positions: data.position,
        style: {
          fill: true,
          color: "#67c23a",
          opacity: 0.3,
          outline: true,
          outlineColor: "#67c23a",
          outlineWidth: 4,
          outlineOpacity: 1,
          clampToGround: true,
          label: {
            text: data.riskType+'\n'+'(已处置)',
            font_family: "PangMen",
            color: "#ffff00",
            font_size: 18,
            setHeight: 400
          }
        }
      })
    }
    this.alarmRangeLayer.addGraphic(graphic)
    this.alarmRangeLayer.flyTo()
  }

  clearAlarmRange() {
    if (this.alarmRangeLayer) {
      this.alarmRangeLayer?.clear()
    }
  }

  // 加载生态参量
  addEcologicalData(data) {
    this.clearEcological()
    const { imagedata, xmin, xmax, ymin, ymax } = data;
    const imgUrl = base64ToImageUrl(`data:image/png;base64,${imagedata}`);
    const imglayer = new mars3d.layer.ImageLayer({
      id: "ecologicalImgLayer",
      rectangle: {
        xmin,
        ymin,
        xmax,
        ymax,
      },
      url: imgUrl,
      pickEnabled: true
      // invertColor: true,//反色
    });
    this.mapInstance.addLayer(imglayer);
    this.mapInstance.flyToExtent({ xmin, ymin, xmax, ymax });
    imglayer.on(mars3d.EventType.click, function(event) {
      console.log("单击了矢量数据==", event)
    })
  }

  clearEcological() {
    if (this.mapInstance.getLayerById('ecologicalImgLayer')) {
      this.mapInstance.removeLayer(this.mapInstance.getLayerById('ecologicalImgLayer'));
    }
  }

}

export default mapUtil;
