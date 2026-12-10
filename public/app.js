const atlasIconDirectory = new URL("icons/", document.currentScript.src);
const threads = [
  ["Plan a workshop", "I found two rooms with enough seats. Which should I use for the draft invitation?", "The quiet studio", "The central hall"],
  ["Prepare a reading list", "The papers are grouped by topic. Who should I write the introduction for?", "First-time readers", "Specialists"],
  ["Review the prototype", "The mobile review is ready. Which part should I investigate first?", "Navigation", "Readability"]
];
const thread = document.querySelector("#thread");
function showThread(index, previous = "") {
  thread.replaceChildren();
  const status = document.createElement("span");
  status.className = "count";
  status.textContent = previous ? previous + " · agent resumed" : "3 active threads";
  const title = document.createElement("h3");
  const description = document.createElement("p");
  const choices = document.createElement("div");
  choices.className = "choices";
  function button(label, next) {
    const element = document.createElement("button");
    element.textContent = label;
    element.onclick = () => { next(); thread.querySelector("button").focus({preventScroll:true}); };
    choices.append(element);
  }
  if (index < threads.length) {
    const [name, question, ...answers] = threads[index];
    title.textContent = name;
    description.textContent = question;
    for (const answer of answers) button(answer, () => showThread(index + 1, answer));
  } else {
    title.textContent = "You’re all caught up.";
    description.textContent = "All three agents have your direction and are back at work.";
    button("Replay demo ↺", () => showThread(0));
  }
  thread.append(status, title, description, choices);
}
showThread(0);
const apps = {
  Atlas:"The control centre. Connect your services once and manage the devices and apps that use them.",
  Agora:"A planned space for people and teams.",
  Athena:"Your planning dashboard. Athena brings together projects, incoming messages and decisions.",
  Deadalus:"A planned workspace for improving artifacts.",
  Mnemo:"The searchable memory of your workspace. Find a note or see where a project left off.",
  Hestia:"Your inbox for AI work. Move between decisions while agents keep working across projects.",
  Hermes:"Your communication layer. Hermes sorts incoming mail and surfaces messages that need an answer.",
  Chronos:"A project-aware calendar, being built as the shared home for time across Atlas.",
  Lyra:"A music discovery app that learns from the tracks you save, skip and swipe.",
  Odysseus:"A browser with vertical tabs, split views and separate spaces for different areas of your life.",
  Dio:"A planned home for films, series and videos."
};
const nodes = document.querySelector("#nodes");
for (const [name, copy] of Object.entries(apps)) {
  const button = document.createElement("button");
  const icon = document.createElement("img");
  icon.src = new URL(name.toLowerCase() + ".svg", atlasIconDirectory).href;
  icon.alt = "";
  button.append(icon, name);
  button.onclick = () => {
    for (const sibling of nodes.children) sibling.setAttribute("aria-pressed", String(sibling === button));
    const title = document.createElement("h3");
    title.textContent = name;
    const body = document.createElement("p");
    body.textContent = copy;
    document.querySelector("#detail").replaceChildren(title,body);
  };
  button.id = "app-" + name.toLowerCase();
  nodes.append(button);
}
nodes.firstElementChild.click();
const form = document.querySelector("form");
if (form) form.onsubmit = async event => {
  event.preventDefault();
  const submit = form.querySelector("button");
  const notice = document.querySelector("#notice");
  submit.disabled = true;
  notice.textContent = "Saving…";
  try {
    const response = await fetch("/api/updates",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:form.email.value})});
    if (!response.ok) throw new Error();
    notice.textContent = "You’re on the list. Thank you for following Atlas.";
    form.reset();
  } catch { notice.textContent = "Your signup couldn’t be confirmed. Please try again."; }
  finally { submit.disabled = false; }
};
const canvas = document.querySelector("#stars");
const ctx = canvas.getContext("2d");
function drawSky() {
  const {width,height} = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio,2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale,scale);
  let seed = 41;
  function random() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  for (let i=0;i<320;i++) {
    const x=random()*width, y=random()*height, radius=.3+random()*.9;
    ctx.fillStyle = "rgba(227,222,230," + (.12+random()*.58) + ")";
    ctx.beginPath(); ctx.arc(x,y,radius,0,Math.PI*2); ctx.fill();
  }
}
new ResizeObserver(drawSky).observe(canvas);
