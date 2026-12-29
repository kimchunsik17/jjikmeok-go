// 신입 개발자, 웹 개발자, RAG 수리소가 함께 쓰는 흐름: 고르기 → 해 보기 → 이유 하나 → 다시 고르기. 로봇 게임은 산지니 그림만 가져다 쓴다
const NEXT=`<button class="b k">다음</button>`,FAILC="#ffc2ab",WINC="#ffe07a";
const shadow=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.13}" fill="${I}" opacity=".12"/>`;
const T=(x,y,t,n=20,c=I)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${n}" font-weight="750">${t}</text>`;
const OK=(x,y,r=27)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#43c593" ${S(5)}/><path d="M${x-r*.46} ${y+1}l${r*.33} ${r*.36} ${r*.62}-${r*.74}" stroke="#fff" stroke-width="${r*.25}" stroke-linecap="round" stroke-linejoin="round"/>`;
const NO=(x,y,r=27)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ff5a4d" ${S(5)}/><path d="M${x-r*.36} ${y-r*.36}l${r*.72} ${r*.72}M${x+r*.36} ${y-r*.36}l${-r*.72} ${r*.72}" stroke="#fff" stroke-width="${r*.25}" stroke-linecap="round"/>`;
/** 글이 들어가는 말풍선. 꼬리는 왼쪽(l)이나 오른쪽(r) */
const SAYBOX=(x,y,w,h,t,side="l",n=21)=>`<g class="pop"><path d="${side=="l"?`M${x+4} ${y+h-34}l-20 26 46-10`:`M${x+w-4} ${y+h-34}l20 26-46-10`}" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#fff"/><foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="bx" style="font-size:${n}px">${t}</div></foreignObject></g>`;
const bubble=x=>`<g class="pop"><circle cx="292" cy="196" r="8" fill="#fff"/><circle cx="314" cy="174" r="13" fill="#fff"/><rect x="318" y="28" width="222" height="164" rx="40" fill="#fff"/><g transform="translate(339 41) scale(1.5)">${x}</g></g>`;
/* ---------- 등장인물: characters.js에 있는 그림 파일을 쓰고, 없으면 임시 그림을 그린다 ---------- */
/** 240×230 자리에서 몸은 가운데(120), 발끝은 바닥(230)에 맞춘다 */
const PIC_=(who,pose,spare)=>{const c=CHARS[`${who}-${pose}`];return c?`<image href="img/char/${who}-${pose}.webp" x="${120-c[2]}" y="${230-c[1]}" width="${c[0]}" height="${c[1]}"/>`:`<g transform="translate(0 8)">${spare}</g>`};
for(const n in CHARS)new Image().src=`img/char/${n}.webp`;
const draft=sangenie;
/** 생각하는 자세(think)는 눈동자가 위쪽을 둘러본다 */
sangenie=(p="base")=>{
  if(p!="think")return PIC_("sangenie",p,draft(p));const c=CHARS["sangenie-think"];if(!c)return sangenie();
  return PIC_("sangenie",p)+`<g transform="translate(${120-c[2]} ${230-c[1]})"><g class="gaze">${[43,93].map(x=>`<circle cx="${x}" cy="75" r="11" fill="${I}"/><circle cx="${x-4}" cy="71" r="2.8" fill="#fff"/>`).join("")}</g></g>`};
/** 고르기를 기다리는 동안 머리 옆에 뜨는 생각 풍선. 발끝이 (0,0) */
const HMM=`<g fill="#fff"><circle cx="84" cy="-184" r="6"/><circle cx="100" cy="-202" r="9"/><rect x="104" y="-262" width="104" height="56" rx="28"/></g><g class="hmm" fill="${I}"><circle cx="134" cy="-234" r="6"/><circle cx="156" cy="-234" r="6"/><circle cx="178" cy="-234" r="6"/></g>`;
const tint=(p,c)=>draft(p).replaceAll("#4f7ad3",c);
const BOSS=(p="base")=>PIC_("boss",p,tint(p,"#7d86a8")+`<path d="M113 150h14l-4 10 7 24-10 10-10-10 7-24z" fill="#ff5a4d" ${S(4)}/><g ${S(4)}><circle cx="94" cy="98" r="19"/><circle cx="146" cy="98" r="19"/><path d="M113 96q7-5 14 0"/></g>`);
const THIEF=(p="base")=>{const y=p=="oops"?103:99;return PIC_("thief",p,tint(p,"#a77bd6")+`<path d="M62 92q58-26 116 0 2 24-22 30-20 2-36-10-16 12-36 10-24-6-22-30z" fill="${I}"/><g fill="#fff"><ellipse cx="94" cy="99" rx="14" ry="13"/><ellipse cx="146" cy="99" rx="14" ry="13"/></g><circle cx="${p=="oops"?94:99}" cy="${y}" r="7" fill="${I}"/><circle cx="${p=="oops"?146:151}" cy="${y}" r="7" fill="${I}"/><ellipse cx="120" cy="117" rx="14" ry="10" fill="#ffcf33"/>`)};
const GUEST=(p="base")=>PIC_("guest",p,tint(p,"#43c593"));

/** AI 챗봇: 헤드폰을 낀 둥근 말풍선 친구. 발끝이 (0,0) */
function chatbot(f="on"){
  const up=f=="joy",E=(x,dx=0,dy=0)=>`<ellipse cx="${x+dx}" cy="${-116+dy}" rx="10" ry="13" fill="${I}"/><circle cx="${x+dx+3.5}" cy="${-121+dy}" r="4" fill="#fff"/>`;
  const face={on:E(-33)+E(33)+`<path d="M-13-94q13 13 26 0" ${S(5.5)}/>`,
    joy:`<path d="M-46-112q13-17 26 0M20-112q13-17 26 0" ${S(6.5)}/><path d="M-15-97h30q-2 19-15 19t-15-19z" fill="#ff7d8a" ${S(5)}/>`,
    sad:E(-33,0,3)+E(33,0,3)+`<path d="M-48-138l17-6M48-138l-17-6M-10-86q10-9 20 0" ${S(5.5)}/><path d="M50-98q9 12 0 17-9-5 0-17z" fill="#8fd0ff" ${S(3.5)}/>`,
    dizzy:`<path d="M-43-125l17 10-17 10M43-125l-17 10 17 10" ${S(6)}/><path d="M-15-89q5-7 10 0t10 0 10 0" ${S(5.5)}/><path d="M60-152q10 13 0 19-10-6 0-19z" fill="#8fd0ff" ${S(3.5)}/>`,
    think:E(-33,5,-5)+E(33,5,-5)+`<path d="M20-142q12-8 24-1" ${S(5)}/><path d="M-7-90h14" ${S(5.5)}/>`}[f];
  const hand=m=>`<path d="${up?`M${m*80}-78q${m*28}-12 ${m*30}-42`:`M${m*82}-74q${m*22} 6 ${m*22} 26`}" stroke="${I}" stroke-width="25" stroke-linecap="round"/><path d="${up?`M${m*80}-78q${m*28}-12 ${m*30}-42`:`M${m*82}-74q${m*22} 6 ${m*22} 26`}" stroke="#fff" stroke-width="13" stroke-linecap="round"/>`;
  return `<path d="M-46-12a14 11 0 0 1 28 0v8h-28zM18-12a14 11 0 0 1 28 0v8h-28z" fill="#ffcf33" ${S(5.5)}/>${hand(-1)}${hand(1)}
<path d="M0-200c56 0 94 36 94 92 0 58-38 94-94 94s-94-36-94-94c0-56 38-92 94-92z" fill="#fff" ${S()}/><path d="M-92-124C-90-178-50-205 0-205S90-178 92-124" ${S(18)}/><path d="M-92-124C-90-178-50-205 0-205S90-178 92-124" stroke="#ffcf33" stroke-width="7" stroke-linecap="round"/><rect x="-108" y="-144" width="28" height="52" rx="14" fill="#ffcf33" ${S(5.5)}/><rect x="80" y="-144" width="28" height="52" rx="14" fill="#ffcf33" ${S(5.5)}/>
<ellipse cx="-58" cy="-92" rx="12" ry="8" fill="#ffb3bd"/><ellipse cx="58" cy="-92" rx="12" ry="8" fill="#ffb3bd"/>${face}<rect x="-25" y="-62" width="50" height="30" rx="13" fill="#43c593"/><circle cx="-11" cy="-47" r="3.6" fill="#fff"/><circle cx="0" cy="-47" r="3.6" fill="#fff"/><circle cx="11" cy="-47" r="3.6" fill="#fff"/>`;
}

/**
 * steps: {id,q,sub,hint,cards:[{v,name,art,why,fail}],intro?(next),hands?(고르는 화면을 직접 그림)}
 * 정답 카드에는 why가 없다. run(wrong,from,done)이 해 보는 장면을 그린다.
 */
function Play({G,color,steps,me,run,win,go="완성!"}){
  let design={},fix=null,before={},tries=0;
  const pick=s=>s.cards.find(c=>c.v==design[s.id]),wrong=()=>steps.find(s=>pick(s)?.why);
  const reset=()=>{tries=0;design={};before={};fix=null};
  const start=(from=0)=>{tries++;G.pips(0);const w=wrong();run({wrong:w&&pick(w),step:w?.id,from,design,done:()=>w?fail(w):(G.color(WINC),win(reset))})};
  const after=i=>{if(fix){fix=null;return start(i)}i<steps.length-1?enter(i+1):start(0)};
  const enter=i=>{const s=steps[i];G.color(color);if(s.intro&&!fix){G.pips(steps.length,i);s.intro(()=>choose(i))}else choose(i)};
  function choose(i){
    const s=steps[i];let v=null;G.color(color);G.pips(steps.length,i);G.right("");
    const label=fix?"다시 해 보기":i<steps.length-1?"다음":go;
    if(s.hands)return s.hands({label,set(v){before[s.id]=null;design[s.id]=v;after(i)}});
    const m=G.show({q:s.q,sub:s.sub,hint:s.hint,cards:s.cards.map(c=>({v:c.v,name:c.name,art:svg(120,90,c.art),note:before[s.id]==c.v?"아까 골랐어요":""})),
      art:svg(560,400,`<g id="b" class="mv" style="transform:translate(280px,364px)">${shadow(0,2,96)}<g id="look" class="nod">${me("think")}${HMM}</g></g><g id="p"></g>`)});
    m.querySelectorAll(".cards button").forEach(b=>b.onclick=()=>{
      if(v==b.dataset.v)return;const first=!v;v=design[s.id]=b.dataset.v;
      m.querySelectorAll(".cards button").forEach(o=>o.setAttribute("aria-pressed",o==b));
      if(first)$("#look",m).innerHTML=me();
      $("#b",m).style.transform="translate(150px,364px)";$("#p",m).innerHTML=bubble(pick(s).art);
      if(first){$(".act",m).innerHTML=`<button class="b k go">${label}</button>`;$(".act button",m).onclick=()=>after(i)}});
  }
  function fail(s){
    const c=pick(s),i=steps.indexOf(s);G.color(FAILC);G.pips(0);G.right("");
    const m=G.show({q:c.fail,sub:c.why,art:svg(560,400,c.scene?.()??`${shadow(150,366,96)}<g transform="translate(150 364)">${me("oops")}</g><g class="pop"><rect x="318" y="96" width="222" height="164" rx="40" fill="#fff"/><g transform="translate(339 109) scale(1.5)">${c.art}</g></g>`),act:`<button class="b k">다시 고르기</button>`});
    $(".act button",m).onclick=()=>{before[s.id]=design[s.id];fix=s.id;choose(i)}
  }
  return{enter,reset,get tries(){return tries}}
}
/** 말 한 줄과 그림 하나로 된 이야기 장면 */
const story=(G,o,next)=>{const m=G.show({act:NEXT,...o});$(".act .k",m).onclick=next;return m};

/* ---------- 흐름 설명: 카드 하나에 세 칸. 모든 그림이 같은 바닥선(y=196)에 선다 ---------- */
/** cols: [그림(180×214), 글] 셋. 왼쪽 칸부터 차례로 켜지고 아래 진행 바가 따라간다 */
const FLOW=cols=>`<div class="flow"><ol>${cols.map(([a,t])=>`<li><div>${svg(180,214,`<ellipse cx="90" cy="197" rx="62" ry="7" fill="${I}" opacity=".12"/>${a}`)}</div><span>${t}</span></li>`).join("")}</ol><i class="pg" aria-hidden="true"></i></div>`;
/** 칸 안의 말풍선. 꼬리가 아래 캐릭터를 가리킨다 */
const TELL=(x,n=17)=>`<path d="M78 58h24L90 74z" fill="#fff"/><rect x="8" y="6" width="164" height="56" rx="20" fill="#fff"/>${typeof x=="string"&&x[0]=="<"?x:x.split("|").map((t,i,l)=>T(90,34+n*.36+(i-(l.length-1)/2)*(n+5),t,n)).join("")}`;
const STAND=(g,k)=>`<g transform="translate(${90-120*k} ${196-230*k}) scale(${k})">${g}</g>`;
const CODE=`<path d="M68 23L56 34l12 11M112 23l12 11-12 11M97 20L83 48" ${S(5.5)}/>`;
const RAYS=`<path d="M90 50V30M56 58L44 42M124 58l12-16" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
const HELPER=(f,say)=>`${TELL(say)}<g transform="translate(90 196) scale(.57)">${chatbot(f)}</g>`;
