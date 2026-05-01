import type { Resident } from '@eldercare/shared';

/**
 * 24 位老人种子档案。每间卧室 3 人。
 * 行为档案分布：
 *   - 18 位 normal / active / sleepy
 *   - 1 位 night_walker（凌晨在走廊高频活动）
 *   - 2 位 bath_linger（卫生间停留偏长）
 *   - 2 位 lost（同一走廊段反复往返）
 *   - 1 位 active（公共区频繁活动）
 */
export const RESIDENTS: Resident[] = [
  // 301
  { id: 'p001', name: '王秀兰', gender: 'F', age: 82, room: 'r301', conditions: ['高血压'], emergencyContact: '王磊 138****2310', profile: 'sleepy' },
  { id: 'p002', name: '李建国', gender: 'M', age: 78, room: 'r301', conditions: ['冠心病', '糖尿病'], emergencyContact: '李娜 139****8821', profile: 'normal' },
  { id: 'p003', name: '陈桂芳', gender: 'F', age: 85, room: 'r301', conditions: ['关节炎'], emergencyContact: '陈强 137****1102', profile: 'active' },

  // 302
  { id: 'p004', name: '张志远', gender: 'M', age: 80, room: 'r302', conditions: ['脑梗后遗症'], emergencyContact: '张涛 138****5544', profile: 'lost' },
  { id: 'p005', name: '刘玉珍', gender: 'F', age: 79, room: 'r302', conditions: ['高血压'], emergencyContact: '刘洋 136****7710', profile: 'normal' },
  { id: 'p006', name: '赵守业', gender: 'M', age: 83, room: 'r302', conditions: ['前列腺增生'], emergencyContact: '赵敏 138****9081', profile: 'bath_linger' },

  // 303
  { id: 'p007', name: '孙德昌', gender: 'M', age: 84, room: 'r303', conditions: ['慢阻肺'], emergencyContact: '孙伟 139****6602', profile: 'sleepy' },
  { id: 'p008', name: '周丽华', gender: 'F', age: 76, room: 'r303', conditions: ['骨质疏松'], emergencyContact: '周敏 138****3340', profile: 'normal' },
  { id: 'p009', name: '吴爱民', gender: 'M', age: 81, room: 'r303', conditions: ['白内障'], emergencyContact: '吴丹 137****8810', profile: 'active' },

  // 304
  { id: 'p010', name: '钱秀英', gender: 'F', age: 87, room: 'r304', conditions: ['阿尔茨海默症初期'], emergencyContact: '钱军 138****1234', profile: 'night_walker' },
  { id: 'p011', name: '冯长青', gender: 'M', age: 79, room: 'r304', conditions: ['高血脂'], emergencyContact: '冯婷 139****5566', profile: 'normal' },
  { id: 'p012', name: '何凤英', gender: 'F', age: 82, room: 'r304', conditions: ['糖尿病'], emergencyContact: '何斌 136****0099', profile: 'sleepy' },

  // 305
  { id: 'p013', name: '黄志强', gender: 'M', age: 78, room: 'r305', conditions: ['冠心病'], emergencyContact: '黄莉 138****4480', profile: 'normal' },
  { id: 'p014', name: '徐月娥', gender: 'F', age: 85, room: 'r305', conditions: ['膝关节退行'], emergencyContact: '徐航 137****1199', profile: 'normal' },
  { id: 'p015', name: '高文清', gender: 'M', age: 80, room: 'r305', conditions: ['痛风'], emergencyContact: '高琳 139****0021', profile: 'active' },

  // 306
  { id: 'p016', name: '林秀珍', gender: 'F', age: 83, room: 'r306', conditions: ['白内障', '高血压'], emergencyContact: '林雯 138****6618', profile: 'sleepy' },
  { id: 'p017', name: '韩振国', gender: 'M', age: 86, room: 'r306', conditions: ['脑梗康复期'], emergencyContact: '韩磊 139****7720', profile: 'lost' },
  { id: 'p018', name: '于美玲', gender: 'F', age: 77, room: 'r306', conditions: ['骨质疏松'], emergencyContact: '于洁 137****5512', profile: 'normal' },

  // 307
  { id: 'p019', name: '宋立春', gender: 'M', age: 81, room: 'r307', conditions: ['高血压'], emergencyContact: '宋珂 138****8804', profile: 'normal' },
  { id: 'p020', name: '罗桂芬', gender: 'F', age: 80, room: 'r307', conditions: ['糖尿病'], emergencyContact: '罗梅 136****1133', profile: 'bath_linger' },
  { id: 'p021', name: '梁志远', gender: 'M', age: 84, room: 'r307', conditions: ['冠心病'], emergencyContact: '梁宇 139****2244', profile: 'active' },

  // 308
  { id: 'p022', name: '邓玉兰', gender: 'F', age: 88, room: 'r308', conditions: ['听力下降', '高血压'], emergencyContact: '邓昊 138****3300', profile: 'sleepy' },
  { id: 'p023', name: '苏健民', gender: 'M', age: 79, room: 'r308', conditions: ['高血脂', '糖尿病'], emergencyContact: '苏雯 137****4499', profile: 'normal' },
  { id: 'p024', name: '潘秀梅', gender: 'F', age: 81, room: 'r308', conditions: ['关节炎'], emergencyContact: '潘宁 139****6655', profile: 'normal' },
];
