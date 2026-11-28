(function(){
"use strict";
const root=document.documentElement;
const nav=[...document.querySelectorAll(".nav-link")];
const stage=document.getElementById("toolStage");
const frame=document.getElementById("toolFrame");
const errorPanel=document.getElementById("stageError");

const tools={
 psv:{name:"Project Structure Viewer (PSV)",path:"tools/psv/index.html"},
 frc:{name:"File Reference Checker (FRC)",path:"tools/frc/index.html"},
 cf:{name:"Code Formatter (CF)",path:"tools/cf/index.html"},
 cg:{name:"Comment Generator (CG)",path:"tools/cg/index.html"},
 rg:{name:"README Generator (RG)",path:"tools/rg/index.html"}
};
function closeMenu(){document.body.classList.remove("menu-open")}
function toggleSidebar(){
 if(window.matchMedia("(max-width: 850px)").matches){document.body.classList.toggle("menu-open");}
 else{document.body.classList.toggle("sidebar-collapsed");}
}
document.getElementById("menuToggle").addEventListener("click",toggleSidebar);
document.getElementById("closeSidebar").addEventListener("click",()=>{
 if(window.matchMedia("(max-width: 850px)").matches)closeMenu();
 else document.body.classList.add("sidebar-collapsed");
});
document.getElementById("scrim").addEventListener("click",closeMenu);
function setTheme(next){root.dataset.theme=next;try{localStorage.setItem("dv-theme",next)}catch(e){}}
function toggleTheme(){setTheme(root.dataset.theme==="dark"?"light":"dark")}
try{setTheme(localStorage.getItem("dv-theme")||"light")}catch(e){setTheme("light")}
document.getElementById("sidebarThemeToggle").addEventListener("click",toggleTheme);
document.getElementById("toolSelectToggle").addEventListener("click",function(){
 const navEl=document.getElementById("toolNav"),collapsed=navEl.classList.toggle("nav-collapsed");
 this.setAttribute("aria-expanded",String(!collapsed));
});
document.getElementById("logoutButton").addEventListener("click",()=>alert("Authentication is not connected in this design-stage Hub."));
document.getElementById("settingsButton").addEventListener("click",()=>alert("Settings will be added after the Hub design is finalized."));
document.querySelectorAll(".tool-card-heading").forEach(button=>button.addEventListener("click",()=>{
 const card=button.closest(".tool-card"),open=!card.classList.contains("expanded");
 card.classList.toggle("expanded",open);button.setAttribute("aria-expanded",String(open));
 button.querySelector(".chevron").textContent=open?"⌃":"⌄";
}));
function setActive(key){nav.forEach(a=>a.classList.toggle("active",a.dataset.page===key))}
function openTool(key){
 const tool=tools[key];if(!tool)return;
 closeMenu();setActive(key);stage.classList.remove("hidden");stage.setAttribute("aria-hidden","false");
 errorPanel.classList.add("hidden");
 frame.onload=()=>{try{const doc=frame.contentDocument;if(doc&&(!doc.body||doc.body.innerText.trim()==="")){} }catch(e){}};
 frame.onerror=()=>errorPanel.classList.remove("hidden");
 frame.dataset.activeTool=key;frame.src=tool.path+"?dvhub=1";history.replaceState(null,"","#"+key);
 // A missing local file is surfaced by the iframe's browser error page; timeout-free fallback is provided by the visible stage instructions.
}
function returnHome(){
 frame.onload=null;frame.dataset.activeTool="";frame.src="about:blank";stage.classList.add("hidden");stage.setAttribute("aria-hidden","true");
 errorPanel.classList.add("hidden");setActive("home");history.replaceState(null,"","#home");closeMenu();
}
document.querySelectorAll("[data-launch]").forEach(button=>button.addEventListener("click",()=>openTool(button.dataset.launch)));
nav.forEach(link=>link.addEventListener("click",event=>{
 event.preventDefault();const key=link.dataset.page;
 if(key==="home"){returnHome();return}
 openTool(key);
}));

document.getElementById("stageErrorBack").addEventListener("click",returnHome);
window.addEventListener("hashchange",()=>{const key=location.hash.slice(1);if(tools[key]){if(stage.classList.contains("hidden")||frame.dataset.activeTool!==key)openTool(key);}else if(key==="home"||!key)returnHome();});
const initial=location.hash.slice(1);
if(tools[initial])openTool(initial);else setActive("home");
})();