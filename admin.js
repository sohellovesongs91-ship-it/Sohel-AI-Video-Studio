(() => {
 const $=id=>document.getElementById(id),usageKey="sohel_demo_exports",limitKey="sohel_demo_limit";
 const limit=()=>Number(localStorage.getItem(limitKey)||window.SOHEL_CONFIG?.freeExportLimit||3);
 function render(){$("used").textContent=localStorage.getItem(usageKey)||"0";$("limit").textContent=limit();$("freeLimit").value=limit();}
 $("save").addEventListener("click",()=>{const n=Number($("freeLimit").value);if(!Number.isInteger(n)||n<0||n>100){$("adminStatus").textContent="0 से 100 के बीच पूरी संख्या डालें।";return;}localStorage.setItem(limitKey,String(n));$("adminStatus").textContent="Demo limit इस ब्राउज़र में सेव हो गई।";render();});
 $("reset").addEventListener("click",()=>{localStorage.removeItem(usageKey);$("adminStatus").textContent="इस डिवाइस का demo usage reset हो गया।";render();});
 render();
})();