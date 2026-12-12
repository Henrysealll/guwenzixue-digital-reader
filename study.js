"use strict";

const recognition = {
  "main-275": {
    id: "study-6057", heading: 297, figure: 307, title: "《合集》6057正",
    source: "附錄六所收《合集》6057正字形",
    cards: [
      {file:"2422398536508f95a9cf6c43.webp", answer:"啚", reading:"教材在本辭讀作「鄙」。", context:"土方征于我東啚（鄙）", ref:"app-6/p-344"},
      {file:"a3844e4b8274bbc4801ed030.webp", answer:"角", reading:"教材字表釋作「角」。", context:"友角告曰", ref:"app-6/p-323"},
      {file:"e56ce34dc591577096824bee.webp", answer:"侵", reading:"同版另有省形。", context:"亦侵我西啚（鄙）田", ref:"app-6/p-835"},
      {file:"ae6729e1c4d52a7d84c12fd5.webp", answer:"韋", reading:"教材字表列於「圍（韋）」條，並說明圍與韋的關係。", ref:"app-6/p-863"},
      {file:"72274394e3b263ac03d95748.webp", answer:"强", reading:"教材字表列於「强」條，說明字形從弓。", ref:"app-6/p-954"},
      {file:"70ff4d0a695ce0658131ae13.webp", answer:"侵", reading:"這是教材並列的省形。可與本篇另一個「侵」對照。", context:"亦侵我西啚（鄙）田", ref:"app-6/p-835"}
    ]
  },
  "main-688": {
    id: "study-song", heading: 720, figure: 721, title: "頌壺",
    source: "教材圖3-8　頌壺銘文",
    cards: [
      {box:[1463,371,72,88],answer:"王",context:"王才（在）周",location:"右起第二列，第四字"},
      {box:[1547,373,68,77],answer:"五",context:"三年五月",location:"右起第一列，第四字"},
      {box:[1464,468,71,85],answer:"才",reading:"本句讀作「在」。",context:"王才（在）周",location:"右起第二列，第五字"},
      {box:[1543,462,73,87],answer:"月",context:"三年五月",location:"右起第一列，第五字"},
      {box:[1540,267,80,93],answer:"年",context:"隹（唯）三年五月",location:"右起第一列，第三字"},
      {box:[1461,164,78,90],answer:"甲",context:"甲戌",location:"右起第二列，第二字"},
      {box:[1465,265,72,90],answer:"戌",context:"甲戌",location:"右起第二列，第三字"},
      {box:[1540,161,80,387],answer:"三年五月",context:"隹（唯）三年五月既死霸甲戌",location:"右起第一列，第二至第五字"},
      {box:[1460,163,82,188],answer:"甲戌",context:"既死霸甲戌",location:"右起第二列，第二至第三字"},
      {box:[1460,366,82,190],answer:"王才",reading:"本句讀作「王在」。",context:"王才（在）周",location:"右起第二列，第四至第五字"},
      {box:[1546,168,68,75],answer:"三",context:"隹（唯）三年",location:"右起第一列，第二字"}
    ]
  }
};


const stageNames = {single:"單字",group:"詞組",sentence:"整句",record:"全篇對讀",review:"待再認"};
function attachStudy(sectionId) {
  const lesson = recognition[sectionId];
  if (!lesson) return;
  const items = readingItems[sectionId];
  const byId = new Map(items.map(item => [item.id,item]));
  const stages = Object.keys(stageNames).filter(s => s==="review" || items.some(i=>i.level===s));
  const song = sectionId==="main-688";
  const [width,height] = song ? [1637,851] : [2107,2400];
  const plate = document.querySelector("#p-"+lesson.figure+" img.block");
  const src=plate.getAttribute("src");
  const storageKey="recognition-v3-"+lesson.id;
  function readState(key) {try {return JSON.parse(localStorage.getItem(key)) || {};} catch {return {};}}
  const saved=readState(storageKey);
  const marks=Object.assign(Object.create(null),saved.marks);
  const notes=Object.assign(Object.create(null),saved.notes);
  if (!saved.mode) {
    const previous=readState("recognition-v2-"+lesson.id);
    for(const old of lesson.cards) {
      const item=items.find(i=>old.file ? i.level==="single" && i.parts[0].file===old.file : song && i.answer===old.answer);
      if (!item) continue;
      const id=old.file || old.box.join("-");
      if(previous.marks?.[id]) marks[item.id]=previous.marks[id];
      if(previous.notes?.[id]) notes[item.id]=previous.notes[id];
    }
  }
  const positions=Object.assign(Object.create(null),saved.positions);
  let mode=stages.includes(saved.mode)?saved.mode:"single";
  const list = stage => items.filter(i=>stage==="review"?marks[i.id]==="again":i.level===stage).map(i=>i.id);
  let queue = mode==="review" && Array.isArray(saved.queue)?saved.queue.filter(id=>byId.has(id)):list(mode);
  let index = Math.min(queue.length,Math.max(0,Number(positions[mode])||0));
  const panel=document.createElement("details");
  panel.className="study"; panel.id=lesson.id;
  panel.innerHTML='<summary>字形認讀 · '+lesson.title+'</summary><div class="recognition"><nav class="rec-modes" aria-label="認讀層次"></nav><p class="rec-count"></p><div class="rec-card"><label class="rec-jump">定位到本層第 <select></select> 題</label><p class="rec-source"></p><div class="rec-shapes" aria-label="待認讀材料"></div><label>我的試讀<textarea rows="2" placeholder="先口讀，或在這裏寫下所讀的字。"></textarea></label><details class="rec-key"><summary>核對教材</summary><div class="rec-answer"></div><div class="rec-rating"><button data-mark="known">已認得</button><button data-mark="again">還需再認</button></div></details><details class="rec-plate"><summary>回看教材全圖</summary><div class="rec-frame"></div></details><div class="rec-controls"><button data-step="-1">上一題</button><span aria-live="polite"></span><button data-step="1">下一題</button></div></div><div class="rec-end" hidden><p></p><button class="rec-next"></button></div></div>';
  document.getElementById("p-"+lesson.heading).after(panel);
  const find=s=>panel.querySelector(s);
  const field=find("textarea"),frame=find(".rec-frame"),jump=find("select");
  frame.append(plate.cloneNode());
  find("nav").innerHTML=stages.map(s=>'<button data-mode="'+s+'">'+stageNames[s]+'</button>').join("");
  function save(){
    positions[mode]=index;
    try{localStorage.setItem(storageKey,JSON.stringify({mode,queue:mode==="review"?queue:undefined,marks,notes,positions}));}catch{}
  }
  function counts(){
    const known=queue.filter(id=>marks[id]==="known").length;
    find(".rec-count").textContent="本層 "+queue.length+" 題　已認得 "+known+"　待再認 "+queue.filter(id=>marks[id]==="again").length;
    panel.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
    panel.querySelectorAll("[data-mark]").forEach(b=>b.setAttribute("aria-pressed",String(marks[queue[index]]===b.dataset.mark)));
  }
  function updateChoices(){jump.innerHTML=queue.map((_,i)=>'<option value="'+i+'">'+(i+1)+'</option>').join("");}
  function go(stage,restart=false){
    positions[mode]=index;mode=stage;queue=list(mode);
    index=restart||mode==="review"?0:Math.min(Number(positions[mode])||0,queue.length);
    updateChoices();render();save();
  }
  function showPart(part) {
    if(part.file) return '<img alt="" src="media/'+part.file+'">';
    const view=part.box.join(" ");
    return '<svg aria-hidden="true" viewBox="'+view+'"><svg x="'+part.box[0]+'" y="'+part.box[1]+'" width="'+part.box[2]+'" height="'+part.box[3]+'" viewBox="'+view+'" overflow="hidden"><image href="'+src+'" width="'+width+'" height="'+height+'"/></svg></svg>';
  }
  function render(){
    counts();
    const card=byId.get(queue[index]);
    find(".rec-card").hidden=!card;find(".rec-end").hidden=!!card;
    if(!card){
      find(".rec-end p").textContent=queue.length?"本層已讀完。":"目前沒有待再認的題目。";
      const next=stages[stages.indexOf(mode)+1] || "single";
      const button=find(".rec-next");button.textContent="進入"+stageNames[next];button.onclick=()=>go(next,true);
      return;
    }
    jump.value=String(index);field.value=notes[card.id]||"";
    find(".rec-key").open=false;find(".rec-plate").open=false;
    const shapes=find(".rec-shapes");
    const original=card.parts.every(p=>p.box);
    const source = song?"圖3-8　頌壺銘文":original?"圖2-5　《合集》6057正":card.parts.length===1?(card.parts[0].cite||lesson.source):"教材字例依釋文排讀，含異版字形";
    find(".rec-source").textContent=card.prompt || (source+"　"+(card.parts.length>1?"按橫排從左到右讀":"認讀此字"));
    shapes.classList.toggle("single",card.parts.length===1);
    shapes.innerHTML=card.full?'<img class="text-image block" alt="教材全圖" src="'+src+'">':card.parts.map(showPart).join("");
    frame.querySelectorAll(".rec-marker").forEach(n=>n.remove());
    for(const part of card.parts.filter(p=>p.box)){
      const [x,y,w,h]=part.box,marker=document.createElement("span");marker.className="rec-marker";
      Object.assign(marker.style,{left:x/width*100+"%",top:y/height*100+"%",width:w/width*100+"%",height:h/height*100+"%"});
      frame.append(marker);
    }
    const sources=[...new Map(card.parts.filter(p=>p.cite&&p.ref).map(p=>[p.cite,p])).values()];
    find(".rec-answer").innerHTML=(card.answerHtml || '<strong>'+card.answer+'</strong>')+
      (card.special?' <img src="media/a1f651c40e61655cd2dba9ce.png" alt="教材注⑫字形" height="30">':'')+
      (card.reading?'<p>'+card.reading+'</p>':'')+(song&&card.parts.length?'<p>'+card.parts[0].place+'起</p>':'')+
      '<a href="#'+card.ref+'">查看教材依據</a> '+sources.map(p=>'<a href="#'+p.ref+'">'+p.cite+'</a>').join("　");
    find(".rec-controls span").textContent=(index+1)+" / "+queue.length;
    find('[data-step="-1"]').disabled=!index;
    find('[data-step="1"]').textContent=index===queue.length-1?"完成本層":"下一題";
  }
  field.oninput=()=>{notes[queue[index]]=field.value;save();};
  jump.onchange=()=>{index=Number(jump.value);render();save();};
  panel.addEventListener("click",event=>{
    const b=event.target.closest("button");if(!b)return;
    if(b.dataset.mark){marks[queue[index]]=b.dataset.mark;counts();save();}
    else if(b.dataset.mode){go(b.dataset.mode,b.dataset.mode===mode && index===queue.length);}
    else if(b.dataset.step){index+=Number(b.dataset.step);render();save();}
  });
  updateChoices();render();save();
}
