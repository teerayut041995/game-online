<?php
$gameId = 'color-match';
require __DIR__ . '/../includes/bootstrap.php';
ob_start();
require __DIR__ . '/../includes/game-shell.php';
$html = ob_get_clean();
$script = <<<'JS'
<script type="module">
import {mountSession} from '__BASE__/assets/js/core/session.js';
const root=document.querySelector('[data-game-root]');
const names=['สีแดง','สีเหลือง','สีน้ำเงิน','สีส้ม','สีเขียว'];
const colors=['red','yellow','blue','orange','green'];
const tasks=colors.map((color,index)=>({id:`task-${index}`,instruction:`นำ${names[index]}ไปวางในช่อง${names[index]}`,audioUrl:null,sources:colors.map((c,i)=>({id:`piece-${c}`,colorId:c,label:names[i]})),targets:colors.map((c,i)=>({id:`slot-${c}`,colorId:c,label:`ช่อง${names[i]}`})),expected:{sourceColorId:color,targetId:`slot-${color}`}}));
function heading(area,text){const h=document.createElement('h2');h.id='game-area-title';h.textContent=text;area.append(h);}
function pieces(area,list,kind){const grid=document.createElement('div');grid.className='piece-grid';for(const item of list){const b=document.createElement('button');b.type='button';b.className='game-piece';b.dataset[kind==='source'?'sourceId':'targetId']=item.id;b.dataset.color=item.colorId;b.setAttribute('aria-label',item.label);if(kind==='source')b.setAttribute('aria-pressed','false');const swatch=document.createElement('span');swatch.className='color-swatch';swatch.setAttribute('aria-hidden','true');b.append(swatch,document.createTextNode(item.label));grid.append(b);}area.append(grid);}
mountSession(root,{
  tasks,
  renderReady(area,onStart){area.replaceChildren();heading(area,'ลองลากหรือแตะจับคู่สี');const b=document.createElement('button');b.type='button';b.className='button button-primary';b.textContent='เริ่มกิจกรรม';b.addEventListener('click',onStart,{once:true});area.append(b);},
  renderTask(area,task){area.replaceChildren();heading(area,task.instruction);pieces(area,task.sources,'source');pieces(area,task.targets,'target');},
  applyCorrect(area){area.querySelectorAll('.game-piece').forEach(b=>b.disabled=true);},
  reset(){},
});
</script>
JS;
echo str_replace('</body>', str_replace('__BASE__', e($config['base_path']), $script) . '</body>', $html);
