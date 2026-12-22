import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Presentation, PresentationFile } from '@oai/artifact-tool';

const SKILL_DIR = 'C:\\Users\\lenovo\\.codex\\plugins\\cache\\openai-primary-runtime\\presentations\\26.1009.11318\\skills\\presentations';
const workspaceDir = 'D:\\codex';
const buildDir = path.join(workspaceDir, '.presentation-build', 'v2');
const outputDir = path.join(workspaceDir, '开题汇报');
const finalPath = path.join(outputDir, '开题汇报_V2_行动叙事呈现_可编辑.pptx');
const RUNTIME_PYTHON = 'C:\\Users\\lenovo\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe';
process.env.RUNTIME_NODE_MODULES = 'C:\\Users\\lenovo\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\node\\node_modules';
const referencePath = path.join(outputDir, '开题汇报_8分钟_可编辑版.pptx');
const referenceSha256 = '4d1a21c60f059a374d649269610123c8172082fe41f6a626945c672aee1a64df';
const font = 'Noto Sans SC';
const C = { navy:'#193344', teal:'#197a7a', ink:'#263645', muted:'#5f707c', pale:'#f5f7f5', white:'#ffffff', light:'#cad7d5', amber:'#b7793b' };

await fs.mkdir(buildDir, {recursive:true});
await fs.mkdir(outputDir, {recursive:true});
const deck = Presentation.create({slideSize:{width:1280,height:720}});

function txt(slide, value, x, y, w, h, size=25, color=C.ink, bold=false) {
  const shape=slide.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{style:'solid',fill:'none',width:0}});
  shape.text=value;
  shape.text.insets=0;
  shape.text.style={typeface:font,fontSize:size,color,bold,verticalAlignment:'middle'};
  return shape;
}
function base(title, index, time) {
  const s=deck.slides.add(); s.background.fill=C.pale;
  txt(s,title,74,58,1120,60,39,C.navy,true);
  txt(s,`${String(index).padStart(2,'0')} / 11`,75,674,145,22,16,C.muted);
  txt(s,`建议 ${time}`,1040,674,165,22,16,C.muted);
  return s;
}
function label(s,value,x,y,w=500) {txt(s,value,x,y,w,32,20,C.teal,true);}
function note(s,value,y=609) {txt(s,value,75,y,1120,40,17,C.muted);}

// 1. Cover
{
 const s=deck.slides.add(); s.background.fill=C.navy;
 txt(s,'开题汇报',75,65,380,42,25,C.light,true);
 txt(s,'生成式互动叙事中\n参与者行动的叙事呈现',75,155,1120,183,50,C.white,true);
 txt(s,'即时回应与后续事件的设计探索',78,374,1080,54,27,C.light);
 txt(s,'暂定选题 · 以 What-if 为实践环境',78,558,880,43,22,C.white);
 txt(s,'8 分钟',1040,558,170,43,22,C.light,true);
 s.speakerNotes.text='讲述约25秒。题目仍为暂定版本。研究聚焦自由输入、多回合生成式互动叙事中，参与者行动的作用如何通过即时回应与后续事件获得表达。';
}

// 2. Scope
{
 const s=base('研究范围',2,'0:40');
 label(s,'研究对象',75,159);
 txt(s,'自由文本输入、连续多回合的生成式互动叙事',75,199,1120,54,30,C.ink);
 label(s,'分析单位',75,298);
 txt(s,'行动输入',75,352,310,52,29,C.navy,true);
 txt(s,'即时回应',473,352,310,52,29,C.navy,true);
 txt(s,'相关后续事件',870,352,335,52,29,C.navy,true);
 label(s,'需要分开的三个层面',75,464);
 txt(s,'文本是否回应、故事状态是否变化、参与者如何理解自己的作用',75,509,1120,78,25,C.ink);
 note(s,'现阶段研究前两层；参与者理解需要后续体验证据。');
 s.speakerNotes.text='讲述约40秒。行动包括角色行为、对话和决策；直接编辑故事结构属于另一类共同创作操作。分析单位是一项行动、紧随其后的系统回应及相关后续事件。后续事件发生在行动之后，不足以单独证明因果关系。当前暂无参与者理解的直接证据。';
}

// 3. Literature
{
 const s=base('文献对照：已有研究回答了什么',3,'0:55');
 label(s,'WhatELSE · 事件实现',75,159,510);
 txt(s,'同一高层事件可因玩家行动，\n以不同角色和过程完成。',75,202,535,89,23);
 label(s,'Dramamancer · 事件与回应',670,159,520);
 txt(s,'将事件条件判断与结果呈现分开；\n未触发事件时仍回应输入。',670,202,535,89,23);
 label(s,'Orchid-Creator · 创作与展览',75,347,560);
 txt(s,'通过变量和转场组织剧情；\n包含创作者研究与展览玩家反馈。',75,391,535,90,23);
 label(s,'Choice Poetics · 选择意义',670,347,520);
 txt(s,'分析玩家目标、预期与实际结果，\n以及结果信息的呈现或隐藏。',670,391,535,90,23);
 note(s,'文献已涉及行动响应与叙事控制；各研究的证据对象不同。',603);
 s.speakerNotes.text='讲述约55秒。文献工作版从原19篇中筛出13篇核心文献，沿引用新增2篇近邻，10篇核对正文或关键章节；不是系统综述。WhatELSE: https://arxiv.org/html/2502.18641v1 。Dramamancer: https://arxiv.org/html/2601.18785v1 。Orchid-Creator: https://dl.acm.org/doi/full/10.1145/3772318.3791426 。Choice Poetics by Example: https://www.mdpi.com/2076-0752/7/3/47 。WhatELSE证据涉及创作与游玩；Dramamancer是设计短文，未比较呈现策略的玩家效果；Orchid-Creator有玩家反馈，但未专门测量行动作用理解；Choice Poetics是理论案例分析。';
}

// 4. Cases
{
 const s=base('案例对照：行动作用如何呈现',4,'0:45');
 label(s,'角色回应',75,157,500);
 txt(s,'1001 Nights：角色接纳、警告或要求重写输入。',75,198,535,72,23);
 label(s,'物件与空间变化',670,157,530);
 txt(s,'故事中的词语变成装备；对话结果连接通路。',670,198,530,72,23);
 label(s,'事件实现变化',75,321,500);
 txt(s,'WhatELSE：同一事件可以由不同角色、通过不同过程完成。',75,362,535,84,23);
 label(s,'阶段与分支变化',670,321,530);
 txt(s,'Orchid-Creator：讨论与选择推动转场或结局。',670,362,530,84,23);
 note(s,'AI Dungeon 的直接改写属于共同创作，应与角色行动分开分析。',598);
 s.speakerNotes.text='讲述约45秒。案例对照基于论文、官方说明和公开设计资料，未逐一实际试玩。6个案例：AI Dungeon、1001 Nights V2、Yandere AI Girlfriend Simulator、WhatELSE、Let the Monsters Speak／Orchid-Creator、Dramamancer。它们展示角色回应、物件与空间变化、事件实现变化、阶段与分支变化及直接改写。系统后台机制与参与者可见线索需要分开。来源：https://help.aidungeon.com/faq/how-to-play ; https://arxiv.org/html/2308.12915v2 ; https://helixngc7293.itch.io/yandere-ai-girlfriend-simulator ; https://arxiv.org/html/2502.18641v1 ; https://dl.acm.org/doi/full/10.1145/3772318.3791426 ; https://arxiv.org/html/2601.18785v1 。';
}

// 5. Candidate gap
{
 const s=base('候选研究鸿沟',5,'0:50');
 label(s,'现有研究与作品已覆盖',75,161,520);
 txt(s,'角色回应、状态变化与情节调整，\n都能让参与者行动进入故事。',75,208,1120,94,27);
 label(s,'本轮材料仍需直接比较',75,347,620);
 txt(s,'即时回应与后续事件怎样共同表达行动作用？\n不同线索组织方式，在信息揭示、叙事连贯与解释空间之间有何取舍？',75,392,1120,132,26);
 note(s,'这是当前文献与案例支持的候选鸿沟，仍需继续核查近邻研究。',604);
 s.speakerNotes.text='讲述约50秒。不能声称领域完全没有研究行动回应或玩家能动性。现有文献关注生成控制、创作支持、响应性与整体体验；本轮尚未找到对即时回应与后续事件中的行动线索组织策略做充分直接比较的证据。悬念和角色立场意味着“越清楚越好”并非预设结论。若后续检索找到相近直接比较，应再次修订鸿沟。主要依据：WhatELSE https://arxiv.org/html/2502.18641v1 ; Dramamancer https://arxiv.org/html/2601.18785v1 ; Orchid-Creator https://dl.acm.org/doi/full/10.1145/3772318.3791426 ; 1001 Nights https://arxiv.org/html/2308.12915v2 。';
}

// 6. Research questions
{
 const s=base('研究问题与比较边界',6,'0:55');
 label(s,'RQ1 · 线索如何组织',75,159,750);
 txt(s,'如何组织即时回应与后续事件中的叙事线索，\n表达参与者行动被如何承接及其后续作用？',75,202,1120,111,27);
 label(s,'RQ2 · 策略有何取舍',75,345,750);
 txt(s,'不同线索组织策略，在行动作用的表达、\n信息揭示与叙事连贯之间呈现哪些取舍？',75,388,1120,105,27);
 note(s,'拟比较即时呈现、延后呈现、即时与后续呼应；保持事件关系、视角和媒介相对一致。',594);
 s.speakerNotes.text='讲述约55秒。暂定题目：生成式互动叙事中参与者行动的叙事呈现——即时回应与后续事件的设计探索。行动的作用包括被接纳、受阻、改变角色行为或事件实现方式；不要求行动成功或出现不同结局。比较核心变量是线索出现时机及即时和后续之间的连接方式。玩家是否理解、更有能动感属于后续体验研究。';
}

// 7. Methods
{
 const s=base('方法：片段分析与配对设计',7,'0:55');
 label(s,'片段事实底稿',75,158,340);
 txt(s,'记录行动、即时回应、\n状态变化及相关后续事件。',75,203,340,111,23);
 label(s,'配对设计探索',470,158,340);
 txt(s,'固定故事事实，制作\n即时、延后和呼应版本。',470,203,340,111,23);
 label(s,'统一标准比较',865,158,340);
 txt(s,'检查关系依据、揭示边界、\n连贯性与表达负担。',865,203,340,111,23);
 label(s,'证据边界',75,390,500);
 txt(s,'把程序规则支持的变化、叙事文本的说法和研究者推断分开记录。',75,435,1120,88,26);
 note(s,'配对版本用于比较设计取舍；设计者分析不能替代玩家体验证据。',602);
 s.speakerNotes.text='讲述约55秒。方法对应RQ1和RQ2：先分析有来源的具体片段，再围绕相同事实制作三种版本，最后逐项比较。后续事件在时间上接在行动之后，不能自动认定因果。文献案例若只有文本，分析其表达方式，不推断后台实际状态。比较标准包括事实一致、关系有据、信息揭示、前后连贯、重复与解释负担。';
}

// 8. Knowledge
{
 const s=base('预期知识与证据要求',8,'0:35');
 label(s,'描述性知识',75,163,500);
 txt(s,'行动作用通过哪些线索呈现，\n线索如何跨回合连接。',75,208,535,90,26);
 label(s,'设计知识',670,163,500);
 txt(s,'不同策略的适用条件、限制，\n以及信息揭示与连贯性的代价。',670,208,535,90,26);
 label(s,'所需材料',75,363,500);
 txt(s,'有来源的片段、配对版本、修改记录与反例。',75,408,1110,77,26);
 note(s,'参与者理解、能动感和沉浸体验，需要后续实际参与者证据。',592);
 s.speakerNotes.text='讲述约35秒。以上为预期产出，不是既有研究结果。描述性知识限于所分析材料；设计知识须说明某策略何时适用、表达了什么、保留了什么及其代价。不能只列出三种策略，也不能宣称某一种普遍最佳。体验解释须在后续取得参与者材料。';
}

// 9. Contribution
{
 const s=base('预期贡献位置',9,'0:35');
 label(s,'互动叙事研究',75,157,460);
 txt(s,'补充行动响应与后果呈现之间的表达关系。',75,197,1120,57,26);
 label(s,'交互与智能设计',75,291,460);
 txt(s,'归纳线索组织策略的适用条件与设计取舍。',75,331,1120,57,26);
 label(s,'数字媒体艺术实践',75,426,480);
 txt(s,'以 What-if 的具体片段说明策略怎样进入互动作品。',75,466,1120,57,26);
 note(s,'HCI 与游戏研究中的玩家体验结论，留待后续参与者研究。',598);
 s.speakerNotes.text='讲述约35秒。主要贡献位置是互动叙事中的行动响应与叙事呈现设计。数字媒体艺术是具体实践语境。贡献成立需要有来源的片段、配对设计版本、修改过程和反例。HCI与游戏研究中有关玩家理解、能动感、沉浸的讨论属于后续可能对接的位置，当前不作效果结论。';
}

// 10. Practice environment
{
 const s=base('What-if 作为设计探索环境',10,'0:40');
 label(s,'自由输入',75,156,455);
 txt(s,'提供行动被接纳、受阻或部分执行的情境。',75,199,470,83,23);
 label(s,'连续剧情',75,315,455);
 txt(s,'允许追踪即时回应与后续事件的连接。',75,358,470,77,23);
 label(s,'待补齐的研究条件',75,469,455);
 txt(s,'完整片段记录、事件关系依据及配对调整能力。',75,512,470,79,22);
 const imagePath='D:\\Desktop\\FINAL\\ProjectCode\\What_if_01\\What-if_Video0317\\docs\\images\\game-main-ui.png';
 const imageBytes=await fs.readFile(imagePath);
 s.images.add({blob:new Uint8Array(imageBytes),contentType:'image/png',alt:'What-if 游戏界面截图，展示故事文本、行动输入与状态区域',fit:'contain',position:{left:582,top:164,width:622,height:416}});
 note(s,'媒介与叙事视角暂不作为本轮核心比较变量。',613);
 s.speakerNotes.text='讲述约40秒。What-if提供自由输入与多回合动态叙事，适合取得行动、回应、后续事件的具体片段。现有项目记录了行动输入、回应文本与时间，回应还包含叙述和状态更新；但研究需要补齐回合关联、持久保存和关系依据。截图来自本地项目 docs/images/game-main-ui.png。关于代码基础：src/hooks/useGameActions.ts 和 src/store/gameStore.ts，前一轮已只读核查。图像或视频可作为作品呈现，但本轮不比较媒介差异。';
}

// 11. Implementation and validation
{
 const s=base('实践调整与验证计划',11,'0:45');
 label(s,'先保存可追踪片段',75,157,480);
 txt(s,'行动、回应、状态前后值、后续事件及关系依据',75,196,1110,56,24);
 label(s,'再固定故事事实',75,277,480);
 txt(s,'锁定行动结果、事件关系与剧情揭示边界',75,316,1110,56,24);
 label(s,'制作三种呈现版本',75,397,510);
 txt(s,'两个片段试做，再扩展情境并逐项比较',75,436,1110,56,24);
 label(s,'放回连续生成环境',75,517,535);
 txt(s,'检查遗漏、矛盾、重复和生成偏离',75,556,1110,50,24);
 note(s,'这是拟实施的方案；玩家理解与体验效果需另行验证。',625);
 s.speakerNotes.text='讲述约45秒。第一轮选一个行动被接纳、一个行动受阻或部分执行的片段，分别制作即时、延后和呼应三版。然后扩展至约六个有不同关系的片段，这是设计探索规模，不构成代表性样本。按事实一致、关系有据、信息边界、前后连贯和表达负担对照。再在相同起始条件和行动序列下连续运行，检查实施限制。现阶段未执行研究驱动的实践调整，也未开展玩家研究。';
}

for(const [i,s] of deck.slides.items.entries()) {
 const png=await deck.export({slide:s,format:'png',scale:1});
 await fs.writeFile(path.join(buildDir,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await png.arrayBuffer()));
}

const candidatePath=path.join(buildDir,'candidate.pptx');
await (await PresentationFile.exportPptx(deck)).save(candidatePath);
const {finalizePresentation}=await import(pathToFileURL(path.join(SKILL_DIR,'container_tools/artifact_tool_utils.mjs')).href);
const result=await finalizePresentation({
  explicitTotalSlideCount:11,
  requiredNativeTableOwnerSlides:[],
  requiredNativeChartOwnerSlides:[],
  workspaceDir,
  candidatePath,
  finalPath,
  pythonExecutable:RUNTIME_PYTHON,
  integrityValidatorPath:path.join(SKILL_DIR,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(SKILL_DIR,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-heading-fit'],
  fontPolicy:{basis:'reference',families:[font],referencePath,referenceSha256},
  verifyArtifactToolImport:true,
  receiptPath:path.join(buildDir,'validation-v2.json')
});
console.log(JSON.stringify({finalPath,byteCount:result.byteCount,slideCount:result.packageIntegrity?.slide_count,layoutFindings:result.presentationLayout?.finding_count},null,2));
