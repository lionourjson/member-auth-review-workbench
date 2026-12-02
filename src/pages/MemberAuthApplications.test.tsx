import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Applications from './MemberAuthApplications';

const drawerButton = (label: string) => {
  const button = [...document.querySelectorAll('button')].find(item => item.textContent?.trim() === label);
  if (!button) throw new Error(`Missing ${label}; buttons: ${[...document.querySelectorAll('button')].map(item => item.textContent?.trim()).join(' | ')}`);
  return button;
};

describe('认证审核工作台', () => {
 it('少于 5 字不能驳回，5 与 200 字可提交，201 字显示校验错误', async () => {
  render(<Applications/>); fireEvent.click(screen.getAllByRole('button',{name:/审核/})[0]);
  const input=screen.getByPlaceholderText('驳回时请填写原因（5–200 字）');
  fireEvent.change(input,{target:{value:'原因四字'}}); expect(drawerButton('驳回申请')).toBeDisabled();
  fireEvent.change(input,{target:{value:'原因刚好五字'}}); expect(drawerButton('驳回申请')).toBeEnabled();
  fireEvent.change(input,{target:{value:'原'.repeat(200)}}); expect(drawerButton('驳回申请')).toBeEnabled();
  fireEvent.change(input,{target:{value:'原'.repeat(201)}}); expect(drawerButton('驳回申请')).toBeDisabled(); expect(screen.getByText('201/200')).toBeInTheDocument();
 });
 it('审核抽屉和放大预览都使用申请材料图片，旋转按钮更新图片角度',()=>{
  render(<Applications/>); fireEvent.click(screen.getAllByRole('button',{name:/审核/})[0]);
  const thumbnail=screen.getByRole('img',{name:'企业营业执照.png'});
  expect(thumbnail).toHaveAttribute('src','/mock/license.svg');
  fireEvent.click(thumbnail.closest('button')!);
  const preview=screen.getAllByRole('img',{name:'企业营业执照.png'})[1];
  expect(preview).toHaveAttribute('src','/mock/license.svg');
  fireEvent.click(screen.getByRole('button',{name:/旋转图片/}));
  expect(preview).toHaveStyle({transform:'rotate(90deg)'});
 });
 it('存在多份证明材料时点击不同材料预览对应图片并重置旋转角度',()=>{
  render(<Applications initialApplications={[{
   id:'app-multi',name:'陈知夏',company:'星河智能科技有限公司',title:'运营总监',submitted:'2025-05-18',status:'pending',
   materials:[
    {name:'企业营业执照.png',url:'/mock/license.svg'},
    {name:'在职证明.png',url:'/mock/employment.svg'}
   ]
  }]}/>);
  fireEvent.click(screen.getAllByRole('button',{name:/审核/})[0]);
  const firstThumb=screen.getByRole('img',{name:'企业营业执照.png'});
  fireEvent.click(firstThumb.closest('button')!);
  fireEvent.click(screen.getByRole('button',{name:/旋转图片/}));
  expect(document.querySelector('.preview-image')).toHaveAttribute('src','/mock/license.svg');
  expect(document.querySelector('.preview-image')).toHaveStyle({transform:'rotate(90deg)'});
  const secondThumb=screen.getByRole('img',{name:'在职证明.png'});
  fireEvent.click(secondThumb.closest('button')!);
  expect(document.querySelector('.preview-image')).toHaveAttribute('src','/mock/employment.svg');
  expect(document.querySelector('.preview-image')).toHaveAttribute('alt','在职证明.png');
  expect(document.querySelector('.preview-image')).toHaveStyle({transform:'rotate(0deg)'});
 });
 it('无 member_auth.review 权限时不渲染操作列，但仍显示申请',()=>{
  render(<Applications canReview={false}/>); expect(screen.queryByRole('columnheader',{name:'操作'})).not.toBeInTheDocument(); expect(screen.queryByRole('button',{name:/审核/})).not.toBeInTheDocument(); expect(screen.getByText('星河智能科技有限公司')).toBeInTheDocument();
 });
 it('审核成功后待审核数量从 5 减为 4', async()=>{
  vi.spyOn(window,'confirm').mockReturnValue(true);
  render(<Applications/>); expect(document.querySelector('.count')?.textContent).toBe('5');
  fireEvent.click(screen.getAllByRole('button',{name:/审核/})[0]); fireEvent.click(drawerButton('确认通过'));
  await waitFor(()=>expect(document.querySelector('.count')?.textContent).toBe('4'));
  vi.restoreAllMocks();
 });
 it('审核接口失败时保留待审核数量并显示后端错误', async()=>{
  const reviewApplication = vi.fn().mockRejectedValue(new Error('审核服务维护中'));
  vi.spyOn(window,'confirm').mockReturnValue(true);
  render(<Applications reviewApplication={reviewApplication}/>);
  fireEvent.click(screen.getAllByRole('button',{name:/审核/})[0]);
  fireEvent.click(drawerButton('确认通过'));
  await waitFor(()=>expect(document.querySelector('[role="alert"]')?.textContent).toContain('审核服务维护中'));
  expect(document.querySelector('.count')?.textContent).toBe('5');
  vi.restoreAllMocks();
 });
});
