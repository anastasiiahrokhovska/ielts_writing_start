function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function norm(s){return String(s).toLowerCase().replace(/[’`]/g,"'").replace(/[£%]/g,"").replace(/[.?!,]+$/,"").replace(/\s+/g," ").trim()}
function same(a,b){a=norm(a);b=norm(b);return a===b||a.replace(/[ \-]/g,"")===b.replace(/[ \-]/g,"")}
var RATE=0.9,VOICES=[];
function loadV(){try{VOICES=window.speechSynthesis.getVoices().filter(function(v){return /^en/i.test(v.lang)})}catch(e){}}
try{loadV();window.speechSynthesis.onvoiceschanged=loadV}catch(e){}
function speak(lines){
  if(!("speechSynthesis" in window))return false;
  try{
    window.speechSynthesis.cancel();
    var gb=VOICES.filter(function(v){return /en[-_]GB/i.test(v.lang)}),pool=gb.length?gb:VOICES;
    (Array.isArray(lines)?lines:[lines]).forEach(function(l){
      var m=/^([AB]):\s*(.*)$/.exec(l),txt=m?m[2]:l,isB=m&&m[1]==="B";
      (txt.match(/[^.?!]+[.?!]*/g)||[txt]).forEach(function(part){
        if(!part.trim())return;
        var u=new SpeechSynthesisUtterance(part.trim());u.lang="en-GB";u.rate=RATE;u.pitch=isB?1.3:1;
        if(pool.length)u.voice=pool[(isB&&pool.length>1)?1:0];
        window.speechSynthesis.speak(u);
      });
    });
    return true;
  }catch(e){return false}
}
function stopSpeak(){try{window.speechSynthesis.cancel()}catch(e){}}
function playBtn(lines,label,cls){var b=el("button",cls||"play","▶ "+(label||"Play"));b.type="button";b.onclick=function(){if(!speak(lines))b.textContent="No audio here. Open the transcript."};return b}
function transcript(lines){var d=el("details","tr");d.appendChild(el("summary",null,"Show transcript"));d.appendChild(el("p",null,(Array.isArray(lines)?lines:[lines]).map(function(l){return l.replace(/^([AB]):/,"<b>$1:</b>")}).join("<br>")));return d}

function fmtT(s){var m=Math.floor(s/60),x=s%60;return (m<10?"0":"")+m+":"+(x<10?"0":"")+x}
function timerBar(sec,label,onEnd,onStart){
  var w=el("div","abar"),b=el("button","play","▶ Start "+fmtT(sec)),st=el("button",null,"Stop"),p=el("span","pill",fmtT(sec)),iv=null,left=sec;
  b.type="button";st.type="button";
  b.onclick=function(){clearInterval(iv);left=sec;p.textContent=fmtT(left);p.classList.remove("over");if(onStart)onStart();
    iv=setInterval(function(){left--;p.textContent=left>0?fmtT(left):"Time is up";if(left<=0){clearInterval(iv);p.classList.add("over");if(onEnd)onEnd()}},1000)};
  st.onclick=function(){clearInterval(iv)};
  w.appendChild(b);w.appendChild(st);w.appendChild(p);if(label)w.appendChild(el("span","small mute",label));return w}
function countWords(t){var m=String(t).trim().match(/\S+/g);return m?m.length:0}
function boot(EX,prefix){
  var wrap=document.getElementById("exwrap");
  if(wrap)EX.forEach(function(ex,xi){
    var c=el("div","card exr"),right=0,sc=el("span","score","");
    var h=el("h3",null,ex.t);c.appendChild(h);c.appendChild(el("p","mute small",ex.d));
    if(ex.k!=="rv")h.appendChild(sc);
    function upd(){sc.textContent=right+" / "+ex.q.length}
    if(ex.a){var bar=el("div","abar");bar.appendChild(playBtn(ex.a,"Play the recording"));var st=el("button",null,"■ Stop");st.type="button";st.onclick=stopSpeak;bar.appendChild(st);c.appendChild(bar);c.appendChild(transcript(ex.a))}
    if(ex.timer)c.appendChild(timerBar(ex.timer,"Real test time for this task"));
    if(ex.pre)c.appendChild(el("div","pre",ex.pre));
    if(ex.full){var fd=el("details","tr");fd.appendChild(el("summary",null,"Show the complete passage (after you finish)"));fd.appendChild(el("p",null,ex.full));c.appendChild(fd)}
    ex.q.forEach(function(q,i){
      var d=el("div","q");d.appendChild(el("span","n",(i+1)+"."));d.appendChild(el("span",null,q[0]));
      var au=ex.k==="mc"?q[4]:q[2];
      if(au){d.appendChild(playBtn(au,"Listen","play mini"));}
      if(ex.k==="mc"){
        var o=el("div","opts"),fb=el("div","fb",""),locked=false;
        q[1].forEach(function(txt,j){var b=el("button",null,txt);b.type="button";b.onclick=function(){
          if(locked)return;locked=true;
          if(j===q[2]){b.className="ok";b.textContent="✓ "+txt;right++}else{b.className="no";b.textContent="✗ "+txt;o.children[q[2]].className="ok"}
          fb.textContent=q[3]+(au?"  ·  Script: "+au:"");upd()};o.appendChild(b)});
        d.appendChild(o);d.appendChild(fb);upd();
      }else if(ex.k==="in"){
        var bx=el("div"),inp=el("input");inp.type="text";inp.id="ex"+xi+"q"+i;inp.setAttribute("aria-label","Answer "+(i+1));inp.autocomplete="off";inp.spellcheck=false;
        var fb2=el("span","fb","");bx.appendChild(inp);bx.appendChild(fb2);d.appendChild(bx);q.inp=inp;q.fb=fb2;
      }else{
        var ta=el("input");ta.type="text";ta.id="ex"+xi+"q"+i;ta.style.width="100%";ta.setAttribute("aria-label","Your answer "+(i+1));ta.placeholder="Your answer";
        var bb=el("button",null,"Show answer"),an=el("div","ans",q[1]);an.hidden=true;bb.type="button";bb.style.marginTop="8px";
        bb.onclick=(function(an,bb){return function(){an.hidden=!an.hidden;bb.textContent=an.hidden?"Show answer":"Hide answer"}})(an,bb);
        var w=el("div");w.style.marginTop="7px";w.appendChild(ta);d.appendChild(w);d.appendChild(bb);d.appendChild(an);
      }
      c.appendChild(d);
    });
    if(ex.k==="in"){
      var chk=el("button","primary","Check");chk.type="button";chk.style.marginTop="10px";
      chk.onclick=function(){right=0;ex.q.forEach(function(q){
        var ok=q[1].some(function(a){return same(a,q.inp.value)});
        q.inp.className=ok?"ok":"no";q.fb.textContent=ok?"✓":"✗ "+q[1][0];if(ok)right++});upd()};
      c.appendChild(chk);upd();
    }
    wrap.appendChild(c);
  });
  Array.prototype.forEach.call(document.querySelectorAll(".tog[data-target]"),function(t){
    var target=document.getElementById(t.dataset.target),why=t.dataset.why?document.getElementById(t.dataset.why):null;
    t.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
      var on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);target.classList.toggle("s-"+b.dataset.k,on);
      if(why){var w=why.querySelector("[data-k="+b.dataset.k+"]");if(w)w.classList.toggle("on",on)}});
  });
  Array.prototype.forEach.call(document.querySelectorAll(".sheet textarea"),function(t){t.value=store(prefix+t.id)||"";t.addEventListener("input",function(){store(prefix+t.id,t.value)})});
  Array.prototype.forEach.call(document.querySelectorAll("#hw input"),function(cb,i){cb.checked=store(prefix+"hw"+i)==="1";cb.addEventListener("change",function(){store(prefix+"hw"+i,cb.checked?"1":"0")})});
  Array.prototype.forEach.call(document.querySelectorAll("[data-rate]"),function(b){b.addEventListener("click",function(){RATE=parseFloat(b.dataset.rate);
    Array.prototype.forEach.call(document.querySelectorAll("[data-rate]"),function(x){x.setAttribute("aria-pressed",x===b)})})});
}
