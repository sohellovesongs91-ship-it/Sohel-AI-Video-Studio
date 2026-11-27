(() => {
  const $ = id => document.getElementById(id);
  const imageInput=$("imageInput"), audioInput=$("audioInput"), canvas=$("previewCanvas"), ctx=canvas.getContext("2d");
  const images=[]; let audioUrl=null, audioElement=null, busy=false;
  const limit=Number(window.SOHEL_CONFIG?.freeExportLimit || 3);
  const usageKey="sohel_demo_exports";
  const used=()=>Number(localStorage.getItem(usageKey)||0);
  const updateCredits=()=>{$("creditsText").textContent=`Free demo: ${Math.max(0,limit-used())} exports बाकी`;};
  $("year").textContent=new Date().getFullYear(); updateCredits();

  function draw(index=0){
    const w=canvas.width,h=canvas.height; ctx.fillStyle="#10152a";ctx.fillRect(0,0,w,h);
    if(!images.length){$("emptyPreview").hidden=false;return;}
    $("emptyPreview").hidden=true;
    const img=images[index%images.length]; const scale=Math.max(w/img.width,h/img.height);
    const sw=w/scale,sh=h/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;
    ctx.drawImage(img,sx,sy,sw,sh,0,0,w,h);
    const caption=$("captionInput").value.trim();
    if(caption){
      ctx.fillStyle="rgba(0,0,0,.48)";ctx.fillRect(0,h*.78,w,h*.22);
      ctx.fillStyle="#fff";ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.font=`bold ${Math.round(w*.045)}px sans-serif`;
      const words=caption.split(/\s+/);let line="",lines=[];
      for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>w*.86&&line){lines.push(line);line=word}else line=test;}
      if(line)lines.push(line);lines.slice(0,3).forEach((l,i)=>ctx.fillText(l,w/2,h*.84+i*w*.06));
    }
  }
  imageInput.addEventListener("change",()=>{
    images.length=0;
    const chosen=[...imageInput.files].slice(0,12);
    chosen.forEach(file=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{images.push(img);draw();};img.src=url;});
    $("imageNames").textContent=chosen.length?chosen.map(f=>f.name).join(" · "):"अभी कोई फोटो नहीं चुनी गई।";
    $("status").textContent=chosen.length?`${chosen.length} फोटो चुनी गईं।`:"फोटो चुनें।";
  });
  audioInput.addEventListener("change",()=>{
    if(audioUrl)URL.revokeObjectURL(audioUrl);
    const file=audioInput.files[0]; if(!file)return;
    audioUrl=URL.createObjectURL(file);$("audioPreview").src=audioUrl;$("audioPreview").hidden=false;
  });
  $("previewBtn").addEventListener("click",()=>draw());
  $("captionInput").addEventListener("input",()=>draw());

  function wait(ms){return new Promise(r=>setTimeout(r,ms));}
  $("exportBtn").addEventListener("click",async()=>{
    if(busy)return;
    if(!images.length){$("status").textContent="पहले कम से कम एक फोटो चुनें।";return;}
    if(used()>=limit){$("status").textContent="इस डेमो के 3 फ्री एक्सपोर्ट पूरे हो गए। वास्तविक प्लान के लिए backend और payment setup चाहिए।";return;}
    if(!("MediaRecorder" in window) || !canvas.captureStream){$("status").textContent="इस ब्राउज़र में वीडियो रिकॉर्डिंग सपोर्ट उपलब्ध नहीं है। Chrome के नए संस्करण में कोशिश करें।";return;}
    busy=true;$("exportBtn").disabled=true;
    try{
      const size=Number($("sizeInput").value);canvas.width=size===1080?1080:720;canvas.height=size===1080?1920:1280;
      const stream=canvas.captureStream(25);let audioCtx=null,source=null;
      if(audioInput.files[0]){
        audioElement=new Audio(audioUrl);audioElement.loop=true;audioElement.crossOrigin="anonymous";
        audioCtx=new(window.AudioContext||window.webkitAudioContext)();
        source=audioCtx.createMediaElementSource(audioElement);
        const dest=audioCtx.createMediaStreamDestination();source.connect(dest);source.connect(audioCtx.destination);
        dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));await audioCtx.resume();await audioElement.play();
      }
      const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";
      const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4500000});const chunks=[];
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      const stopped=new Promise(resolve=>recorder.onstop=resolve);recorder.start();
      const duration=Number($("durationInput").value)*1000;
      for(let i=0;i<images.length;i++){draw(i);$("status").textContent=`वीडियो बनाया जा रहा है: ${i+1}/${images.length}`;await wait(duration);}
      recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
      if(audioElement){audioElement.pause();audioElement=null;}if(audioCtx)await audioCtx.close();
      const blob=new Blob(chunks,{type:"video/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download="sohel-ai-video.webm";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
      localStorage.setItem(usageKey,String(used()+1));updateCredits();$("status").textContent="वीडियो डाउनलोड शुरू हो गया। यह WebM स्लाइडशो एक्सपोर्ट है।";
    }catch(err){$("status").textContent="वीडियो नहीं बन पाया: "+(err.message||"ब्राउज़र त्रुटि");}
    finally{busy=false;$("exportBtn").disabled=false;}
  });
  draw();
})();