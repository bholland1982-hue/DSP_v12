
'use strict';
const VERSION='DSP_COMMAND_v1.33_EVENT_SALES_STATS';
const DB='dspcommand_v29_owner_dashboard';
const sales=['Brian','Bobby','Steven','John','Maddy','Kris'];
const sections=['Dashboard','Weekly Booking','Schedule','Payroll','Expenses','Reports','Search','Backup'];
const blank={bookings:[],events:[],payroll:[],expenses:[]};
let currentSection='Dashboard', scheduleView='list', dashboardScheduleWeekStart=null, data=loadData();
function $(id){return document.getElementById(id)}
function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function money(v){return '$'+Number(v||0).toLocaleString(undefined,{maximumFractionDigits:0})}
function pct(v){return Number(v||0).toFixed(1)+'%'}
function num(v){return Number(v||0)}
function monthOf(d){return String(d||'').slice(0,7)}
function yearOf(d){return String(d||'').slice(0,4)}
function todayMonth(){return new Date().toISOString().slice(0,7)}
function loadData(){try{const old=localStorage.getItem(DB); if(old)return {...blank,...JSON.parse(old)}}catch(e){} return JSON.parse(JSON.stringify(blank))}
function saveData(){localStorage.setItem(DB,JSON.stringify(data)); localStorage.setItem(DB+'_autosave',JSON.stringify({version:VERSION,savedAt:new Date().toISOString(),data})); updateStorageStatus(); return true}
function nav(){ $('nav').innerHTML=sections.map(s=>`<button id="nav_${esc(s)}" onclick="show('${esc(s)}')">${esc(s)}</button>`).join('')}
function show(s){currentSection=s; document.querySelectorAll('.section').forEach(x=>x.classList.remove('active')); $(s)?.classList.add('active'); document.querySelectorAll('.nav button').forEach(x=>x.classList.remove('active')); $('nav_'+s)?.classList.add('active'); $('title').textContent=s; if(s==='Schedule'){renderSchedule();renderCalendar()} if(s==='Reports')renderReports()}
function opt(list){return list.map(x=>`<option>${esc(x)}</option>`).join('')}
function fieldHTML(f){const extra=f.checked?'checked':''; return `<div><label>${esc(f.label)}</label>${f.type==='textarea'?`<textarea name="${esc(f.name)}"></textarea>`:f.type==='select'?`<select name="${esc(f.name)}">${opt(f.options)}</select>`:f.type==='checkbox'?`<input name="${esc(f.name)}" type="checkbox" ${extra}>`:`<input name="${esc(f.name)}" type="${f.type||'text'}" ${f.step?`step="${f.step}"`:''}>`}</div>`}
function formObject(form,existing){const o={id:existing?.id??Date.now()+Math.floor(Math.random()*100000),createdAt:existing?.createdAt??new Date().toISOString()}; new FormData(form).forEach((v,k)=>o[k]=v); form.querySelectorAll('input[type=checkbox]').forEach(x=>o[x.name]=x.checked); return {...(existing||{}),...o,updatedAt:existing?new Date().toISOString():existing?.updatedAt}}
function clearEditMode(form){form.dataset.editId=''; form.querySelectorAll('.editCancel').forEach(x=>x.remove()); const btn=form.querySelector('button[type=submit]'); if(btn)btn.textContent='Save'}
function buildForm(id,fields,store){const form=$(id); form.innerHTML=fields.map(fieldHTML).join('')+`<div><button class="primary" type="submit">Save</button><span id="${id}_msg" class="msg"></span></div>`; form.onsubmit=e=>{e.preventDefault(); const editId=form.dataset.editId; const existing=editId?data[store].find(x=>String(x.id)===String(editId)):null; const o=formObject(form,existing); if(existing){data[store]=data[store].map(x=>String(x.id)===String(editId)?o:x)}else{data[store].push(o)} saveData(); form.reset(); if(id==='expenseForm') form.querySelector('[name=recurring]').checked=false; clearEditMode(form); renderAll(); $(''+id+'_msg').textContent=existing?' Updated ✓':' Saved ✓'; setTimeout(()=>$(''+id+'_msg').textContent='',2500)}}
function storeMeta(store){return {bookings:{form:'bookingForm',section:'Weekly Booking'},events:{form:'eventForm',section:'Schedule'},payroll:{form:'payrollForm',section:'Payroll'},expenses:{form:'expenseForm',section:'Expenses'}}[store]}
function editRecord(store,id){const meta=storeMeta(store), rec=(data[store]||[]).find(x=>String(x.id)===String(id)); if(!meta||!rec)return; show(meta.section); const form=$(meta.form); Object.keys(rec).forEach(k=>{const el=form.querySelector(`[name="${k}"]`); if(!el)return; if(el.type==='checkbox')el.checked=!!rec[k]; else el.value=rec[k]??''}); form.dataset.editId=rec.id; const btn=form.querySelector('button[type=submit]'); if(btn)btn.textContent='Update'; if(!form.querySelector('.editCancel')){const c=document.createElement('button'); c.type='button'; c.className='secondary editCancel'; c.textContent='Cancel Edit'; c.onclick=()=>{form.reset(); if(meta.form==='expenseForm') form.querySelector('[name=recurring]').checked=false; clearEditMode(form)}; btn.insertAdjacentElement('afterend',c)} window.scrollTo({top:0,behavior:'smooth'})}
const bookingFields=[{label:'Week Of',name:'weekOf',type:'date'},{label:'Event Date',name:'date',type:'date'},{label:'Salesperson',name:'salesperson',type:'select',options:sales},{label:'Customer / Event',name:'client'},{label:'Venue',name:'venue'},{label:'Contract Amount',name:'amount',type:'number'},{label:'Commission %',name:'commissionPct',type:'number'},{label:'Job Type',name:'jobType',type:'select',options:['Wedding','Corporate','Mitzvah','Social','Other']},{label:'Notes',name:'notes',type:'textarea'}];
const eventFields=[{label:'Week Of',name:'weekOf',type:'date'},{label:'Event Date',name:'date',type:'date'},{label:'Customer / Event',name:'client'},{label:'Venue',name:'venue'},{label:'Salesperson',name:'salesperson',type:'select',options:sales},{label:'Contract Value',name:'amount',type:'number'},{label:'Access Time',name:'access',type:'time'},{label:'Photo Time',name:'setup',type:'time'},{label:'Invite Time',name:'eventTime',type:'time'},{label:'Strip Time',name:'strip',type:'time'},{label:'Status',name:'status',type:'select',options:['Scheduled','In Progress','Completed','Cancelled']},{label:'Notes / Logistics',name:'notes',type:'textarea'}];
const payrollFields=[{label:'Week Ending',name:'weekEnding',type:'date'},{label:'Payroll Amount',name:'amount',type:'number'},{label:'Category',name:'category',type:'select',options:['Total Payroll','Install Payroll','Office Payroll','Sales Commission','Payroll Taxes']},{label:'Notes',name:'notes',type:'textarea'}];
const expenseFields=[{label:'Date',name:'date',type:'date'},{label:'Category',name:'category',type:'select',options:['Rent','Utilities','Insurance','Internet / Phone','Software Subscriptions','Office Expenses','Materials','Equipment','Vehicle Expense','Fuel','Repairs & Maintenance','Permits & Fees','Subcontractors','Advertising','Website','Social Media','Bank Fees','Merchant Processing Fees','Interest Expense','Miscellaneous']},{label:'Vendor / Description',name:'vendor'},{label:'Amount',name:'amount',type:'number'},{label:'Recurring Monthly Expense',name:'recurring',type:'checkbox'},{label:'Notes',name:'notes',type:'textarea'}];
function buildForms(){buildForm('bookingForm',bookingFields,'bookings');buildForm('eventForm',eventFields,'events');buildForm('payrollForm',payrollFields,'payroll');buildForm('expenseForm',expenseFields,'expenses')}
function sum(arr,key){return arr.reduce((a,x)=>a+num(x[key]),0)}
function del(store,id){if(confirm('Delete this record?')){data[store]=data[store].filter(x=>String(x.id)!==String(id));saveData();renderAll()}}
function table(id,heads,rows,store,ids){$(id).innerHTML='<tr>'+heads.map(h=>`<th>${h}</th>`).join('')+'<th></th></tr>'+(rows.map((r,i)=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}<td><button class="secondary" onclick="editRecord('${store}',${ids[i]})">Edit</button> <button class="secondary danger" onclick="del('${store}',${ids[i]})">Delete</button></td></tr>`).join('')||`<tr><td colspan="${heads.length+1}">No records yet.</td></tr>`)}
function periodFilter(type,val){return x=> type==='Monthly'?monthOf(x.date||x.weekOf||x.weekEnding)===val:yearOf(x.date||x.weekOf||x.weekEnding)===String(val)}
function periodFilterBy(field,type,val){return x=> type==='Monthly'?monthOf(x[field])===val:yearOf(x[field])===String(val)}
function recurringExpenseTotal(type,val){return data.expenses.filter(e=>e.recurring).reduce((a,e)=>{const start=monthOf(e.date); if(!start)return a; if(type==='Monthly')return start<=val?a+num(e.amount):a; const y=String(val); if(yearOf(e.date)>y)return a; const months=yearOf(e.date)<y?12:12-Number(start.slice(5,7))+1; return a+num(e.amount)*months},0)}
function reportNumbers(type,val){const salesMatch=periodFilterBy('weekOf',type,val), scheduleMatch=periodFilterBy('date',type,val), payrollMatch=periodFilterBy('weekEnding',type,val), expenseMatch=periodFilterBy('date',type,val); const salesRows=salesSourceRecords().filter(salesMatch), schedule=scheduleRecords().filter(scheduleMatch), payroll=data.payroll.filter(payrollMatch), oneTimeExpenses=data.expenses.filter(e=>!e.recurring).filter(expenseMatch); const bookingRevenue=salesRows.reduce((a,r)=>a+contractValue(r),0); const scheduledRevenue=schedule.reduce((a,r)=>a+contractValue(r),0); const cogs=0; const payrollTotal=sum(payroll,'amount'); const expenses=sum(oneTimeExpenses,'amount')+recurringExpenseTotal(type,val); const revenue=scheduledRevenue; const estimatedProfit=revenue-cogs-payrollTotal-expenses; return {bookingRevenue,scheduledRevenue,cogs,payrollTotal,expenses,revenue,estimatedProfit,margin:revenue?estimatedProfit/revenue*100:0,bookings:salesRows.length,events:schedule.length}}
function parseLocalDate(v){if(!v)return null; const parts=String(v).slice(0,10).split('-').map(Number); if(parts.length<3||parts.some(isNaN))return null; return new Date(parts[0],parts[1]-1,parts[2])}
function isoDate(d){return d?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`:''}
function addDays(d,n){const x=new Date(d); x.setDate(x.getDate()+n); return x}
const WORK_YEAR_START_2026='2025-12-29';
function workYearStartForDate(d){
 const y=d.getFullYear();
 const anchor2026=parseLocalDate(WORK_YEAR_START_2026);
 if(d>=anchor2026)return anchor2026;
 const jan1=new Date(y,0,1);
 const day=(jan1.getDay()+6)%7;
 return addDays(jan1,-day);
}
function weekStartMonday(v){
 const d=parseLocalDate(v); if(!d)return null;
 const start=workYearStartForDate(d);
 const diff=Math.floor((d-start)/86400000);
 const weekIndex=Math.floor(diff/7);
 return addDays(start,weekIndex*7);
}
function fmtShortDate(d){return `${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}/${d.getFullYear()}`}
function workWeekNumber(start){const base=parseLocalDate(WORK_YEAR_START_2026); if(!start||start<base)return ''; return Math.floor((start-base)/86400000/7)+1}
function weekRangeLabel(start){if(!start)return 'No Date'; const end=addDays(start,6); const n=workWeekNumber(start); return `${n?`Week ${n}: `:''}Mon ${fmtShortDate(start)} – Sun ${fmtShortDate(end)}`}
function groupByWeek(items,dateGetter){const map={}; items.forEach(item=>{const st=weekStartMonday(dateGetter(item)); const key=st?isoDate(st):'No Date'; (map[key]||(map[key]=[])).push(item)}); return Object.entries(map).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))}
function contractValue(r){return num(r.amount||r.contractValue||0)}
function scheduleRecords(){const fromBookings=(data.bookings||[]).map(b=>({...b,amount:contractValue(b),source:'booking',scheduleId:'booking_'+b.id,status:b.status||'Scheduled',cogs:b.cogs||0})); const fromEvents=(data.events||[]).map(e=>({...e,amount:contractValue(e),source:'event',scheduleId:'event_'+e.id})); return [...fromBookings,...fromEvents]}
function salesSourceRecords(){return scheduleRecords()}
function salespersonStatsRows(items){return sales.map(s=>{const rows=items.filter(b=>b.salesperson===s); const total=rows.reduce((a,r)=>a+contractValue(r),0); const avg=rows.length?total/rows.length:0; return {name:s,count:rows.length,total,avg}}).filter(r=>r.count||r.total).sort((a,b)=>b.total-a.total)}
function deleteScheduleRecord(item){if(item.source==='booking')del('bookings',item.id); else del('events',item.id)}

function dashboardPeriod(){
 const type=$('dashPeriod')?.value||'Monthly';
 const month=$('dashMonth')?.value||todayMonth();
 const year=$('dashYear')?.value||String(new Date().getFullYear());
 if(type==='Monthly')return {type,val:month,label:'Monthly '+month};
 if(type==='Yearly')return {type,val:year,label:'Yearly '+year};
 return {type:'Total',val:'all',label:'Total'};
}
function dashboardFilterFor(field,type,val){
 if(type==='Total')return ()=>true;
 return periodFilterBy(field,type,val);
}
function dashboardReportNumbers(type,val){
 if(type!=='Total')return reportNumbers(type,val);
 const salesRows=salesSourceRecords();
 const schedule=scheduleRecords();
 const payroll=data.payroll||[];
 const expenses=data.expenses||[];
 const bookingRevenue=salesRows.reduce((a,r)=>a+contractValue(r),0);
 const scheduledRevenue=schedule.reduce((a,r)=>a+contractValue(r),0);
 const payrollTotal=sum(payroll,'amount');
 const expenseTotal=sum(expenses,'amount');
 const revenue=scheduledRevenue;
 const estimatedProfit=revenue-payrollTotal-expenseTotal;
 return {bookingRevenue,scheduledRevenue,cogs:0,payrollTotal,expenses:expenseTotal,revenue,estimatedProfit,margin:revenue?estimatedProfit/revenue*100:0,bookings:salesRows.length,events:schedule.length};
}
function renderDashboardMetrics(){
 const p=dashboardPeriod();
 const r=dashboardReportNumbers(p.type,p.val);
 const revPerPayroll=r.payrollTotal?r.revenue/r.payrollTotal:0;
 const prefix=p.type==='Total'?'Total':p.type;
 const k=[[prefix+' Bookings',money(r.bookingRevenue)],[prefix+' Revenue',money(r.scheduledRevenue)],[prefix+' Payroll',money(r.payrollTotal)],[prefix+' Expenses',money(r.expenses)],[prefix+' Est. Profit',money(r.estimatedProfit)],[prefix+' Margin',pct(r.margin)],['Revenue / Payroll','$'+revPerPayroll.toFixed(2)+'x'],['Events',String(r.events)]];
 if($('cards'))$('cards').innerHTML=k.map(x=>`<div class="card"><b>${x[0]}</b><div class="num">${x[1]}</div></div>`).join('');
 if($('dashPeriodLabel'))$('dashPeriodLabel').textContent=p.label;
}
function updateDashboardControls(){
 const type=$('dashPeriod')?.value||'Monthly';
 if($('dashMonthWrap'))$('dashMonthWrap').style.display=type==='Monthly'?'block':'none';
 if($('dashYearWrap'))$('dashYearWrap').style.display=type==='Yearly'?'block':'none';
 renderDashboardMetrics();
 renderSales();
}
function renderAll(){renderDashboardMetrics(); renderWeeklyBookings(); renderSchedule(); table('payrollTable',['Week Ending','Category','Amount','Notes'],data.payroll.map(p=>[esc(p.weekEnding),esc(p.category),money(p.amount),esc(p.notes)]),'payroll',data.payroll.map(x=>x.id)); table('expenseTable',['Date','Category','Vendor','Amount','Recurring','Notes'],data.expenses.map(e=>[esc(e.date),esc(e.category),esc(e.vendor),money(e.amount),e.recurring?'<span class="pill">Monthly</span>':'',esc(e.notes)]),'expenses',data.expenses.map(x=>x.id)); renderDashboardSchedule(); renderSales(); renderReports()}

function dashboardWeekStart(){if(!dashboardScheduleWeekStart)dashboardScheduleWeekStart=weekStartMonday(isoDate(new Date()))||parseLocalDate(WORK_YEAR_START_2026); return dashboardScheduleWeekStart}
function shiftDashboardScheduleWeek(n){dashboardScheduleWeekStart=addDays(dashboardWeekStart(),n*7); renderDashboardSchedule()}
function thisWeekDashboardSchedule(){dashboardScheduleWeekStart=weekStartMonday(isoDate(new Date()))||parseLocalDate(WORK_YEAR_START_2026); renderDashboardSchedule()}
function renderDashboardSchedule(){const st=dashboardWeekStart(); const end=addDays(st,6); const startIso=isoDate(st), endIso=isoDate(end); const items=scheduleRecords().filter(e=>(e.date||'')>=startIso&&(e.date||'')<=endIso).sort((a,b)=>String(a.date).localeCompare(String(b.date))); const revenue=sum(items,'amount'); const rows=items.map(e=>`<tr class="clickable" onclick="openEventByScheduleId('${e.scheduleId}')"><td>${esc(e.date)}</td><td>${esc(e.client)}</td><td>${esc(e.venue)}</td><td>${money(e.amount)}</td><td><span class="pill">${esc(e.status)}</span></td></tr>`).join('')||'<tr><td colspan="5">No events this week.</td></tr>'; const html=`<div class="actions" style="justify-content:space-between"><h3 style="margin:0">Upcoming Schedule</h3><button class="secondary" onclick="shareCategory('Schedule')">↗ Share Schedule</button></div><div class="actions"><button class="secondary" onclick="shiftDashboardScheduleWeek(-1)">← Previous Week</button><button class="secondary" onclick="thisWeekDashboardSchedule()">Current Week</button><button class="secondary" onclick="shiftDashboardScheduleWeek(1)">Next Week →</button></div><p class="small"><b>${weekRangeLabel(st)}</b> • Events: ${items.length} • Contract Value: ${money(revenue)}</p><table><tr><th>Date</th><th>Customer</th><th>Venue</th><th>Contract Value</th><th>Status</th></tr>${rows}</table>`; if($('dashScheduleWrap'))$('dashScheduleWrap').innerHTML=html; else if($('dashEvents'))$('dashEvents').innerHTML=rows}
function salesStatsMode(){return $('salesStatsMode')?.value||'Pipeline'}
function dashboardSalesRows(){
 const p=dashboardPeriod();
 const mode=salesStatsMode();
 const pipelineMatch=dashboardFilterFor('weekOf',p.type,p.val);
 const eventMatch=dashboardFilterFor('date',p.type,p.val);
 const pipeline=salesSourceRecords().filter(pipelineMatch);
 const events=scheduleRecords().filter(eventMatch);
 const source=mode==='Event Sales'?events:pipeline;
 return sales.map(s=>{
   const rows=source.filter(x=>x.salesperson===s);
   const scheduled=events.filter(x=>x.salesperson===s);
   const total=rows.reduce((a,r)=>a+contractValue(r),0);
   const avg=rows.length?total/rows.length:0;
   return {name:s,count:rows.length,total,avg,events:scheduled.length,mode};
 }).filter(r=>r.count||r.total||r.events).sort((a,b)=>b.total-a.total);
}
function renderSales(){
 const mode=salesStatsMode();
 const rows=dashboardSalesRows();
 const label=mode==='Event Sales'?'Event Sales Revenue':'Booked Revenue';
 const countLabel=mode==='Event Sales'?'Events':'Bookings';
 const body=rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.count}</td><td>${money(r.total)}</td><td>${money(r.avg)}</td><td>${r.events}</td></tr>`).join('')||'<tr><td colspan="5">No salesperson stats for this view.</td></tr>';
 $('dashSales').innerHTML=`<tr><th>Salesperson</th><th>${countLabel}</th><th>${label}</th><th>Average Sale</th><th>Scheduled Events</th></tr>`+body;
}
function weeklySalesRows(bookings){return salespersonStatsRows(bookings)}
function weeklyStatsTable(bookings){const rows=weeklySalesRows(bookings); if(!rows.length)return '<p class="muted">No salesperson stats for this week.</p>'; return `<table><tr><th>Salesperson</th><th>Bookings</th><th>Total Sales</th><th>Average Sale</th></tr>${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.count}</td><td>${money(r.total)}</td><td>${money(r.avg)}</td></tr>`).join('')}</table>`}
function bookingSignedWeekDate(b){return b.weekOf}
function renderWeeklyBookings(){const source=salesSourceRecords(); const groups=groupByWeek([...source].sort((a,b)=>String(bookingSignedWeekDate(a)||'').localeCompare(String(bookingSignedWeekDate(b)||''))),bookingSignedWeekDate); if(!groups.length){$('bookingTable').innerHTML='<tr><td>No bookings yet.</td></tr>'; return} const allTotal=source.reduce((a,r)=>a+contractValue(r),0); const allCount=source.length; $('bookingTable').innerHTML=`<div class="actions" style="justify-content:space-between;margin-bottom:12px"><div><b>Total Weekly Bookings:</b> ${money(allTotal)} • ${allCount} bookings</div><button class="secondary" onclick="shareCategory('Weekly Booking')">↗ Share All Weekly Bookings</button></div>`+groups.map(([key,items])=>{const st=key==='No Date'?null:parseLocalDate(key); const total=items.reduce((a,r)=>a+contractValue(r),0); const count=items.length; const top=weeklySalesRows(items)[0]; const shareKey=esc(key); return `<div class="weekBlock"><div class="weekHeader"><div class="actions" style="justify-content:space-between"><h4>${weekRangeLabel(st)}</h4><button class="secondary" onclick="shareWeeklyBookings('${shareKey}')">↗ Share Week</button></div><div class="weekSummary"><span class="pill">Total Sales: ${money(total)}</span><span class="pill">Bookings: ${count}</span>${top?`<span class="pill">Top: ${esc(top.name)} ${money(top.total)}</span>`:''}</div></div><div style="padding:12px"><h4>Salesperson Stats</h4>${weeklyStatsTable(items)}<h4>Bookings</h4><table><tr><th>Week Of</th><th>Event Date</th><th>Sales</th><th>Customer</th><th>Venue</th><th>Amount</th><th>Commission</th><th>Type</th><th></th></tr>${items.map(b=>`<tr><td>${esc(b.weekOf||'')}</td><td>${esc(b.date||'')}</td><td>${esc(b.salesperson)}</td><td>${esc(b.client)}</td><td>${esc(b.venue)}</td><td>${money(contractValue(b))}</td><td>${money(contractValue(b)*num(b.commissionPct||0)/100)}</td><td>${esc(b.jobType||'')}</td><td><button class="secondary" onclick="editScheduleRecordById('${b.scheduleId}')">Edit</button> <button class="secondary danger" onclick="deleteScheduleRecordById('${b.scheduleId}')">Delete</button></td></tr>`).join('')}</table></div></div>`}).join('')}
function renderSchedule(){const groups=groupByWeek(scheduleRecords().sort((a,b)=>String(a.date).localeCompare(String(b.date))),e=>e.date); if(!groups.length){$('eventTable').innerHTML='<tr><td>No schedule events yet.</td></tr>'; return} const all=scheduleRecords(); const allRevenue=sum(all,'amount'); $('eventTable').innerHTML=`<div class="actions" style="justify-content:space-between;margin-bottom:12px"><div><b>Total Schedule Contract Value:</b> ${money(allRevenue)} • Events: ${all.length}</div><button class="secondary" onclick="shareCategory('Schedule')">↗ Share Full Schedule</button></div>`+groups.map(([key,items])=>{const st=key==='No Date'?null:parseLocalDate(key); const revenue=sum(items,'amount'); const shareKey=esc(key); return `<div class="weekBlock"><div class="weekHeader"><div class="actions" style="justify-content:space-between"><h4>${weekRangeLabel(st)}</h4><button class="secondary" onclick="shareScheduleWeek('${shareKey}')">↗ Share Week</button></div><div class="weekSummary"><span class="pill">Events: ${items.length}</span><span class="pill">Contract Value: ${money(revenue)}</span></div></div><div style="padding:12px 12px 0"><h4>Salesperson Stats</h4>${weeklyStatsTable(items)}</div><table><tr><th>Event Date</th><th>Customer</th><th>Venue</th><th>Sales</th><th>Contract Value</th><th>Status</th><th>Source</th><th></th></tr>${items.map(e=>`<tr><td>${esc(e.date)}</td><td><a href="#" onclick="openEventByScheduleId('${e.scheduleId}');return false">${esc(e.client)}</a></td><td>${esc(e.venue)}</td><td>${esc(e.salesperson)}</td><td>${money(e.amount)}</td><td><span class="pill">${esc(e.status)}</span></td><td>${e.source==='booking'?'Booking':'Schedule'}</td><td><button class="secondary" onclick="editScheduleRecordById('${e.scheduleId}')">Edit</button> <button class="secondary danger" onclick="deleteScheduleRecordById('${e.scheduleId}')">Delete</button></td></tr>`).join('')}</table></div>`}).join('')}
function setScheduleView(v){scheduleView=v; $('listView').classList.toggle('hide',v!=='list'); $('calendarView').classList.toggle('hide',v!=='calendar'); renderCalendar()}
function renderCalendar(){if(!$('calendarGrid'))return; const val=$('calendarMonth')?.value||todayMonth(); const [yy,mm]=val.split('-').map(Number); const first=new Date(yy,mm-1,1), last=new Date(yy,mm,0), start=(first.getDay()+6)%7; let html=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="calendarHead">${d}</div>`).join(''); for(let i=0;i<start;i++)html+='<div class="calendarDay"></div>'; for(let d=1;d<=last.getDate();d++){const date=`${yy}-${String(mm).padStart(2,'0')}-${String(d).padStart(2,'0')}`; const evs=scheduleRecords().filter(e=>e.date===date); html+=`<div class="calendarDay"><div class="calendarDate">${d}</div>${evs.map(e=>`<div class="calendarEvent" onclick="openEventByScheduleId('${e.scheduleId}')"><b>${esc(e.client||e.venue)}</b>${money(e.amount)} • ${e.source==='booking'?'Booking':'Schedule'}</div>`).join('')}</div>`} $('calendarGrid').innerHTML=html}
function openEventByScheduleId(scheduleId){const e=scheduleRecords().find(x=>String(x.scheduleId)===String(scheduleId)); if(!e)return; $('eventModalTitle').textContent=e.client||'Event Details'; $('eventModalSub').textContent=[e.date,e.venue,e.status,e.source==='booking'?'Booking Entry':'Schedule Entry'].filter(Boolean).join(' • '); $('eventModalBody').innerHTML=`<div class="actions" style="margin-bottom:12px"><button class="primary" onclick="editScheduleRecordById('${e.scheduleId}')">Edit Entry</button><button class="secondary danger" onclick="deleteScheduleRecordById('${e.scheduleId}')">Delete Entry</button></div><div class="detailGrid">${[['Event Date',e.date],['Week Of',e.weekOf],['Venue',e.venue],['Salesperson',e.salesperson],['Contract Value',money(e.amount)],['Access',e.access],['Photo Time',e.setup],['Invite Time',e.eventTime],['Strip',e.strip],['Status',e.status],['Source',e.source==='booking'?'Weekly Booking':'Schedule'],['Notes',e.notes]].map(x=>`<div class="detailItem"><b>${x[0]}</b>${esc(x[1])}</div>`).join('')}</div>`; $('eventModal').classList.add('active')}
function openEvent(id){openEventByScheduleId('event_'+id)}
function deleteScheduleRecordById(scheduleId){const e=scheduleRecords().find(x=>String(x.scheduleId)===String(scheduleId)); if(e)deleteScheduleRecord(e)}
function editScheduleRecordById(scheduleId){const e=scheduleRecords().find(x=>String(x.scheduleId)===String(scheduleId)); if(!e)return; editRecord(e.source==='booking'?'bookings':'events',e.id); closeEventModal()}
function closeEventModal(){$('eventModal').classList.remove('active')}
function renderReports(){if(!$('reportOut'))return; const type=$('reportType').value; const val=type==='Monthly'?$('reportMonth').value:$('reportYear').value; if(!val)return; const r=reportNumbers(type,val); $('reportOut').innerHTML=`<div class="cards"><div class="card"><b>Bookings Revenue</b><div class="num">${money(r.bookingRevenue)}</div></div><div class="card"><b>Scheduled Revenue</b><div class="num">${money(r.scheduledRevenue)}</div></div><div class="card"><b>Payroll</b><div class="num">${money(r.payrollTotal)}</div></div><div class="card"><b>Expenses</b><div class="num">${money(r.expenses)}</div></div><div class="card"><b>Estimated Profit</b><div class="num">${money(r.estimatedProfit)}</div></div><div class="card"><b>Net Margin</b><div class="num">${pct(r.margin)}</div></div><div class="card"><b>Events</b><div class="num">${r.events}</div></div></div><div class="panel"><h3>Expense Detail</h3><table><tr><th>Category</th><th>Total</th></tr>${expenseBreakdown(type,val).map(x=>`<tr><td>${esc(x[0])}</td><td>${money(x[1])}</td></tr>`).join('')||'<tr><td colspan="2">No expenses for this period.</td></tr>'}</table></div>`}
function expenseBreakdown(type,val){const map={}; data.expenses.forEach(e=>{let amount=0; if(e.recurring){const start=monthOf(e.date); if(type==='Monthly') amount=start&&start<=val?num(e.amount):0; else {const y=String(val); if(yearOf(e.date)<=y) amount=yearOf(e.date)<y?num(e.amount)*12:num(e.amount)*(12-Number(start.slice(5,7))+1)}} else amount=periodFilter(type,val)(e)?num(e.amount):0; if(amount)map[e.category||'Uncategorized']=(map[e.category||'Uncategorized']||0)+amount}); return Object.entries(map).sort((a,b)=>b[1]-a[1])}
function searchableRecords(){return Object.entries({'Weekly Booking':data.bookings,Schedule:scheduleRecords(),Payroll:data.payroll,Expenses:data.expenses}).flatMap(([category,items])=>items.map(item=>({category,item,text:JSON.stringify(item).toLowerCase()})))}
function summary(o){return Object.entries(o).filter(([k,v])=>v).slice(0,8).map(([k,v])=>`${k}: ${String(v).slice(0,80)}`).join(' • ')}
function runSearch(){const q=($('searchInput').value||'').trim().toLowerCase(); const sp=$('searchSales').value||''; const terms=q.split(/\s+/).filter(Boolean); const results=searchableRecords().filter(r=>(terms.length?terms.every(t=>r.text.includes(t)):true)&&(sp?r.text.includes(sp.toLowerCase()):true)).slice(0,100); $('searchResults').innerHTML='<tr><th>Category</th><th>Match</th></tr>'+(results.map(r=>`<tr><td><b>${esc(r.category)}</b></td><td>${esc(summary(r.item))}</td></tr>`).join('')||'<tr><td colspan="2">No results found.</td></tr>')}
function sectionText(){const sec=$(currentSection); const clone=sec.cloneNode(true); clone.querySelectorAll('button,input,select,textarea').forEach(el=>{const span=document.createElement('span');span.textContent=el.type==='checkbox'?(el.checked?'Yes':'No'):(el.value||'');el.replaceWith(span)}); return clone.innerText.replace(/\n{3,}/g,'\n\n').trim()}

function generatedDate(){return new Date().toLocaleDateString()}
function groupItemsByWorkWeek(items,dateGetter){return groupByWeek(items,dateGetter).map(([key,items])=>({key,start:key==='No Date'?null:parseLocalDate(key),items}))}
function line(label,value){return '• '+label+': '+value+'\n'}
function buildShareSummary(){
 const b=data.bookings||[], p=data.payroll||[], x=data.expenses||[];
 const now=generatedDate();
 const y=new Date().getFullYear().toString();
 const ytdBookings=salesSourceRecords().filter(r=>String(r.weekOf||'').startsWith(y)||((r.weekOf||'')>='2025-12-29'&&(r.weekOf||'')<='2026-12-31')).reduce((a,r)=>a+contractValue(r),0);
 const sched=scheduleRecords();
 const scheduledRevenue=sched.reduce((a,r)=>a+contractValue(r),0);
 const cogs=0;
 const payroll=p.reduce((a,r)=>a+num(r.amount),0);
 const expenses=x.reduce((a,r)=>a+num(r.amount),0);
 const profit=scheduledRevenue-cogs-payroll-expenses;
 const st=dashboardWeekStart(); const end=addDays(st,6); const startIso=isoDate(st), endIso=isoDate(end);
 const upcoming=sched.filter(r=>(r.date||'')>=startIso&&(r.date||'')<=endIso).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 const salesRows=sales.map(s=>{const rows=salesSourceRecords().filter(r=>(r.salesperson||'')===s); return {name:s,revenue:rows.reduce((a,r)=>a+contractValue(r),0),count:rows.length};}).sort((a,b)=>b.revenue-a.revenue).slice(0,6);
 let t='DSP BUSINESS SNAPSHOT\nGenerated: '+now+'\n\n';
 t+='FINANCIAL OVERVIEW\n';
 t+=line('YTD Bookings',money(ytdBookings));
 t+=line('Schedule Contract Value',money(scheduledRevenue));
 t+=line('Payroll',money(payroll));
 t+=line('Expenses',money(expenses));
 t+=line('Estimated Profit',money(profit));
 t+='\nCURRENT WEEK SCHEDULE\n';
 t+='Week: '+weekRangeLabel(st)+'\n';
 if(upcoming.length){upcoming.forEach(ev=>{t+='• '+(ev.date||'')+' — '+(ev.client||ev.venue||'Event')+' — '+money(contractValue(ev))+'\n';});}
 else{t+='• No events this week\n';}
 t+='\nSALES PERFORMANCE\n';
 salesRows.forEach((s,i)=>{t+=(i+1)+'. '+s.name+' — '+money(s.revenue)+' ('+s.count+' bookings)\n';});
 return t;
}
function buildWeeklyBookingsShare(weekKey){
 const groups=groupItemsByWorkWeek(salesSourceRecords().sort((a,b)=>String(a.weekOf||'').localeCompare(String(b.weekOf||''))),b=>b.weekOf);
 const selected=weekKey?groups.filter(g=>g.key===weekKey):groups;
 const allItems=selected.flatMap(g=>g.items);
 let t='DSP WEEKLY BOOKINGS\nGenerated: '+generatedDate()+'\n';
 if(weekKey&&selected[0])t+='Week: '+weekRangeLabel(selected[0].start)+'\n';
 t+='\nTOTAL\n';
 t+=line('Bookings',String(allItems.length));
 t+=line('Total Sales',money(allItems.reduce((a,r)=>a+contractValue(r),0)));
 t+='\n';
 selected.forEach(g=>{
   const items=g.items; const total=items.reduce((a,r)=>a+contractValue(r),0);
   t+=weekRangeLabel(g.start)+'\n';
   t+=line('Week Sales',money(total));
   t+=line('Bookings',String(items.length));
   const stats=weeklySalesRows(items);
   if(stats.length){t+='Salesperson Stats\n'; stats.forEach(r=>{t+='• '+r.name+': '+money(r.total)+' ('+r.count+' bookings)\n';});}
   t+='Bookings\n';
   if(items.length){items.forEach(b=>{t+='• '+(b.weekOf||'')+' signed | Event '+(b.date||'')+' | '+(b.salesperson||'')+' | '+(b.client||b.venue||'Booking')+' | '+money(contractValue(b))+' | '+(b.source==='booking'?'Booking':'Schedule')+'\n';});}
   else t+='• No bookings\n';
   t+='\n';
 });
 return t.trim();
}
function buildScheduleShare(weekKey){
 const groups=groupItemsByWorkWeek(scheduleRecords().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))),e=>e.date);
 const selected=weekKey?groups.filter(g=>g.key===weekKey):groups;
 const allItems=selected.flatMap(g=>g.items);
 let t='DSP EVENT SCHEDULE\nGenerated: '+generatedDate()+'\n';
 if(weekKey&&selected[0])t+='Week: '+weekRangeLabel(selected[0].start)+'\n';
 t+='\nTOTAL\n';
 t+=line('Events',String(allItems.length));
 t+=line('Contract Value',money(allItems.reduce((a,r)=>a+contractValue(r),0)));

 t+='\n';
 selected.forEach(g=>{
   const items=g.items; const revenue=items.reduce((a,r)=>a+contractValue(r),0);
   t+=weekRangeLabel(g.start)+'\n';
   t+=line('Events',String(items.length));
   t+=line('Contract Value',money(revenue));
   const stats=salespersonStatsRows(items);
   if(stats.length){t+='Salesperson Stats\n'; stats.forEach(r=>{t+='• '+r.name+': '+money(r.total)+' ('+r.count+' events)\n';});}
   if(items.length){items.forEach(e=>{t+='• '+(e.date||'')+' | '+(e.client||e.venue||'Event')+' | '+(e.venue||'')+' | '+(e.salesperson||'')+' | '+money(contractValue(e))+' | '+(e.status||'')+'\n';});}
   else t+='• No events\n';
   t+='\n';
 });
 return t.trim();
}
function buildPayrollShare(){const rows=[...(data.payroll||[])].sort((a,b)=>String(a.weekEnding||'').localeCompare(String(b.weekEnding||''))); let t='DSP PAYROLL SUMMARY\nGenerated: '+generatedDate()+'\n\n'; t+=line('Total Payroll',money(rows.reduce((a,r)=>a+num(r.amount),0))); rows.forEach(r=>{t+='• '+(r.weekEnding||'')+' | '+(r.category||'Payroll')+' | '+money(r.amount)+' | '+(r.notes||'')+'\n';}); return t.trim()}
function buildExpensesShare(){const rows=[...(data.expenses||[])].sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))); let t='DSP EXPENSE SUMMARY\nGenerated: '+generatedDate()+'\n\n'; t+=line('Total Expenses',money(rows.reduce((a,r)=>a+num(r.amount),0))); const byCat={}; rows.forEach(r=>{byCat[r.category||'Uncategorized']=(byCat[r.category||'Uncategorized']||0)+num(r.amount)}); Object.entries(byCat).sort((a,b)=>b[1]-a[1]).forEach(([cat,total])=>{t+='• '+cat+': '+money(total)+'\n';}); t+='\nDETAIL\n'; rows.forEach(r=>{t+='• '+(r.date||'')+' | '+(r.category||'Expense')+' | '+(r.vendor||'')+' | '+money(r.amount)+(r.recurring?' | Monthly':'')+'\n';}); return t.trim()}
function buildReportsShare(){const type=$('reportType')?.value||'Monthly'; const val=type==='Monthly'?$('reportMonth')?.value:$('reportYear')?.value; const r=reportNumbers(type,val); let t='DSP REPORT SUMMARY\nGenerated: '+generatedDate()+'\nPeriod: '+type+' '+val+'\n\n'; t+=line('Bookings Revenue',money(r.bookingRevenue)); t+=line('Scheduled Contract Value',money(r.scheduledRevenue)); t+=line('Payroll',money(r.payrollTotal)); t+=line('Expenses',money(r.expenses)); t+=line('Estimated Profit',money(r.estimatedProfit)); t+=line('Net Margin',pct(r.margin)); return t.trim()}

function buildSalesStatsShare(){
 const p=dashboardPeriod();
 const mode=salesStatsMode();
 const rows=dashboardSalesRows();
 const label=mode==='Event Sales'?'Event Sales Revenue':'Booked Revenue';
 const countLabel=mode==='Event Sales'?'Events':'Bookings';
 let t='DSP SALESPERSON STATS\nGenerated: '+generatedDate()+'\nView: '+p.label+'\nMode: '+mode+'\n\n';
 const total=rows.reduce((a,r)=>a+r.total,0);
 const count=rows.reduce((a,r)=>a+r.count,0);
 const events=rows.reduce((a,r)=>a+r.events,0);
 t+=line(label,money(total));
 t+=line(countLabel,count);
 t+=line('Scheduled Events',events);
 if(rows.length){t+='\nSalesperson Stats\n'; rows.forEach((r,i)=>{t+=(i+1)+'. '+r.name+' — '+money(r.total)+' | '+r.count+' '+countLabel.toLowerCase()+' | Avg '+money(r.avg)+' | '+r.events+' scheduled events\n';});}
 else t+='\nNo salesperson stats for this view.\n';
 return t.trim();
}
async function shareDashboardSales(){await shareText('DSP Salesperson Stats',buildSalesStatsShare())}
function buildCategoryShare(category){if(category==='Dashboard')return buildShareSummary(); if(category==='Weekly Booking')return buildWeeklyBookingsShare(); if(category==='Schedule')return buildScheduleShare(); if(category==='Payroll')return buildPayrollShare(); if(category==='Expenses')return buildExpensesShare(); if(category==='Reports')return buildReportsShare(); return buildShareSummary()}
async function shareText(title,text){if(navigator.share){try{await navigator.share({title,text});return}catch(e){}} try{await navigator.clipboard.writeText(text); alert(title+' copied for sharing.')}catch(e){alert('Share unavailable. Use Email or Print.')}}
function emailText(subject,body){location.href='mailto:?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)}
function emailSection(){const title=currentSection==='Dashboard'?'DSP Business Snapshot':'DSP '+currentSection+' Summary'; emailText(title,buildCategoryShare(currentSection))}
async function shareSection(){const title=currentSection==='Dashboard'?'DSP Business Snapshot':'DSP '+currentSection+' Summary'; await shareText(title,buildCategoryShare(currentSection))}
async function shareCategory(category){await shareText('DSP '+category+' Summary',buildCategoryShare(category))}
async function shareWeeklyBookings(weekKey){await shareText('DSP Weekly Bookings',buildWeeklyBookingsShare(weekKey))}
async function shareScheduleWeek(weekKey){await shareText('DSP Event Schedule',buildScheduleShare(weekKey))}
function backupPayload(){return {version:VERSION,exportedAt:new Date().toISOString(),data}}
function backupFilename(){return 'DSP_COMMAND_backup_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json'}
function backupBlob(){return new Blob([JSON.stringify(backupPayload(),null,2)],{type:'application/json'})}
function markBackup(label){const now=new Date(); localStorage.setItem('dsp_lastBackup',label+' '+now.toLocaleString()); localStorage.setItem('dsp_lastBackupISO',now.toISOString()); loadBackupFields(); renderBackupReminder()}
function exportBackup(){const blob=backupBlob(); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=backupFilename(); a.click(); URL.revokeObjectURL(a.href); markBackup('Downloaded backup')}
async function saveBackupToICloud(){const file=new File([backupBlob()],backupFilename(),{type:'application/json'}); if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){try{await navigator.share({title:'DSP COMMAND Backup',text:'Save this DSP backup to iCloud Drive / Files.',files:[file]}); markBackup('Shared backup'); return}catch(e){/* user may cancel */}} exportBackup(); alert('Backup file created. On iPhone, save it to Files → iCloud Drive for safekeeping.')}
async function copyBackupText(){const text=JSON.stringify(backupPayload(),null,2); try{await navigator.clipboard.writeText(text); markBackup('Copied backup text'); alert('Backup text copied. You can paste it into Notes or a file if needed.')}catch(e){alert('Copy unavailable on this browser. Use Save Backup instead.')}}
function importBackup(e){const f=e.target.files[0]; if(!f)return; const r=new FileReader(); r.onload=()=>{try{const imp=JSON.parse(r.result); const incoming=imp.data||imp; data={...blank,...incoming}; saveData(); markBackup('Restored backup'); renderAll(); alert('Backup restored successfully.')}catch(err){alert('Import failed. Make sure this is a DSP backup JSON file.')}}; r.readAsText(f); e.target.value=''}
function updateStorageStatus(){if(!$('storageStatus'))return; try{const kb=Math.round((localStorage.getItem(DB)||'').length/1024); $('storageStatus').value='Local phone/browser storage active • '+kb+' KB used'}catch(e){$('storageStatus').value='Local storage unavailable'}}
function loadBackupFields(){if($('lastBackup'))$('lastBackup').value=localStorage.getItem('dsp_lastBackup')||'No backup exported yet'; if($('backupReminderDays'))$('backupReminderDays').value=localStorage.getItem('dsp_backupReminderDays')||'7'; updateStorageStatus(); renderBackupReminder()}
function setBackupReminderDays(){localStorage.setItem('dsp_backupReminderDays',$('backupReminderDays').value); renderBackupReminder()}
function backupAgeDays(){const iso=localStorage.getItem('dsp_lastBackupISO'); if(!iso)return null; const d=new Date(iso); if(isNaN(d))return null; return Math.floor((Date.now()-d.getTime())/86400000)}
function backupReminderMessage(){const days=parseInt(localStorage.getItem('dsp_backupReminderDays')||'7',10); const age=backupAgeDays(); if(days===0)return {cls:'',title:'Backup reminder is off',msg:'You can turn it back on anytime from Backup / Restore.'}; if(age===null)return {cls:'danger',title:'Backup recommended',msg:'No backup has been saved yet. Tap Backup and save a copy to iCloud Drive / Files.'}; if(age>=days)return {cls:age>=days*2?'danger':'warn',title:'Backup recommended',msg:'Last backup was '+age+' day'+(age===1?'':'s')+' ago. Save a fresh copy to iCloud Drive / Files.'}; return {cls:'',title:'Backup current',msg:'Last backup was '+age+' day'+(age===1?'':'s')+' ago. Reminder triggers after '+days+' days.'}}
function renderBackupReminder(){const r=backupReminderMessage(); const html='<div class="backupNotice '+r.cls+'"><strong>'+esc(r.title)+'</strong><p class="small">'+esc(r.msg)+'</p></div>'; if($('backupReminderBanner'))$('backupReminderBanner').innerHTML=html; if($('backupReminderStatus'))$('backupReminderStatus').outerHTML='<div id="backupReminderStatus" class="backupNotice '+r.cls+'"><strong>'+esc(r.title)+'</strong><p class="small">'+esc(r.msg)+'</p></div>'}
function clearData(){if(confirm('Clear all local DSP data on this browser?')){data=JSON.parse(JSON.stringify(blank));saveData();renderAll()}}
function populate(){['searchSales'].forEach(id=>{const el=$(id); if(el)el.innerHTML='<option value="">All Salespeople</option>'+sales.map(s=>`<option>${s}</option>`).join('')})}
function init(){ $('ver').textContent=VERSION; nav(); populate(); buildForms(); const now=new Date(); dashboardScheduleWeekStart=weekStartMonday(isoDate(now))||parseLocalDate(WORK_YEAR_START_2026); $('reportYear').value=now.getFullYear(); $('reportMonth').value=now.toISOString().slice(0,7); if($('dashYear'))$('dashYear').value=now.getFullYear(); if($('dashMonth'))$('dashMonth').value=now.toISOString().slice(0,7); $('calendarMonth').value=now.toISOString().slice(0,7); updateDashboardControls(); renderAll(); loadBackupFields(); show('Dashboard')}
init();
