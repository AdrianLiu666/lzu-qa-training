"""Build the editable SVG diagrams used by the offline teaching material."""
from pathlib import Path
from html import escape
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'05-离线网页/assets/diagrams'
OUT.mkdir(exist_ok=True)
class Diagram:
 def __init__(self,title,h=500,width=1200):
  self.width=width;self.h=h;self.items=[f'<title>{escape(title)}</title>', '<defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" fill="#46685b"/></marker></defs>',f'<rect width="{width}" height="{h}" rx="16" fill="#ffffff"/>'];self.nodes={}
 def text(self,x,y,lines,size=24,color='#193038',weight=500):
  if isinstance(lines,str):lines=lines.split('\n')
  for i,line in enumerate(lines):self.items.append(f'<text x="{x}" y="{y+i*(size+9)}" text-anchor="middle" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(line)}</text>')
 def box(self,k,x,y,w,h,label,kind='normal',font=22):
  self.nodes[k]=(x,y,w,h)
  fill={'normal':'#edf3e7','risk':'#fff2dd','good':'#e6f3ee','muted':'#f1f4f5'}.get(kind,'#edf3e7')
  self.items.append(f'<g data-node="{k}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="#769180" stroke-width="2"/>')
  lines=[]
  for original in label.split('\n'):
   line='';size=0
   for ch in original:
    unit=font if ord(ch)>127 else font*0.55
    if size+unit>w-20 and line:lines.append(line);line='';size=0
    line+=ch;size+=unit
   if line:lines.append(line)
  self.text(x+w/2,y+h/2-(len(lines)-1)*(font+9)/2+font/3,lines,font)
  self.items.append('</g>')
 def edge(self,a,b,label='',via=None):
  x,y,w,h=self.nodes[a];X,Y,W,H=self.nodes[b]
  def boundary(rect,target):
   rx,ry,rw,rh=rect;cx,cy=rx+rw/2,ry+rh/2;dx,dy=target[0]-cx,target[1]-cy
   scale=1/max(abs(dx)/(rw/2),abs(dy)/(rh/2),0.001)
   return (cx+dx*scale,cy+dy*scale)
  p=boundary((x,y,w,h),via[0] if via else (X+W/2,Y+H/2))
  q=boundary((X,Y,W,H),via[-1] if via else (x+w/2,y+h/2))
  pts=[p]+(via or [])+[q]
  self.items.append(f'<polyline data-from="{a}" data-to="{b}" points="'+' '.join(f'{u},{v}' for u,v in pts)+'" fill="none" stroke="#46685b" stroke-width="2.5" marker-end="url(#arrow)"/>')
  if label:
   u,v=pts[len(pts)//2];self.text(u+4,v-12,label,20,'#46685b')
 def save(self,name):
  (OUT/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.width} {self.h}" role="img" font-family="PingFang SC,Microsoft YaHei,Noto Sans CJK SC,sans-serif">'+''.join(self.items)+'</svg>')
def row(d,labels,y=80,prefix='n',width=230):
 width=min(width,(1120-65*(len(labels)-1))/len(labels))
 gap=(1120-width*len(labels))/(len(labels)-1) if len(labels)>1 else 0
 for i,label in enumerate(labels):d.box(prefix+str(i),40+i*(width+gap),y,width,110,label)
 for i in range(len(labels)-1):d.edge(prefix+str(i),prefix+str(i+1))
# 1: cross-functional swimlanes
D=Diagram('产研测协作流程与测试介入点',570,width=1680)
cols=['需求梳理','评审与设计','开发与准备','提测与测试','修复与回归','验收与发布']
for i,t in enumerate(cols):D.text(220+i*250,36,t,22)
rows=[('产品',['明确目标\n业务范围','确认业务\n验收规则','解答需求\n变更疑问','确认业务\n结果差异','评估剩余\n业务风险','确认验收\n交付范围']),('研发',['评估技术\n可行性','方案设计\n排期确认','编码实现\n开发自测','版本交付\n缺陷修复','部署修复\n提供说明','发布上线\n监控运行']),('测试',['识别风险\n记录疑问','补充异常\n边界规则','用例与\n数据准备','执行取证\n提交缺陷','复测及\n相关回归','报告与\n发布验证'])]
for r,(name,labels) in enumerate(rows):
 y=65+r*145;D.items.append(f'<rect x="20" y="{y}" width="1640" height="128" rx="10" fill="'+('#f4f7f1' if r%2==0 else '#f1f5f7')+'"/>');D.text(65,y+70,name,26)
 for i,label in enumerate(labels):D.box(f'{r}-{i}',125+i*250,y+25,190,80,label,font=26)
 for i in range(5):D.edge(f'{r}-{i}',f'{r}-{i+1}')
D.text(840,545,'测试从需求阶段介入；各阶段可交叉、分批进行。',23);D.save('collaboration')
# 2: development paths
D=Diagram('测试学习与AI职业发展路线',570)
D.box('base',40,200,245,140,'测试基础\n业务、需求与用例\n执行、缺陷与回归')
D.box('tools',350,180,260,180,'技术基础与AI协作\n接口、SQL、编程\n提示表达、结果核验\n数据与权限保护')
D.edge('base','tools')
for i,t in enumerate(['业务质量与AI辅助测试\n需求分析、风险判断、人工核验','测试开发与智能化平台\n自动化、工具集成、测试Agent','AI应用与模型评测\n回答质量、幻觉、安全、稳定性','性能与安全等专项\n性能分析、隐私与权限验证','测试与质量管理\n风险、协作、AI使用规范']):
 D.box(str(i),760,15+i*100,395,82,t);D.edge('tools',str(i),via=[(685,270),(685,56+i*100)])
D.text(600,550,'AI辅助测试与测试AI产品是两类能力；判断依据与结果核验始终必要。',23);D.save('career')
# 3: bug judgement
D=Diagram('Bug判断流程')
row(D,['发现异常','核对版本、数据\n及操作条件','核对需求与约定','比较预期与实际'],60,width=245)
D.box('unclear',650,240,250,100,'规则不明确\n记录疑问并确认','risk');D.box('bug',930,240,230,100,'结果不符\n记录问题与影响');D.box('wrong',65,240,300,100,'条件错误\n修正后重新验证','muted')
D.edge('n1','wrong');D.edge('n2','unclear');D.edge('n3','bug');D.box('normal',390,240,230,100,'结果符合约定\n本项未发现缺陷','good');D.edge('n3','normal',via=[(1180,115),(1180,390),(505,390)]);D.text(600,425,'明显的越权或数据损坏风险应及时反馈；不必先定位代码根因。',23);D.save('bug-decision')
# 4: equivalence
D=Diagram('按账号各项规则划分等价类及选择代表',540,width=1400)
D.text(700,32,'账号去除首尾空格后，检查必填、6—20位、字母开头及仅含字母数字。',22)
D.box('input',25,220,180,90,'账号输入')
D.box('valid',290,75,280,100,'有效等价类（账号格式）\ntestuser01','good')
D.box('invalid',290,285,280,90,'无效等价类（账号格式）')
D.edge('input','valid');D.edge('input','invalid')
labels=['为空：不输入','不足6位：test1','超过20位：a12345678901234567890','首位数字：1testuser','其他非法字符（不含空格）：test@01','中间空格：test user01']
for i,t in enumerate(labels):
 y=55+i*66
 D.box(str(i),730,y,640,52,t,font=22)
 D.edge('invalid',str(i),via=[(650,330),(650,y+26)])
D.text(700,475,'按各项规则选代表，右侧每例仅违反一项。多项违规条件可能重叠，另行组合检查。',22)
D.text(700,513,'格式合法不代表登录成功，还需核对账号状态、账号是否存在及密码是否正确。',22)
D.save('equivalence')
# 5: boundary line
D=Diagram('账号长度边界值',430)
D.items.append('<rect x="270" y="95" width="650" height="180" rx="12" fill="#edf3e7"/><line x1="80" y1="210" x2="1130" y2="210" stroke="#46685b" stroke-width="4" marker-end="url(#arrow)"/>')
for x,n,t in [(130,5,'不通过'),(330,6,'下限'),(485,7,'通过'),(700,19,'通过'),(860,20,'上限'),(1050,21,'不通过')]:
 D.items.append(f'<line x1="{x}" y1="195" x2="{x}" y2="225" stroke="#46685b" stroke-width="3"/>');D.text(x,170,str(n)+'位',28);D.text(x,260,t,23)
D.text(600,65,'允许范围：6—20位，包含6和20',27);D.text(600,335,'两端取边界及相邻值：5、6、7、19、20、21',24);D.text(600,385,'长度合法只代表格式通过，不代表账号已注册或登录成功。',22);D.save('boundary')
# 6 remember scenario
D=Diagram('记住密码业务场景',570)
row(D,['未登录，无保存凭据','输入凭据\n勾选并提交','登录成功后退出','有效期内重新打开\n填充但不自动登录'],40,width=245)
D.box('fail',60,270,300,110,'登录失败\n不保存本次输入','risk');D.box('cancel',440,270,310,110,'取消勾选\n清保存内容，保留当前输入');D.box('expire',830,270,310,110,'超过7天或清站点数据\n恢复首次打开状态')
D.edge('n1','fail',label='验证失败');D.edge('n3','cancel');D.text(600,425,'超期分支单独准备已保存且已过期的状态，再重新打开登录页。',21);D.text(600,475,'主流程最后主动点击登录或按Enter，再次核对同一会员登录成功。',23);D.text(600,525,'同一设备和浏览器；计时起点与恰好满7天的规则待确认。',23);D.save('remember')
# 7 login process
D=Diagram('商城登录处理流程',540)
row(D,['输入账号与密码','点击登录／按Enter','输入格式校验','账号与密码验证'],35,width=245)
D.box('format',580,245,260,100,'格式错误\n字段下分别提示','risk');D.box('good',900,245,260,100,'验证成功\n首页显示会员昵称','good');D.box('bad',160,245,340,100,'凭据错误\n保留账号、清空密码','risk')
D.edge('n2','format');D.edge('n3','good');D.edge('n3','bad',via=[(1180,90),(1180,390),(330,390)])
D.text(600,420,'格式失败不验证账号；处理中禁止重复点击。',24);D.text(600,470,'网络异常：提示重试并保留输入，不等同于密码错误。',23);D.save('login-flow')
# 8 retest regression
D=Diagram('复测与回归的区别',480)
D.box('fix',40,170,270,110,'修改账号长度校验\n修复合法6位被拒绝');D.box('retest',470,50,650,130,'复测原Bug\n已注册6位账号＋正确密码可登录','good');D.box('regress',470,260,650,150,'回归影响范围\n5／20／21位、字符规则\n正常登录、密码错误处理');D.edge('fix','retest');D.edge('fix','regress');D.text(600,460,'先确认版本与数据，分别记录结果；回归范围依据改动影响选择。',21);D.save('regression')
# 9 bug lifecycle
D=Diagram('云效Bug处理流程',480)
row(D,['提交并附证据','确认问题与责任人','开发修复并交付','测试复测及回归'],45,width=245)
D.box('pass',900,270,260,90,'验证满足条件\n关闭Bug','good');D.box('fail',430,270,330,90,'复测或回归失败\n补充结果，继续处理','risk');D.edge('n3','pass');D.edge('n3','fail');D.edge('fail','n2',via=[(595,230),(715,230)])
D.text(600,435,'状态名称以团队云效配置为准；开发标记修复不等于测试已验证。',22);D.save('bug-lifecycle')
# 10 timeline
D=Diagram('商城分模块提测时间线',440)
row(D,['12月14日\n用户模块','12月21日\n商品模块','12月28日\n订单＋支付','12月29日\n修复＋配置'],50,width=245)
D.text(170,240,'第二周先写用例',23);D.text(465,240,'第三周开始执行',23);D.text(1030,240,'订单复测与回归',23)
D.box('final',385,300,430,95,'12月30日\n最终回归、报告与模拟验收');D.edge('n3','final',via=[(1030,275),(600,275)]);D.save('timeline')
# 11 evidence
D=Diagram('日志与业务结果证据关联',480)
row(D,['用户提交下单\n购买5件，初始库存5','请求编号\norder-001','对应订单模块日志\n拒绝，库存仍为5'],50,width=330)
D.box('order',280,270,300,100,'订单查询记录\n本次未生成订单');D.box('conclusion',700,270,430,100,'结合需求形成结论\n合法购买被错误拒绝','risk');D.edge('n1','order');D.edge('n2','conclusion');D.edge('order','conclusion');D.text(600,440,'日志支持对应请求的事实；不能仅凭库存日志判断订单是否生成。',22);D.save('evidence')
# 12 reports
D=Diagram('日报至最终报告的结果变化',490)
D.box('daily',40,70,300,215,'12月28日日报\n用户商品6通过\n订单3通过1失败\n支付2阻塞\n合计9通过1失败2阻塞','risk')
D.box('fix',440,105,310,155,'12月29日修复与恢复\n订单4条复测回归通过\n支付2条执行通过');D.edge('daily','fix')
D.box('final',850,70,310,215,'12月30日项目报告\n用户商品6条回归通过\n订单支付6条结果有效\n合计12条全部通过','good');D.edge('fix','final');D.text(600,380,'最终版本为12月29日修复版，之后代码和配置未变更。',23);D.text(600,430,'当日执行量与累计用例状态分别统计，不重复累计历史结果。',23);D.save('report-transition')
# 13 case structure
D=Diagram('从测试点到完整用例',430)
row(D,['需求规则\n账号6—20位','测试点\n5位账号被拒绝','完整用例\n条件、步骤、预期'],50,width=330)
D.box('details',125,260,950,100,'条件：未登录、可核对请求　步骤：输入test1和Test1234并提交\n预期：账号格式错误，停留登录页，不发起账号验证');D.edge('n2','details');D.save('case-structure')
#14 severity
D=Diagram('Bug严重等级：按业务影响判断',460)
for i,(head,desc) in enumerate([('P0 致命','核心流程不可用\n资金、权限\n数据高风险'),('P1 严重','核心功能失败\n或重要数据错误'),('P2 一般','非核心或边界问题\n有明确规避方式'),('P3 轻微','文案、样式问题\n不影响业务结果')]):
 D.box(str(i),40+i*290,100,250,210,head+'\n'+desc,'risk' if i<2 else 'normal')
D.text(600,55,'影响由重到轻 →',27);D.text(600,385,'严重等级与修复优先级分别判断，填写时明确字段含义。',24);D.save('severity')
# Weekly project practice and assessment diagrams.
D=Diagram('第二周任务与交付流程',400)
row(D,['周一答疑与分工','周二、三手工编写','周四12:00前交稿','周四16:30—18:30\n全员评审'],60,width=245)
D.text(600,280,'覆盖用户、商品、订单、支付及跨模块流程；未知规则列为问题。',24);D.text(600,340,'评审后本人修订，导师复核；不得使用AI生成、补写或改写用例。',23);D.save('week2-delivery')
D=Diagram('用例评审与修订流程',400)
row(D,['对照需求讲场景','核对条件步骤预期','记录问题及责任人','本人修订后复核'],60,width=245)
D.text(600,280,'问题示例：只写下单失败，没有检查订单是否生成及库存是否变化。',24);D.text(600,340,'评审稿、问题清单、修改结果对应保留；需求未确认不自行填结论。',23);D.save('week2-review')
D=Diagram('第三周测试执行与状态记录',430)
row(D,['确认项目与版本','核对账号及数据','按用例操作取证','对比预期与实际'],50,width=245)
D.box('result',90,270,1020,105,'符合预期：通过　结果不符：失败\n条件阻止验证：阻塞　尚未开展：未执行');D.edge('n3','result');D.save('week3-execution')
D=Diagram('缺陷来源及记录原则',430)
D.box('source',40,160,260,110,'发现或收到问题线索');D.box('verify',415,160,300,110,'在本人项目核对条件\n独立验证并留证');D.edge('source','verify');D.box('record',840,160,320,110,'查重后记录或补充\n注明发现与验证来源');D.edge('verify','record');D.text(600,365,'本人发现、参考他人后验证、修复回归如实区分；不以先提交独占评分。',22);D.save('week3-bug-source')
D=Diagram('第四周商城完整交易流程',450)
row(D,['用户登录','查看上架商品','提交订单\n核对金额与库存','模拟支付\n查询最终状态'],50,width=245)
D.box('checks',70,270,1060,110,'每一步核对同一账号、商品规格和订单\n库存不足不创建订单；支付成功状态正确；重复支付不重复处理');D.edge('n3','checks');D.save('week4-business')
D=Diagram('验收前质量结论流程',440)
row(D,['汇总当前版本记录','核对未关闭问题','说明未测与阻塞','给出建议与责任'],50,width=245)
D.text(600,275,'建议上线／条件完成并验证后建议上线／不建议上线',26);D.text(600,340,'结论只覆盖实测范围；严重风险未解决或核心流程未验证须明确反馈。',23);D.text(600,395,'测试提供证据与建议，最终交付决定由项目负责人确认。',22);D.save('week4-conclusion')
D=Diagram('第五周成果与个人证据核验',430)
row(D,['按项目整理材料','导师统一抽查','本人说明过程','记录事实与评分'],50,width=245)
D.box('materials',100,260,1000,110,'计划、用例、执行、云效Bug、日志、复测回归、报告\n材料应对应本人操作、项目与版本；缺少机会按标准安排统一补练');D.edge('n3','materials');D.save('week5-evidence')
D=Diagram('考核结果与复评流程',440)
row(D,['按五维标准取证','汇总得分与条件','形成初评记录','通过或专项补练'],50,width=245)
D.text(600,275,'通过条件：总分≥70、有本人真实执行记录、能解释核心产出。',25);D.text(600,340,'机会不足：先记待补充；未通过：补练后按相同标准复评一次。',23);D.text(600,395,'统一补练只评价个人能力，不替代原项目实测结论。',22);D.save('week5-result')

print(f'Generated {len(list(OUT.glob("*.svg")))} SVG diagrams')
