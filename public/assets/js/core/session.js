import {mountControls} from './controls.js';
import {mountInteraction} from './interaction.js';
import {createGameState} from './game-state.js';
import {createAudio} from './audio.js';
import {createFeedback} from './feedback.js';
const mounted = new WeakMap();
export function mountSession(root, adapter) {
  mounted.get(root)?.destroy();
  const area=root.querySelector('#game-area');
  let state;
  try { state=createGameState(adapter.tasks); } catch {
    area.textContent='เปิดกิจกรรมไม่ได้ กรุณาลองใหม่';
    const controls=mountControls(root);
    return {start(){},restart(){},destroy(){controls.destroy();}};
  }
  let version=0, timer, destroyed=false, keyboard=false;
  const audio=createAudio();
  const replay=root.querySelector('[data-action="replay"]');
  function instruction(){const s=state.snapshot;if(!document.hidden&&(s.phase==='ready'||s.phase==='playing'))audio.play({url:s.task.audioUrl,text:s.task.instruction});}
  const controls=mountControls(root,{onReplay:instruction,onRestart:restart,onSoundChange:value=>audio.setEnabled(value)});
  audio.setEnabled(controls.soundEnabled);
  const feedback=createFeedback({controls,area});
  const interaction=mountInteraction(area,{onSubmit:submit,onHint:text=>controls.setStatus(text),onDrag:event=>adapter.onDrag?.(area,event)});
  function renderTask(){
    interaction.cancel();feedback.clear();audio.stop();
    const s=state.snapshot;area.dataset.taskId=s.task.id;area.hidden=false;
    adapter.renderTask(area,s.task);interaction.setEnabled(true);
    controls.setProgress(s.completed,s.total);replay.disabled=false;
    if(keyboard)area.querySelector('[data-source-id]:not(:disabled)')?.focus();
    instruction();
  }
  function ready(){area.hidden=false;interaction.setEnabled(false);controls.showSummary(false);controls.setProgress();feedback.clear();replay.disabled=false;adapter.renderReady(area,start);}
  function start(){if(destroyed||state.snapshot.phase!=='ready')return;state.start();renderTask();}
  function submit(attempt){
    if(destroyed)return;
    const result=state.submit(attempt);if(result==='ignored')return;
    const message=feedback.show(result);audio.play({text:message});
    if(result==='retry')return;
    interaction.setEnabled(false);adapter.applyCorrect(area,attempt);
    controls.setProgress(state.snapshot.completed,state.snapshot.total);
    const token=version;
    timer=setTimeout(()=>{
      if(destroyed||token!==version)return;
      state.advance();
      if(state.snapshot.phase==='completed'){
        audio.stop();area.hidden=!adapter.keepAreaOnComplete;feedback.clear();controls.showSummary(true);replay.disabled=true;
        root.querySelector('[data-summary] h2')?.focus();
        if(!document.hidden)audio.play({text:'ทำกิจกรรมครบแล้ว เก่งมาก'});
      }else renderTask();
    },600);
  }
  function restart(){if(destroyed)return;version++;clearTimeout(timer);interaction.cancel();audio.stop();feedback.clear();adapter.reset();state.restart();ready();}
  const key=()=>{keyboard=true;}, pointer=()=>{keyboard=false;}, visibility=()=>{if(document.hidden){audio.stop();interaction.cancel();}};
  root.addEventListener('keydown',key);root.addEventListener('pointerdown',pointer);document.addEventListener('visibilitychange',visibility);
  const api={start,restart,get snapshot(){return state.snapshot;},destroy(){if(destroyed)return;destroyed=true;version++;clearTimeout(timer);interaction.destroy();audio.destroy();feedback.destroy();controls.destroy();state.destroy();root.removeEventListener('keydown',key);root.removeEventListener('pointerdown',pointer);document.removeEventListener('visibilitychange',visibility);mounted.delete(root);}};
  mounted.set(root,api);ready();return api;
}
