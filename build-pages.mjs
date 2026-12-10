import {cp,readFile,writeFile} from "node:fs/promises";

await cp("public","dist",{recursive:true});
const signup = process.env.ATLAS_SIGNUP_URL;
const target = signup ? new URL(signup) : new URL("https://github.com/fburgerdev");
if(target.protocol !== "https:") throw Error("Use an HTTPS signup URL.");
const cta = signup ? "Get Atlas updates" : "Follow Florian on GitHub";
const page = (await readFile("dist/index.html","utf8"))
  .replace("Leave your email for updates as the project grows.", signup ? "Join the mailing list for project updates." : "Follow my work as Atlas grows.")
  .replace(/<form>[\s\S]*?<\/form>/,'<div><a class="gold" href="'+target.href.replaceAll("&","&amp;")+'">'+cta+' ↗</a></div>')
  .replace("Get updates ↗",signup ? "Get updates ↗" : "Follow the build ↗");
await writeFile("dist/index.html",page);
await writeFile("index.html", page.replaceAll('="./', '="./public/'));
