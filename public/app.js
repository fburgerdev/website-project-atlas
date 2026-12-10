const atlasIconDirectory = new URL("icons/", document.currentScript.src);
const thread = document.querySelector("#thread");
const meetingNote = document.querySelector("#meeting-note");
const saveNote = thread.querySelector('[data-next="debrief"]');
meetingNote.addEventListener("input", () => {
  saveNote.disabled = !meetingNote.value.trim();
});
thread.addEventListener("click", event => {
  const button = event.target.closest("button[data-next]");
  if (!button) return;
  const next = button.dataset.next;
  if (next === "return") {
    document.querySelector("#room-answer").textContent =
      "Your agent has added the " + button.textContent.toLowerCase() + ". Your meeting is still pinned.";
  }
  if (next === "debrief") document.querySelector("#saved-note").textContent = meetingNote.value.trim();
  if (next === "brief") {
    meetingNote.value = meetingNote.defaultValue;
    saveNote.disabled = false;
  }
  for (const pane of thread.querySelectorAll("[data-scene]")) pane.hidden = pane.dataset.scene !== next;
  thread.querySelector("[data-scene]:not([hidden]) h3").focus({preventScroll:true});
});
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
