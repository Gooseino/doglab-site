(() => {
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
/* Grooming examples: the two exposures from the same existing album plate.
 * The input is a native horizontal range: mouse, touch and keyboard use the same value.
 * The enlarged view moves the same control and keeps its position; no competing state. */
const range=document.querySelector('#pair-range');
const frame=document.querySelector('#compare-frame');
const beforeImage=document.querySelector('#pair-before'),afterImage=document.querySelector('#pair-after');
const count=document.querySelector('.case-count'),holder=document.querySelector('#pair-holder');
const zoom=document.querySelector('.pair-zoom'),big=document.querySelector('#pair-viewer');
// Each side has a clean rectangular crop of the 750 × 821 reference grid, scaled proportionally for the larger JPEGs.
// Source pixels: [x, y, width, height, scale reference, horizontal pan].
// Set zoom separately from the visible crop and keep faces clear of the divider.
const pairs=[
 [12, [61,165,219,425,340,0.34], [431,165,221,435,348,0.59],
  "Длинная шерсть закрывает глаза","После стрижки видны глаза и округлый контур мордочки."],
 [ 1, [64,158,198,423,338,0.39], [430,161,222,445,356,0.62],
  "Светлая собака рядом с мастером","Светлая шерсть ровно лежит на груди и лапах."],
 [ 2, [65,267,198,330,264,0.74], [428,170,222,408,326,0.38],
  "Мастер разбирает длинную чёрную шерсть","На ушах видны гладкие волнистые пряди."],
 [ 3, [64,149,199,428,342,0.42], [428,140,211,455,364,0.58],
  "Рыжая собака с густыми кудрями","Уши подстрижены полукругом, на лапах оставлена пушистая шерсть."],
 [ 4, [65,147,198,418,334,0.59], [427,182,221,414,331,0.43],
  "Маленькая собака с влажной шерстью","Крупным планом видна короткая шерсть вокруг глаз и носа."],
 [ 5, [65,151,202,415,332,0.31], [426,139,220,443,354,0.46],
  "Длинные пряди свисают с морды и ушей","На корпусе шерсть короткая, на мордочке оставлена бородка."],
 [ 6, [70,153,200,450,360,0.5], [421,147,232,440,352,0.65],
  "Светлые кудри прикрывают глаза","Пушистая шерсть на голове и лапах подстрижена округло."],
 [ 8, [72,177,197,418,334,0.59], [447,195,208,362,289,0.27],
  "Рыже-белая собака с густой шерстью на груди","Рядом с собакой на столе лежит вычесанная шерсть."],
 [10, [55,147,227,419,335,0.34], [430,164,218,428,342,0.4],
  "Рыжая собака с длинной шерстью на шее","На ушах оставлены длинные пряди, на шее шерсть короче."],
 [13, [62,159,221,433,346,0.62], [415,137,231,469,375,0.43],
  "Коричнево-белая собака перед мастером","На груди хорошо видна распушённая белая шерсть."],
 [14, [64,154,222,440,364,0.61], [421,142,237,417,333,0.31],
  "Чёрная собака с густым подшёрстком","Видна пышная шерсть вокруг мордочки и на груди."]
];
let pair=0;
function split(){
 const n=Number(range.value);
 frame.style.setProperty('--split',n+'%');
 frame.querySelector('.tag-before').hidden=n<25;
 frame.querySelector('.tag-after').hidden=n>65;
 range.setAttribute('aria-valuetext','До '+n+'%, после '+(100-n)+'%');
}
function crop(image,src,[x,y,w,h,windowWidth,pan]){
 image.style.setProperty('--photo-x',x);
 image.style.setProperty('--photo-y',y);
 image.style.setProperty('--photo-w',w);
 image.style.setProperty('--photo-h',h);
 image.style.setProperty('--window',windowWidth);
 image.style.setProperty('--pan',pan);
 image.src=src;
}
function showPair(){
 const [asset,before,after,initial,result]=pairs[pair];
 const src='photos/work'+asset+'.jpg';
 crop(beforeImage,src,before);
 crop(afterImage,src,after);
 beforeImage.alt='До груминга. '+initial+'.';
 afterImage.alt='После груминга. '+result;
 document.querySelector('.case-result').textContent=result;
 count.textContent='Работа '+(pair+1)+' из '+pairs.length;
}
// Reveal the frame once on entry, then on explicit changes only.
let opening, entered=false, revision=0;
function stopOpening(){
 entered=true;
 revision++;
 opening?.cancel();
}
async function openPortal(duration){
 stopOpening();
 if(reduced.matches || document.documentElement.dataset.manualPause==='true' || !frame.animate)return;
 const request=revision;
 try { await Promise.all([beforeImage.decode(),afterImage.decode()]); } catch { return; }
 if(request!==revision || !holder.contains(frame))return;
 opening=frame.animate([
  {clipPath:'inset(43% 47% round 50%)'},
  {clipPath:'inset(6% 20% round 48%)',offset:.55},
  {clipPath:'inset(0% 0% round 12px)'}
 ],{duration,easing:'cubic-bezier(.22,.7,.25,1)'});
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(([entry])=>{
  if(entry.intersectionRatio<.25)return;
  observer.disconnect();
  if(!entered)openPortal(720);
 },{threshold:.25});
 observer.observe(holder);
}
for(const event of ['pointerdown','input','focusin'])frame.addEventListener(event,stopOpening);
zoom.addEventListener('click',stopOpening);
reduced.addEventListener('change',stopOpening);
function newPair(delta){
 pair=(pair+delta+pairs.length)%pairs.length;
 showPair();
 range.value='50';split();
 openPortal(420);
}
document.querySelectorAll('[data-pair-step]').forEach(button=>button.addEventListener('click',()=>newPair(Number(button.dataset.pairStep))));
range.addEventListener('input',split);
// Clicking anywhere in the photo sets the split. Keep dragging past either edge.
// Touch and keyboard retain the native range control, including vertical scrolling.
let dragging=null;
function dragTo(event){
  const rect=range.getBoundingClientRect();
  if(!rect.width)return;
  range.value=String(Math.round(100*Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width))));
  split();
}
range.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch'||event.button!==0||!event.isPrimary)return;
  event.preventDefault();
  range.focus({preventScroll:true});
  dragging=event.pointerId;
  range.setPointerCapture(dragging);
  dragTo(event);
});
range.addEventListener('pointermove',event=>{
  if(event.pointerId===dragging)dragTo(event);
});
range.addEventListener('pointerup',event=>{
  if(event.pointerId===dragging){dragTo(event);dragging=null;}
});
range.addEventListener('lostpointercapture',()=>{dragging=null;});
showPair();split();
if(big&&typeof big.showModal==='function'){
 zoom.hidden=false;
 const enlarged=big.querySelector('.pair-enlarged');
 const original=big.querySelector('.pair-original'),plate=big.querySelector('.pair-plate');
 function showOriginal(visible){
  frame.hidden=visible;
  plate.hidden=!visible;
  original.textContent=visible?'К сравнению':'Оригинал';
 }
 original.addEventListener('click',()=>showOriginal(plate.hidden));
 zoom.addEventListener('click',()=>{
  plate.src=beforeImage.src;
  plate.alt='До и после груминга, работа '+(pair+1)+' целиком';
  enlarged.append(frame);
  big.showModal();document.body.classList.add('viewer-open');
 });
 big.querySelector('.pair-close').addEventListener('click',()=>big.close());
 big.addEventListener('click',event=>{
  if(event.target!==big)return;
  const b=big.getBoundingClientRect();
  if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)big.close();
 });
 big.addEventListener('close',()=>{
  showOriginal(false);
  holder.append(frame);
  document.body.classList.remove('viewer-open');
  zoom.focus({preventScroll:true});
 });
}
})();
