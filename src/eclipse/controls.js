(()=>{
if(!MP_BUILD.flags.eclipseUI)return;
document.getElementById('eclipseStyle').media='all';
const key='masterplan.dev.appearance';
const theme=document.createElement('button');
theme.id='theme';
theme.className='iconbtn';
document.querySelector('.when').prepend(theme);
function apply(mode){
  document.documentElement.dataset.ecTheme=mode;
  theme.textContent=mode==='dark'?'☀︎':'☾';
  theme.setAttribute('aria-label',mode==='dark'?'Use Pearl theme':'Use Graphite theme');
}
let mode='dark';
try{if(localStorage.getItem(key)==='light')mode='light';}catch{}
apply(mode);
theme.onclick=()=>{
  const next=document.documentElement.dataset.ecTheme==='dark'?'light':'dark';
  apply(next);
  try{localStorage.setItem(key,next);}catch{}
};
const agenda=document.createElement('button');
agenda.id='agendaJump';
agenda.className='btn sm';
agenda.textContent='Agenda ↓';
document.querySelector('.maptools').prepend(agenda);
agenda.onclick=()=>document.querySelector('.panel').scrollIntoView();
const capabilities=new Map(ENGINE.capabilities().map(d=>[d.id,d]));
let count=0;
const root=document.getElementById('sheetRoot');
const densityKey='masterplan.dev.density';
const html=document.documentElement;
html.dataset.density='comfortable';
try{if(localStorage.getItem(densityKey)==='compact')html.dataset.density='compact';}catch{}
function addDensityOption(){
  const label=document.createElement('label'),toggle=document.createElement('input');
  label.className='density-option';
  label.textContent='Compact layout';
  toggle.type='checkbox';
  toggle.checked=html.dataset.density==='compact';
  toggle.onchange=()=>{
    html.dataset.density=toggle.checked?'compact':'comfortable';
    try{localStorage.setItem(densityKey,html.dataset.density);}catch{}
  };
  label.append(toggle);
  root.querySelector('.sh-body').prepend(label);
}

// Sheets are replaced during editing. Keep the background inert until the last sheet closes.
let opener,modal;
document.addEventListener('focusin',event=>{
  if(!root.contains(event.target))opener=event.target;
});
new MutationObserver(()=>{
  const dialog=root.querySelector('[role=dialog]');
  if(dialog===modal)return;
  modal=dialog;
  for(const el of document.querySelectorAll('.wrap,.actionbar'))el.inert=!!dialog;
  if(!dialog){
    const replacement=opener?.dataset.comp==='workspace'&&document.querySelector('#panel [data-comp=workspace]');
    (opener?.isConnected?opener:replacement||document.getElementById('menuBtn')).focus({preventScroll:true});
    return;
  }
  const heading=dialog.querySelector('h2');
  if(heading){
    heading.id||='ec-dialog-title';
    dialog.setAttribute('aria-labelledby',heading.id);
  }
  dialog.tabIndex=-1;
  if(!dialog.contains(document.activeElement))dialog.focus({preventScroll:true});
}).observe(root,{childList:true});
root.addEventListener('keydown',event=>{
  if(event.key!=='Tab'||!modal)return;
  const items=[...modal.querySelectorAll('button,input,select,textarea,summary,a[href],[tabindex="0"]')]
    .filter(el=>!el.disabled&&el.getClientRects().length&&el.tabIndex>=0);
  const first=items[0],last=items.at(-1);
  if(!first||event.shiftKey&&(event.target===first||event.target===modal)||!event.shiftKey&&event.target===last){
    event.preventDefault();
    (event.shiftKey?last:first)?.focus();
  }
});
function enhance(){
 if(root.dataset.key==='menu:'&&!root.querySelector('.density-option'))addDensityOption();
 for(const el of document.querySelectorAll('#sheetRoot input[type=checkbox]:not(#acknowledgeScope)')){
  el.classList.add('ec-switch');el.setAttribute('role','switch');
 }
 for(const el of document.querySelectorAll('#sheetRoot input[type=number]')){
  if(el.closest('.ec-stepper'))continue;
  const label=el.closest('label');if(!label)continue;
  const name=label.textContent.trim(),box=document.createElement('div'),row=document.createElement('div');
  box.className='number-row';row.className='ec-stepper';
  el.id||='amount-'+(++count);label.htmlFor=el.id;label.replaceWith(box);box.append(label,row);
  let step=Number(el.step)||1;
  const def=capabilities.get(el.dataset.kind);
  const field=el.dataset.componentField;
  if(def&&field){
    el.min=def[field].min;el.max=def[field].max;
    step=field==='area'?.05:def.quantity.step||.1;
  }else if(el.dataset.condition){
    const hours=el.dataset.condition==='hours';el.min=0;el.max=hours?24:64;step=hours?1:.05;
  }
  el.inputMode=step<1?'decimal':'numeric';
  const lo=el.min===''?-Infinity:Number(el.min),hi=el.max===''?Infinity:Number(el.max);
  function button(sign){
    const btn=document.createElement('button');btn.type='button';btn.className='nudge';
    btn.textContent=sign===1?'+':'−';btn.setAttribute('aria-label',(sign===1?'Increase ':'Decrease ')+name);
    btn.onclick=()=>{
      el.value=Math.max(lo,Math.min(hi,Number((Number(el.value)+step*sign).toFixed(8))));
      for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}));
    };return btn;
  }
  const minus=button(-1),plus=button(1);row.append(minus,el,plus);
  function refresh(){minus.disabled=el.disabled||el.valueAsNumber<=lo;plus.disabled=el.disabled||el.valueAsNumber>=hi}
  el.addEventListener('input',refresh);refresh();
 }
}
const bar=document.querySelector(".actionbar");
new ResizeObserver(()=>html.style.setProperty("--bar-height",bar.offsetHeight+"px")).observe(bar);
window.MP_ECLIPSE={enhance};
})();
