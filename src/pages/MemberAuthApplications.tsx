import { useMemo, useState } from 'react';
import { Button, Checkbox, Dialog, Drawer, Input, MessagePlugin, Radio, Select, Tabs, Tag, Textarea } from 'tdesign-react';
import { mockReviewApplication, seedApplications, type Application, type Status } from '../mocks/applications';

const statusName: Record<Status, string> = { pending: '待审核', approved: '已通过', rejected: '已驳回', withdrawn: '已撤回' };
const companies = ['星河智能科技有限公司', '青禾创新服务有限公司', '远山数字产业有限公司'];
type ApplicationsProps = {
  canReview?: boolean;
  initialApplications?: Application[];
  reviewApplication?: (id: string, action: 'approved' | 'rejected', reason: string) => Promise<void>;
};

export default function Applications({ canReview = true, initialApplications = seedApplications, reviewApplication = mockReviewApplication }: ApplicationsProps) {
  const [rows, setRows] = useState(initialApplications);
  const [tab, setTab] = useState<Status>('pending');
  const [selected, setSelected] = useState<Application | null>(null);
  const [reason, setReason] = useState('');
  const [company, setCompany] = useState(companies[0]);
  const [addContact, setAddContact] = useState(false);
  const [role, setRole] = useState('企业管理员');
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [previewMaterial, setPreviewMaterial] = useState<Application['materials'][number] | null>(null);
  const [rotation, setRotation] = useState(0);
  const [error, setError] = useState('');
  const counts = useMemo(() => Object.fromEntries((Object.keys(statusName) as Status[]).map(s => [s, rows.filter(r => r.status === s).length])) as Record<Status, number>, [rows]);
  const visible = rows.filter(r => r.status === tab && r.company.includes(query) && (!from || r.submitted >= from) && (!to || r.submitted <= to));
  const close = () => { setSelected(null); setPreviewMaterial(null); setRotation(0); setReason(''); setError(''); };
  const review = async (action: 'approved' | 'rejected') => {
    if (action === 'rejected' && (reason.trim().length < 5 || reason.trim().length > 200)) return;
    if (action === 'approved' && !window.confirm('确认通过此认证申请？')) return;
    try {
      if (!selected) return;
      await reviewApplication(selected.id, action, reason.trim());
      setRows(current => current.map(r => r.id === selected.id ? { ...r, status: action } : r));
      close();
      void MessagePlugin.success(action === 'approved' ? '已通过认证申请' : '已驳回认证申请');
    } catch (e) { setError(e instanceof Error ? e.message : '审核失败'); }
  };
  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark">M</span><b>会员空间</b><span className="crumb">工作台　/　认证审核</span></div><div className="user"><span className="pulse"/>审核工作台 <span className="avatar">林</span></div></header>
    <div className="layout"><aside className="sidebar"><div className="side-label">工作空间</div><div className="side-item">▦　工作台概览</div><div className="side-item">▤　会员管理</div><div className="side-item active">◷　认证审核</div><div className="side-item">◇　资源对接</div><div className="side-item">⚙　系统设置</div><div className="side-bottom">平台运营中心<br/><small>统一服务与会员运营</small></div></aside>
    <section className="content"><div className="heading"><div><div className="eyebrow">MEMBER SERVICES　/　REVIEW</div><h1>认证审核</h1><p>查看并处理会员企业认证申请</p></div><Button theme="primary" variant="outline">导出列表　⇩</Button></div>
      <div className="stats"><div className="stat-card"><span>全部申请</span><b>{rows.length}</b><small>累计收到的认证申请</small></div><div className="stat-card attention"><span>待审核</span><b>{counts.pending}</b><small><i/>需要及时处理</small></div><div className="stat-card"><span>已通过</span><b>{counts.approved}</b><small>审核通过的企业</small></div><div className="stat-card"><span>平均处理时长</span><b>2.4 <em>小时</em></b><small>近 30 天</small></div></div>
      <div className="panel"><div className="panel-title"><div><h2>申请列表</h2><span>共 {visible.length} 条记录</span></div><Button variant="text" onClick={() => { setQuery(''); setFrom(''); setTo(''); }}>↻　重置筛选</Button></div>
        <div className="filters"><Input value={query} onChange={v => setQuery(String(v))} placeholder="搜索企业名称" clearable/><label>提交时间</label><input aria-label="开始日期" type="date" value={from} onChange={e => setFrom(e.target.value)}/><span className="date-sep">至</span><input aria-label="结束日期" type="date" value={to} onChange={e => setTo(e.target.value)}/><Button theme="primary" onClick={() => undefined}>查询</Button></div>
        <Tabs value={tab} onChange={v => setTab(v as Status)}><Tabs.TabPanel value="pending" label={<span>待审核 {counts.pending > 0 && <i className="count">{counts.pending}</i>}</span>}/><Tabs.TabPanel value="approved" label="已通过"/><Tabs.TabPanel value="rejected" label="已驳回"/><Tabs.TabPanel value="withdrawn" label="已撤回"/></Tabs>
        <table><thead><tr><th>申请人姓名</th><th>企业名称</th><th>职务</th><th>提交时间</th><th>状态</th>{canReview && <th>操作</th>}</tr></thead><tbody>{visible.map(row => <tr key={row.id}><td><div className="person"><span className="person-avatar">{row.name[0]}</span><b>{row.name}</b></div></td><td>{row.company}</td><td>{row.title}</td><td>{row.submitted}</td><td><Tag theme={row.status === 'pending' ? 'warning' : row.status === 'approved' ? 'success' : 'default'} variant="light">{statusName[row.status]}</Tag></td>{canReview && <td><Button variant="text" theme="primary" onClick={() => { setSelected(row); setCompany(row.company); }}>审核　›</Button></td>}</tr>)}{visible.length === 0 && <tr><td colSpan={canReview ? 6 : 5} className="empty">暂无符合条件的申请</td></tr>}</tbody></table>
        <div className="pagination">共 {visible.length} 条 <span>‹　<span className="page">1</span>　›　每页 10 条</span></div>
      </div><footer>© 2025 会员空间平台 <span>隐私政策　 ·　帮助中心</span></footer></section></div>
    <Drawer visible={!!selected} onClose={close} header="审核认证申请" size="600px" footer={null} placement="right"><div className="drawer-body">{selected && <><div className="drawer-intro"><div className="person-avatar large">{selected.name[0]}</div><div><h2>{selected.company}</h2><p>申请人：{selected.name}　·　{selected.title}</p></div><Tag theme="warning" variant="light">待审核</Tag></div><h3>申请信息</h3><div className="detail-grid"><span>申请人姓名</span><b>{selected.name}</b><span>企业名称</span><b>{selected.company}</b><span>企业职务</span><b>{selected.title}</b><span>提交时间</span><b>{selected.submitted}</b></div><h3>企业证明材料</h3>{selected.materials.map(material => <button className="document" key={material.url} onClick={() => { setRotation(0); setPreviewMaterial(material); }}><img className="document-thumb" src={material.url} alt={material.name}/><strong>{material.name}</strong><small>点击查看大图　↗</small></button>)}<h3>匹配会员企业</h3><Radio.Group value={company} onChange={v => setCompany(String(v))}>{companies.map(c => <Radio key={c} value={c}>{c}</Radio>)}</Radio.Group><div className="contact"><Checkbox checked={addContact} onChange={v => setAddContact(Boolean(v))}>同时在名册中新增联系人</Checkbox>{addContact && <Select value={role} onChange={v => setRole(String(v))} options={['企业管理员','企业联系人','财务联系人'].map(v => ({ label: v, value: v }))}/>}</div><h3>审核意见</h3><Textarea value={reason} onChange={v => setReason(String(v))} placeholder="驳回时请填写原因（5–200 字）" autosize={{ minRows: 3, maxRows: 5 }}/><div className="reason-meta"><span className={reason.trim().length > 0 && reason.trim().length < 5 ? 'invalid' : ''}>{reason.trim().length > 0 && reason.trim().length < 5 ? '驳回原因至少需要 5 个字' : '驳回原因需为 5–200 字'}</span><span>{reason.length}/200</span></div>{error && <div role="alert" className="error">{error}</div>}<div className="drawer-actions"><button type="button" className="t-button t-button--variant-base" onClick={() => void review('rejected')} disabled={reason.trim().length < 5 || reason.trim().length > 200}>驳回申请</button><button type="button" className="t-button t-button--theme-primary t-button--variant-base" onClick={() => void review('approved')}>确认通过</button></div></>}</div></Drawer>
    <Dialog visible={!!previewMaterial} header={previewMaterial ? `企业证明材料 - ${previewMaterial.name}` : '企业证明材料'} onClose={() => setPreviewMaterial(null)} footer={<Button onClick={() => setRotation(r => r + 90)}>旋转图片　⟳</Button>}>{previewMaterial && <div className="preview-image-frame"><img className="preview-image" src={previewMaterial.url} alt={previewMaterial.name} style={{ transform: `rotate(${rotation}deg)` }}/></div>}</Dialog>
  </main>;
}
