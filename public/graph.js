(() => {
  const iconDirectory = new URL("icons/", document.currentScript.src);
  const svg = document.querySelector("#constellation");
  const groups = [
    {name:"Knowledge & planning", color:"#bdabeb", apps:[["Mnemo",102,100],["Athena",211,102],["Chronos",157,191]]},
    {name:"People & communication", color:"#80cac2", apps:[["Hermes",393,130],["Agora",496,132]]},
    {name:"Work & creation", color:"#d0af89", apps:[["Hestia",108,370],["Deadalus",219,388],["Odysseus",157,470]]},
    {name:"Entertainment", color:"#a8bbdf", apps:[["Dio",400,415],["Lyra",506,426]]}
  ];
  function element(tag, attributes, parent) {
    const node = document.createElementNS("http://www.w3.org/2000/svg",tag);
    for (const [key,value] of Object.entries(attributes)) node.setAttribute(key,value);
    parent.append(node);
    return node;
  }
  const regions = element("g",{},svg);
  const links = element("g",{},svg);
  const stars = element("g",{},svg);
  const nodes = [];
  function star([name,x,y]) {
    const hub = name === "Atlas";
    const size = hub ? 66 : 36;
    const node = element("g",{class:"app-node",tabindex:0,role:"link","aria-label":name === "Hestia" ? "Try the Hestia demo" : "Explore " + name},stars);
    element("image",{href:new URL(name.toLowerCase()+".svg",iconDirectory).href,x:-size/2,y:-size/2,width:size,height:size},node);
    element("text",{y:size/2+17},node).textContent=name;
    const model = {name,x,y,homeX:x,homeY:y,vx:0,vy:0,node};
    nodes.push(model);
    return model;
  }
  const atlas = star(["Atlas",300,279]);
  for (const group of groups) {
    group.members = group.apps.map(star);
    group.region = element("rect",{class:"boundary",rx:36,stroke:group.color,fill:group.color},regions);
    group.label = element("text",{class:"group-name",style:"fill:"+group.color},regions);
    group.label.textContent = group.name;
  }
  const edges = [];
  function connect(a,b,description) {
    const line = element("line",{class:"edge"},links);
    element("title",{},line).textContent=description;
    edges.push({a,b,line,length:Math.hypot(b.x-a.x,b.y-a.y)});
  }
  for(const node of nodes.slice(1)) connect(atlas,node,"Atlas family");
  const connections = [
    ["Hermes","Athena","Message feed"],["Hestia","Athena","Decisions and answers"],
    ["Mnemo","Athena","Project graph"],["Mnemo","Hestia","Workspace context"],
    ["Hermes","Hestia","Messages needing replies"],
    ["Hermes","Chronos","Future possibility · invitations becoming calendar entries"],
    ["Hestia","Chronos","Future possibility · scheduling from a thread"],
    ["Agora","Hermes","Future possibility · conversations linked to people"],
    ["Deadalus","Hestia","Future possibility · revising a thread’s artifacts"]
  ];
  for (const [a,b,label] of connections) connect(nodes.find(n=>n.name===a),nodes.find(n=>n.name===b),label);

  let drag = null;
  let wake = 0;
  let time = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function step() {
    time += 1/60;
    for (const {a,b,length} of edges) {
      const dx=b.x-a.x, dy=b.y-a.y;
      const distance=Math.max(1,Math.hypot(dx,dy));
      const force=.013*(distance-length)/distance;
      a.vx+=dx*force; a.vy+=dy*force; b.vx-=dx*force; b.vy-=dy*force;
    }
    for (let i=0;i<nodes.length;i++) {
      const a=nodes[i];
      for(const b of nodes.slice(i+1)) {
        const dx=b.x-a.x, dy=b.y-a.y, distance=Math.max(.1,Math.hypot(dx,dy));
        const repel=Math.max(0,82-distance)*.055/distance;
        a.vx-=dx*repel; a.vy-=dy*repel; b.vx+=dx*repel; b.vy+=dy*repel;
      }
      if(drag?.model === a) { a.vx=0; a.vy=0; continue; }
      const drift=reduced.matches ? 0 : 1;
      const tether=a===atlas ? .03 : .009;
      a.vx=(a.vx+(a.homeX-a.x)*tether+drift*.14*Math.sin(time*.67+i*2.7))*.88;
      a.vy=(a.vy+(a.homeY-a.y)*tether+drift*.12*Math.cos(time*.55+i*1.6))*.88;
      a.x=Math.max(62,Math.min(538,a.x+a.vx));
      a.y=Math.max(70,Math.min(484,a.y+a.vy));
    }
  }
  function paint() {
    for(const n of nodes) n.node.setAttribute("transform","translate("+n.x+" "+n.y+")");
    for(const {a,b,line} of edges) {
      for(const [key,value] of Object.entries({x1:a.x,y1:a.y,x2:b.x,y2:b.y})) line.setAttribute(key,value);
    }
    for(const g of groups) {
      const xs=g.members.map(n=>n.x), ys=g.members.map(n=>n.y);
      const left=Math.min(...xs)-50, top=Math.min(...ys)-39;
      const width=Math.max(...xs)+50-left, height=Math.max(...ys)+50-top;
      for(const [key,value] of Object.entries({x:left,y:top,width,height})) g.region.setAttribute(key,value);
      g.label.setAttribute("x",left+width/2);
      g.label.setAttribute("y",top-7);
    }
  }
  function openApp(model) {
    if(model.name==="Hestia"){location.hash="hestia"; return;}
    const button=document.getElementById("app-"+model.name.toLowerCase());
    button.click(); location.hash="apps"; button.focus({preventScroll:true});
  }
  function point(event) {
    return new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  for(const model of nodes) {
    const node=model.node;
    node.onkeydown=e=>{if(e.key==="Enter" || e.key===" "){e.preventDefault();openApp(model);}};
    node.onpointerdown=e=>{
      if(drag || e.button!==0) return;
      e.preventDefault();
      const start=point(e);
      drag={model,id:e.pointerId,start,offsetX:model.x-start.x,offsetY:model.y-start.y,moved:false};
      node.setPointerCapture(e.pointerId);
    };
    node.onpointermove=e=>{
      if(drag?.model!==model || drag.id!==e.pointerId) return;
      const p=point(e);
      if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>5) drag.moved=true;
      model.x=Math.max(62,Math.min(538,p.x+drag.offsetX));
      model.y=Math.max(70,Math.min(484,p.y+drag.offsetY));
      wake=240;
      paint();
    };
    node.onpointerup=e=>{
      if(drag?.id!==e.pointerId) return;
      const activate=!drag.moved;
      drag=null; wake=240;
      if(activate) openApp(model);
    };
    node.onlostpointercapture=node.onpointercancel=e=>{if(drag?.id===e.pointerId){drag=null;wake=240;}};
  }
  let last=0, accumulator=0, visible=true;
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;}).observe(svg);
  function frame(now) {
    accumulator+=Math.min(48,now-last); last=now;
    if(visible && (!reduced.matches || drag || wake>0)) {
      while(accumulator>=1000/60){step();accumulator-=1000/60;}
      paint(); wake=Math.max(0,wake-1);
    } else accumulator=0;
    requestAnimationFrame(frame);
  }
  paint();
  requestAnimationFrame(frame);
})();
