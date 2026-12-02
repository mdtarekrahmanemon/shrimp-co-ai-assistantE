(() => {
  const el = (tag, cls, text) => { const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n; };
  const launch=el("button","chat-launch","🦐 Ask Shrimp AI"); launch.type="button"; launch.setAttribute("aria-label","Open Shrimp & Co AI chat");
  const panel=el("section","chat-panel"); panel.setAttribute("aria-label","Shrimp & Co AI chat");
  const head=el("header","chat-head"); const brand=el("div","chat-brand");
  brand.append(el("div","avatar","🦐"));
  const title=el("div"); title.append(el("strong",null,"Shrimp & Co. Assistant"),el("small",null,"Menu help · London branches"));
  brand.append(title); const close=el("button","close-chat","×"); close.type="button"; close.setAttribute("aria-label","Close chat"); head.append(brand,close);
  const body=el("div","chat-body"); body.setAttribute("role","log"); body.setAttribute("aria-live","polite");
  const quick=el("div","quick-prompts");
  ["Best for two?","Sauces & spice","London locations","Menu & prices"].forEach(t=>{const b=el("button",null,t);b.type="button";b.addEventListener("click",()=>send(t));quick.append(b);});
  const form=el("form","chat-form"); const input=el("input"); input.placeholder="Ask about menu, sauces, locations…"; input.maxLength=2000; input.autocomplete="off"; input.setAttribute("aria-label","Message"); const sendBtn=el("button",null,"➤"); sendBtn.type="submit";sendBtn.setAttribute("aria-label","Send message");form.append(input,sendBtn);
  const status=el("div","chat-status","Demo assistant · Menu details may change. Check official menu.");
  panel.append(head,body,quick,form,status); document.body.append(launch,panel);
  let history=[];
  const addBubble=(text,who)=>{const b=el("div","bubble "+who);b.textContent=text;body.append(b);body.scrollTop=body.scrollHeight;return b;};
  const addBotLinks=(bubble)=>{const links=[["Menu","https://shrimpnco.com/menu"],["Book a table","https://shrimpnco.com/book"],["London locations","https://shrimpnco.com/locations/london"]];const wrap=el("div");wrap.style.display="flex";wrap.style.flexWrap="wrap";wrap.style.gap="8px";wrap.style.marginTop="6px";links.forEach(([label,url])=>{const a=el("a","link-chip",label+" ↗");a.href=url;a.target="_blank";a.rel="noopener noreferrer";wrap.append(a);});bubble.append(wrap);};
  const welcome=addBubble("Ahoy! 👋 Welcome to Shrimp & Co. I'm your dining assistant. Ask me about seafood boils, shrimp portions, sauces, spice levels, sharing platters, menu prices or our London branches. What are you craving?", "bot");addBotLinks(welcome);
  const toggle=(open)=>{panel.classList.toggle("open",open);if(open)input.focus();};launch.addEventListener("click",()=>toggle(true));close.addEventListener("click",()=>toggle(false));
  async function send(text){
    const message=(text||input.value).trim();if(!message)return;
    input.value="";quick.style.display="none";addBubble(message,"user");history.push({role:"user",content:message});
    const typing=addBubble("Thinking…","bot");typing.classList.add("typing");sendBtn.disabled=true;
    try{
      const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history})});
      const data=await response.json();typing.remove();
      if(!response.ok)throw new Error(data.error||"Request failed");
      const reply=String(data.reply||"Sorry, I didn't get a response.").slice(0,5000);history.push({role:"assistant",content:reply});
      const b=addBubble(reply,"bot");addBotLinks(b);
    }catch(err){typing.remove();addBubble(err.message||"Sorry, something went wrong. Try again.","bot");}
    finally{sendBtn.disabled=false;input.focus();}
  }
  form.addEventListener("submit",e=>{e.preventDefault();send();});
  document.getElementById("open-chat")?.addEventListener("click",()=>toggle(true));
})();