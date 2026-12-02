export type Status = 'pending' | 'approved' | 'rejected' | 'withdrawn';
export type Application = { id: string; name: string; company: string; title: string; submitted: string; status: Status; materials: { name: string; url: string }[] };
export async function mockReviewApplication(id: string, action: 'approved' | 'rejected', reason: string): Promise<void> {
  // Local interface stub; replace this function with the employee authentication API client.
  if (!id || !action || (action === 'rejected' && (reason.length < 5 || reason.length > 200))) {
    throw new Error('审核请求参数无效');
  }
}

export const seedApplications: Application[] = [
 {id:'app-001',name:'陈知夏',company:'星河智能科技有限公司',title:'运营总监',submitted:'2025-05-18',status:'pending',materials:[{name:'企业营业执照.png',url:'/mock/license.svg'}]},
 {id:'app-002',name:'周予安',company:'青禾创新服务有限公司',title:'创始合伙人',submitted:'2025-05-17',status:'pending',materials:[{name:'企业营业执照.png',url:'/mock/license.svg'}]},
 {id:'app-003',name:'林书言',company:'远山数字产业有限公司',title:'商务负责人',submitted:'2025-05-16',status:'pending',materials:[{name:'企业营业执照.png',url:'/mock/license.svg'}]},
 {id:'app-004',name:'许星遥',company:'沐光企业服务有限公司',title:'行政经理',submitted:'2025-05-15',status:'pending',materials:[{name:'企业营业执照.png',url:'/mock/license.svg'}]},
 {id:'app-005',name:'沈嘉禾',company:'山海创意科技有限公司',title:'联合创始人',submitted:'2025-05-14',status:'pending',materials:[{name:'企业营业执照.png',url:'/mock/license.svg'}]},
 {id:'app-006',name:'顾云深',company:'青禾创新服务有限公司',title:'市场总监',submitted:'2025-05-13',status:'approved',materials:[]},
 {id:'app-007',name:'唐星澜',company:'远山数字产业有限公司',title:'项目经理',submitted:'2025-05-12',status:'rejected',materials:[]},
 {id:'app-008',name:'苏见微',company:'星河智能科技有限公司',title:'招商主管',submitted:'2025-05-11',status:'withdrawn',materials:[]}
];
