const mounted = new WeakMap();
export function mountInteraction(area, {onSubmit, onHint = () => {}, onDrag = () => {}}) {
  mounted.get(area)?.destroy();
  let enabled = true, destroyed = false, selected = null, pointer = null, suppress = null;
  const listeners = [];
  const listen = (el, type, fn) => { el.addEventListener(type, fn); listeners.push(() => el.removeEventListener(type, fn)); };
  const sourceAt = el => el?.closest?.('[data-source-id]');
  const targetAt = el => el?.closest?.('[data-target-id]');
  const valid = el => el && area.contains(el) && !el.disabled;
  function selection(el) {
    area.querySelectorAll('[data-source-id]').forEach(x => { const chosen = x === el; x.setAttribute('aria-pressed', String(chosen)); x.classList.toggle('is-selected', chosen); });
    selected = el;
  }
  function cancel() {
    const old = pointer; pointer = null;
    if (old?.ghost) onDrag({phase:'cancel',sourceId:old.source.dataset.sourceId});
    old?.ghost?.remove(); old?.source.classList.remove('is-dragging');
    if (old?.source.hasPointerCapture?.(old.id)) old.source.releasePointerCapture(old.id);
    area.querySelectorAll('.is-target').forEach(x => x.classList.remove('is-target'));
    selection(null);
  }
  function submit(source, target) {
    const attempt = {taskId: area.dataset.taskId, sourceId: source.dataset.sourceId, targetId: target.dataset.targetId};
    cancel(); onSubmit(attempt);
  }
  listen(area, 'pointerdown', e => {
    suppress = null;
    if (!enabled || pointer || e.button !== 0) return;
    const source = sourceAt(e.target); if (!valid(source)) return;
    pointer = {id:e.pointerId, source, x:e.clientX, y:e.clientY, ghost:null};
    try { source.setPointerCapture(e.pointerId); } catch { cancel(); }
  });
  listen(area, 'pointermove', e => {
    if (!pointer || pointer.id !== e.pointerId) return;
    if (!pointer.ghost && Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y) < 8) return;
    if (!pointer.ghost) {
      selection(pointer.source);
      const rect = pointer.source.getBoundingClientRect();
      pointer.ghost = pointer.source.cloneNode(true); pointer.ghost.removeAttribute('id');
      pointer.ghost.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
      pointer.ghost.setAttribute('aria-hidden','true'); pointer.ghost.tabIndex = -1;
      pointer.ghost.classList.add('drag-ghost'); pointer.ghost.style.width = `${rect.width}px`;
      pointer.ghost.style.height = `${rect.height}px`; document.body.append(pointer.ghost);
      pointer.source.classList.add('is-dragging');
      onDrag({phase:'start',sourceId:pointer.source.dataset.sourceId,clientX:e.clientX,clientY:e.clientY});
    }
    pointer.ghost.style.transform = `translate(${e.clientX-pointer.ghost.offsetWidth/2}px,${e.clientY-pointer.ghost.offsetHeight/2}px)`;
    onDrag({phase:'move',sourceId:pointer.source.dataset.sourceId,clientX:e.clientX,clientY:e.clientY});
    const target = targetAt(document.elementFromPoint(e.clientX,e.clientY));
    area.querySelectorAll('[data-target-id]').forEach(x=>x.classList.toggle('is-target', valid(target) && x === target));
  });
  listen(area, 'pointerup', e => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const old = pointer;
    if (old.ghost) {
      const target = targetAt(document.elementFromPoint(e.clientX,e.clientY));
      suppress = {source:old.source, time:performance.now()};
      if (valid(target)) submit(old.source,target); else cancel();
    } else {
      pointer = null;
      if (old.source.hasPointerCapture?.(old.id)) old.source.releasePointerCapture(old.id);
    }
  });
  listen(area,'click',e=>{
    if (suppress && e.detail !== 0 && performance.now()-suppress.time < 500 && (e.target === suppress.source || suppress.source.contains(e.target))) { suppress=null; e.preventDefault(); return; }
    suppress=null;
    if (!enabled || pointer?.ghost) return;
    const source=sourceAt(e.target), target=targetAt(e.target);
    if (valid(source)) selection(selected === source ? null : source);
    else if (valid(target)) { if (valid(selected)) submit(selected,target); else onHint('เลือกสีก่อนนะ'); }
  });
  listen(area,'pointercancel',e=>{ if (pointer?.id === e.pointerId) cancel(); });
  listen(area,'lostpointercapture',e=>{ if (pointer?.id === e.pointerId) cancel(); });
  listen(document,'keydown',e=>{ if (e.key==='Escape') cancel(); });
  listen(window,'resize',()=>{ cancel(); onDrag({phase:'resize'}); });
  listen(document,'visibilitychange',()=>{ if (document.hidden) cancel(); });
  const api = {cancel,setEnabled(value){enabled=Boolean(value); if(!enabled)cancel();},destroy(){if(destroyed)return; destroyed=true; enabled=false;cancel();listeners.forEach(fn=>fn());mounted.delete(area);}};
  mounted.set(area,api); return api;
}
