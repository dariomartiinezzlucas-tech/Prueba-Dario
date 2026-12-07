const $ = s => document.querySelector(s);
const today = new Date(); let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1); let selectedDate = today.toISOString().slice(0,10);
let allArticles = [];
const dateFmt = new Intl.DateTimeFormat("es-ES",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
$("#today").textContent = dateFmt.format(today);
$("#year").textContent = today.getFullYear();
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function formatDate(s){const d=new Date(s);return isNaN(d)? "Fecha no disponible":new Intl.DateTimeFormat("es-ES",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}).format(d);}
function renderCalendar(){
 const y=shownMonth.getFullYear(),m=shownMonth.getMonth(); $("#monthLabel").textContent=new Intl.DateTimeFormat("es-ES",{month:"long",year:"numeric"}).format(shownMonth);
 const first=(new Date(y,m,1).getDay()+6)%7, count=new Date(y,m+1,0).getDate(); let html="";
 for(let i=0;i<first;i++) html+="<span></span>";
 for(let d=1;d<=count;d++){const key=`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;html+=`<button data-date="${key}" class="${key===selectedDate?"selected":""}">${d}</button>`;}
 $("#days").innerHTML=html;
 $("#days").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{selectedDate=b.dataset.date;renderCalendar();loadNews(selectedDate);}));
}
$("#prevMonth").onclick=()=>{shownMonth.setMonth(shownMonth.getMonth()-1);renderCalendar();};
$("#nextMonth").onclick=()=>{shownMonth.setMonth(shownMonth.getMonth()+1);renderCalendar();};
function newsCard(a){return `<article class="news-item"><span class="tag">${esc(a.category||"ACTUALIDAD")}</span><h3><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a></h3><p>${esc(a.summary||"Consulta la información completa en el medio de origen.")}</p><span class="source">${esc(a.source||"Fuente")} · ${formatDate(a.published)}</span></article>`;}
async function loadNews(date){
 try{
  const r=await fetch(`/api/news?date=${encodeURIComponent(date)}`);const data=await r.json();allArticles=data.articles||[];
  $("#newsList").innerHTML=allArticles.length?allArticles.slice(0,12).map(newsCard).join(""):`<div class="empty">No hay noticias archivadas para esta fecha. Prueba otro día o vuelve más tarde.</div>`;
  const recent=[...allArticles].sort((a,b)=>new Date(b.published)-new Date(a.published));
  $("#moreNews").innerHTML=recent.slice(4,10).map(a=>`<article class="story-card"><span class="tag">${esc(a.category||"ACTUALIDAD")}</span><h3><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a></h3><p>${esc(a.summary||"")}</p><span class="source">${esc(a.source||"")} · ${formatDate(a.published)}</span></article>`).join("");
  $("#popular").innerHTML=recent.slice(0,5).map(a=>`<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a></li>`).join("")||"<li>Las noticias más leídas aparecerán aquí.</li>";
  if(recent[0]){$("#breakingText").textContent=recent[0].title;$("#lead .tag").textContent=recent[0].category||"PORTADA";$("#lead h1").textContent=recent[0].title;$("#lead p").textContent=recent[0].summary||"Lee la información completa en el medio de origen.";$("#lead .meta").textContent=`${recent[0].source} · ${formatDate(recent[0].published)}`;$("#lead").onclick=()=>window.open(recent[0].url,"_blank","noopener");$("#lead").style.cursor="pointer";}
 }catch(e){$("#newsList").innerHTML='<div class="empty">No se ha podido conectar con el servidor de noticias. Comprueba que el servicio está iniciado.</div>';}
}
$("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();alert("La suscripción estará disponible cuando se conecte un servicio de newsletter.");});
renderCalendar();loadNews(selectedDate);
