// 네 게임이 함께 쓰는 틀과 그림. 게임마다 색, 장면, 카드만 바꾼다.
const I="#1c1b3a",$=(q,r=document)=>r.querySelector(q),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const S=(w=6)=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const svg=(w,h,x)=>`<svg viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true">${x}</svg>`;
const APPLE=(x,y,k=1,c="")=>`<g transform="translate(${x} ${y}) scale(${k})"><g class="${c}"><path d="M0-14c-9-7-24-3-24 12 0 14 11 24 17 24 3 0 4-2 7-2s4 2 7 2c6 0 17-10 17-24 0-15-15-19-24-12z" fill="#ff5a4d" ${S(5)}/><path d="M0-15q0-8 5-13" ${S(5)}/><path d="M5-21q11-9 18-1-10 8-18 1z" fill="#43c593" ${S(4)}/></g></g>`;
// 산지니: 공식 그림의 비율을 그대로 따라 선으로 옮긴 것 (240×230, 발끝이 아래)
function sangenie(pose="base"){
  const up=pose=="cheer",hm=pose=="oops",wing=(m,u)=>`<g transform="${m?"matrix(-1 0 0 1 240 0)":""}"><path d="${u?"M84 164C62 162 40 146 36 126 52 122 76 136 90 152z":"M86 152C70 156 61 172 65 186 76 188 87 178 88 164z"}" fill="#4f7ad3" ${S(5)}/></g>`;
  const eye=(x,p)=>up?`<path d="M${x-13} 100q13-17 26 0" ${S(6)}/>`:`<ellipse cx="${x}" cy="98" rx="15" ry="17" fill="#fff"/><circle cx="${p}" cy="${hm?103:99}" r="10" fill="${I}"/><circle cx="${p-3}" cy="${hm?98:94}" r="3" fill="#fff"/>`;
  return `<path d="M100 198v12M140 198v12" ${S(9)}/><path d="M82 220q2-12 18-12t16 12zM124 220q2-12 18-12t16 12z" fill="#ffcf33" ${S(5)}/>${wing(0,up)}${wing(1,up||hm)}<path d="M85 146Q75 170 81 186 88 205 120 205T159 186Q165 170 155 146z" fill="#4f7ad3" ${S(5)}/><path d="M93 166l7-8 8 7 6-8 6 7 6-7 6 8 8-7 7 8q6 28-27 28t-27-28z" fill="#fff"/>
<path d="M58 98C58 70 80 52 96 46 102 34 118 28 137 19 138 30 135 36 130 40 138 41 146 38 153 33 155 44 151 51 146 55 168 62 182 78 182 100 182 130 154 147 120 147S58 130 58 98z" fill="#4f7ad3" ${S(5)}/>${eye(94,100)}${eye(146,140)}<path d="M${hm?"86 74l16-5M138 69l16 5":"87 72q8-3 15 1M138 73q8-4 15-1"}" ${S(4)}/><circle cx="80" cy="121" r="9" fill="#f47484"/><circle cx="160" cy="121" r="9" fill="#f47484"/><ellipse cx="120" cy="115" rx="14" ry="11" fill="#ffcf33"/>${hm?`<ellipse cx="120" cy="118" rx="5" ry="4" fill="${I}"/>`:`<path d="M112 116q8 7 16 0" ${S(3)}/>`}`;
}
const PUT=(x,y,k,g,c="")=>`<g class="mv" style="transform:translate(${x}px,${y}px) scale(${k})"><g class="${c}">${g}</g></g>`;

/** 용어: 마우스를 올리거나, 누르거나, 키보드로 옮겨 가면 풀이가 나온다 */
const TERM=(w,t)=>`<button type="button" class="tm">${w}<span class="tt" role="tooltip">${t}</span></button>`;
const plain=h=>h.replace(/<span class="tt".*?<\/span>/g,"").replace(/<[^>]+>/g,"");
/** 화면 하나: q 질문, art 그림, cards 고를 것, act 단추, hint 도움말 */
function Game({color,exit}){
  document.body.innerHTML=`<div class="g" style="--c:${color}"><div class="top"><a class="ic" href="${exit}" aria-label="체험 목록으로">${svg(20,20,`<path d="M12 3L5 10l7 7" ${S(3.2)}/>`)}</a><div class="pips"></div><div class="rt"></div></div><main class="sc"></main></div>`;
  const root=$(".g"),pips=$(".pips"),rt=$(".rt"),tip=()=>{$(".tip")?.remove();$("[aria-expanded]")?.setAttribute("aria-expanded",false)};
  addEventListener("keydown",e=>e.key=="Escape"&&tip());root.addEventListener("click",e=>{if(!e.target.closest(".tip,.rt"))tip()});
  return {
    color(c){root.style.setProperty("--c",c)},
    pips(n,at){pips.innerHTML=n?Array.from({length:n},(_,i)=>`<i class="${i<at?"on":i==at?"now":""}"></i>`).join("")+`<span class="sr">${n}단계 중 ${at+1}단계</span>`:""},
    top:h=>pips.innerHTML=h,right:h=>rt.innerHTML=h,
    show({q,big,sub="",art="",below="",cards,act="",hint}){
      tip();const old=$("main"),m=document.createElement("main");m.className="sc";
      m.innerHTML=`<h1 tabindex="-1"${big?' class="big"':""}>${q}</h1>${sub?`<p class="sub">${sub}</p>`:""}<div class="art">${art}</div>${cards?`<div class="cards" role="group" aria-label="${plain(q)}">${cards.map(c=>`<button type="button" aria-pressed="false" data-v="${c.v}">${c.art}<span>${c.name}</span>${c.note?`<small>${c.note}</small>`:""}</button>`).join("")}</div>`:""}${below}<div class="act">${act}</div>`;
      old.replaceWith(m);$("h1",m).focus({preventScroll:true});
      rt.innerHTML=hint?`<button class="ic" type="button" aria-label="도움말" aria-expanded="false">?</button>`:"";
      if(hint)$("button",rt).onclick=e=>{const open=$(".tip");tip();if(open)return;e.currentTarget.setAttribute("aria-expanded",true);rt.insertAdjacentHTML("beforeend",`<div class="tip" role="status">${hint}</div>`)};
      return m}
  }
}

/** 세 단계로 된 움직이는 설명의 아래쪽: 카드 하나에 단계와 진행 바 */
const HOW=a=>`<ol class="how">${a.map(x=>`<li><span>${x}</span></li>`).join("")}<li class="pg" aria-hidden="true"></li></ol>`;

/* ---------- 결과 공유: 그림 한 장과 글을 만들어 기기의 공유 창으로 보낸다 ---------- */
const TRIES=n=>n>1?`${n}번 만에 해냈어요!`:"한 번에 해냈어요!";
const dataUrl=async u=>{const b=await(await fetch(u)).blob();return new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)})};
/** 1080×1080 결과 그림. art는 560×400 자리에 그린 SVG 조각 */
async function resultCard({game,title,tries,color,art}){
  const c=document.createElement("canvas"),x=c.getContext("2d"),F=getComputedStyle(document.body).fontFamily;c.width=c.height=1080;
  // 그림 파일은 SVG 안에 직접 넣어야 함께 그려진다
  for(const u of new Set([...art.matchAll(/href="([^"#]+)"/g)].map(m=>m[1])))art=art.replaceAll(`href="${u}"`,`href="${await dataUrl(u)}"`);
  await Promise.all([800,700].map(w=>document.fonts.load(`${w} 60px ${F}`,"찍먹go")));
  const im=new Image;im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="800" viewBox="0 0 560 400" fill="none">${art}</svg>`);await im.decode();
  x.fillStyle=color;x.fillRect(0,0,1080,1080);x.textAlign="center";x.fillStyle=I;
  const t=(s,y,z,w=800)=>{do x.font=`${w} ${z}px ${F}`;while(x.measureText(s).width>940&&(z-=2));x.fillText(s,540,y)};
  t(game,132,46,700);t(title,246,104);x.drawImage(im,70,222,940,671);
  x.beginPath();x.font=`700 44px ${F}`;const w=x.measureText(TRIES(tries)).width+84;x.roundRect(540-w/2,908,w,86,43);x.fill();x.fillStyle="#fff";x.fillText(TRIES(tries),540,966);x.fillStyle=I;t("찍먹go",1044,34,800);
  return new Promise(r=>c.toBlob(r,"image/png"))
}
async function share(o){
  const d=document.createElement("dialog"),text=`찍먹go ‘${o.game}’, ${TRIES(o.tries)}`,url=location.href.split("#")[0];
  d.className="share";d.setAttribute("aria-label","결과 공유하기");
  d.innerHTML=`<h2>결과를 자랑해 보세요</h2><img alt="${o.game} 결과: ${o.title} ${TRIES(o.tries)}" width="1080" height="1080"><div class="row"></div><p role="status"></p><button type="button" class="x">닫기</button>`;
  document.body.append(d);d.showModal();
  const img=$("img",d),row=$(".row",d),tell=t=>$("p",d).textContent=t,add=(n,k,f)=>{const b=document.createElement("button");b.type="button";b.className="b"+(k?" k":"");b.textContent=n;b.onclick=f;row.append(b)};
  d.onclose=()=>{URL.revokeObjectURL(img.src);d.remove()};$(".x",d).onclick=()=>d.close();d.onclick=e=>e.target==d&&d.close();
  let blob=null;img.hidden=true;tell("그림을 만들고 있어요.");$(".x",d).focus();try{blob=await resultCard(o);img.src=URL.createObjectURL(blob);await img.decode();img.hidden=false;tell("")}catch{img.remove();tell("그림을 만들지 못했어요. 글은 공유할 수 있어요.")}
  const file=blob&&new File([blob],"찍먹go-결과.png",{type:"image/png"}),withFile=file&&navigator.canShare?.({files:[file]});
  if(navigator.share)add("공유하기",1,()=>navigator.share({title:"찍먹go",text,url,...(withFile?{files:[file]}:{})}).then(()=>tell("공유했어요!"),e=>e.name!="AbortError"&&tell("공유 창을 열지 못했어요. 아래 방법을 써 보세요.")));
  if(blob)add("그림 저장",!navigator.share,()=>{const a=document.createElement("a");a.href=img.src;a.download=file.name;a.click();tell("그림을 저장했어요!")});
  add("링크 복사",0,async()=>{try{await navigator.clipboard.writeText(`${text}\n${url}`);tell("복사했어요!")}catch{tell("복사하지 못했어요. 주소창의 주소를 복사해 주세요.")}});
  if(d.open)$("button",row).focus()
}
