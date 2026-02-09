export const planList = [
  {
    id: 1,
    level: "重度退化",
    location: "01",
    landUseType: "01",
    problem: "GeologicalLevel",
    problemType: "03",
    isPlan: 1,
    area: 2369,
    cost: 56.23,
    hazardChecked: [1], // 地质灾害
    soilErosionChecked: [1], // 水土流失
    damageChecked: [1], // 土壤损伤
    degenerationChecked: [], // 植被损伤
    grasslandData: [
      { id: 1, vegetationType: "1", proportion: 60 },
      { id: 2, vegetationType: "2", proportion: 40 },
    ],
    position: [
      [111.280014, 39.757341, 1187.4],
      [111.291859, 39.7558, 1127.5],
      [111.296314, 39.75322, 1181.6],
      [111.293168, 39.751629, 1163.3],
      [111.277702, 39.754654, 1168.3],
      [111.280014, 39.757341, 1187.4],
    ],
  },
  {
    id: 2,
    level: "中度退化",
    location: "01",
    landUseType: "02",
    problem: "GeologicalLevel",
    problemType: "02",
    isPlan: 1,
    area: 5489,
    cost: 32.7,
    hazardChecked: [1], // 地质灾害
    soilErosionChecked: [1, 2], // 水土流失
    damageChecked: [2], // 土壤损伤
    degenerationChecked: [], // 植被损伤
    woodlandData: [
      { id: 1, vegetationType: "1", proportion: 60 },
      { id: 2, vegetationType: "2", proportion: 40 },
    ],
    position: [
      [111.286674, 39.750817, 1204.1],
      [111.282746, 39.746153, 1166.5],
      [111.274411, 39.741035, 1117.3],
      [111.281629, 39.737617, 1140.6],
      [111.289273, 39.741599, 1146.6],
      [111.292709, 39.749584, 1177.3],
      [111.286674, 39.750817, 1204.1],
    ],
  },
  {
    id: 3,
    level: "轻度退化",
    location: "02",
    landUseType: "01",
    problem: "GeologicalLevel",
    problemType: "01",
    isPlan: 1,
    area: 3389,
    cost: 27.5,
    hazardChecked: [1], // 地质灾害
    soilErosionChecked: [1, 3], // 水土流失
    damageChecked: [3], // 土壤损伤
    degenerationChecked: [], // 植被损伤
    grasslandData: [
      { id: 1, vegetationType: "1", proportion: 60 },
      { id: 2, vegetationType: "2", proportion: 40 },
    ],
    position: [
      [111.294633, 39.744275, 1182.6],
      [111.309207, 39.739227, 1191.7],
      [111.309315, 39.731549, 1153.7],
      [111.298677, 39.73017, 1042.5],
      [111.284609, 39.735661, 1091.6],
      [111.291965, 39.73856, 1138.7],
      [111.294633, 39.744275, 1182.6],
    ],
  },
  {
    id: 4,
    level: "轻度退化",
    location: "02",
    landUseType: "02",
    problem: "GeologicalLevel",
    problemType: "01",
    isPlan: 0,
    area: 62348,
    cost: 28.8,
    hazardChecked: [1], // 地质灾害
    soilErosionChecked: [1, 5], // 水土流失
    damageChecked: [4], // 土壤损伤
    degenerationChecked: [], // 植被损伤
    woodlandData: [
      { id: 1, vegetationType: "1", proportion: 60 },
      { id: 2, vegetationType: "2", proportion: 40 },
    ],
    position: [
      [111.214143, 39.754343, 1100.6],
      [111.204387, 39.751694, 1156.9],
      [111.203157, 39.742879, 1125.5],
      [111.210321, 39.734869, 1124.4],
      [111.209603, 39.73349, 1132.9],
      [111.214835, 39.728846, 1095.3],
      [111.224276, 39.731442, 1123.2],
      [111.230158, 39.742883, 1097.2],
      [111.222737, 39.746932, 1106.6],
      [111.22346, 39.748249, 1092.9],
      [111.221017, 39.749369, 1107.2],
      [111.22032, 39.748462, 1111.1],
      [111.218923, 39.749247, 1107.3],
      [111.219332, 39.751048, 1096.4],
      [111.216785, 39.751343, 1096.5],
      [111.218102, 39.752811, 1118.8],
      [111.214143, 39.754343, 1100.6],
    ],
  },
];
