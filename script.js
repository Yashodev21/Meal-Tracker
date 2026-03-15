const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const calendarGrid = document.getElementById("calendarGrid");
const monthName = document.getElementById("monthName");
const monthSelect = document.getElementById("monthSelect");
const yearSelect = document.getElementById("yearSelect");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");
const doneList = document.getElementById("doneList");
const skippedList = document.getElementById("skippedList");
const reportMonthLabel = document.getElementById("reportMonthLabel");
const resetMonthBtn = document.getElementById("resetMonth");
let viewYear, viewMonth;

const STORAGE_KEY = "dinnerlog_v3";
let data = JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");

function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

function init(){
  const today=new Date();
  viewYear=today.getFullYear();
  viewMonth=today.getMonth();

  for(let y=viewYear-3;y<=viewYear+3;y++){ let opt=document.createElement("option"); opt.value=y; opt.textContent=y; yearSelect.appendChild(opt);}
  for(let m=0;m<12;m++){ let opt=document.createElement("option"); opt.value=m; opt.textContent=monthNames[m]; monthSelect.appendChild(opt);}
  yearSelect.value=viewYear;
  monthSelect.value=viewMonth;

  prevMonthBtn.onclick=()=>changeMonth(-1);
  nextMonthBtn.onclick=()=>changeMonth(1);
  monthSelect.onchange=()=>{ viewMonth=parseInt(monthSelect.value); render();}
  yearSelect.onchange=()=>{ viewYear=parseInt(yearSelect.value); render();}
  resetMonthBtn.onclick=resetMonthData;

  render();
}

function changeMonth(offset){
  viewMonth+=offset;
  if(viewMonth<0){viewMonth=11; viewYear--;}
  if(viewMonth>11){viewMonth=0; viewYear++;}
  monthSelect.value=viewMonth;
  yearSelect.value=viewYear;
  render();
}

function render(){
  const key=`${viewYear}-${String(viewMonth+1).padStart(2,"0")}`;
  const monthData = data[key]||{};
  monthName.textContent=`${monthNames[viewMonth]} ${viewYear}`;
  reportMonthLabel.textContent=`${monthNames[viewMonth]} ${viewYear}`;
  calendarGrid.innerHTML="";

  const firstDay = new Date(viewYear,viewMonth,1).getDay();
  const daysInMonth = new Date(viewYear,viewMonth+1,0).getDate();

  for(let i=0;i<firstDay;i++){ let el=document.createElement("div"); el.className="date-cell"; el.style.background="transparent"; el.style.cursor="default"; calendarGrid.appendChild(el); }

  for(let d=1; d<=daysInMonth; d++){
    const btn=document.createElement("div");
    btn.className="date-cell";
    btn.textContent=d;
    if(monthData[d]==="done") btn.classList.add("done");
    if(monthData[d]==="skipped") btn.classList.add("skipped");
    btn.onclick=()=>{ toggleDay(key,d);}
    calendarGrid.appendChild(btn);
  }

  updateReport(key);
}

function toggleDay(monthKey, day){
  data[monthKey]=data[monthKey]||{};
  const cur=data[monthKey][day];
  if(!cur) data[monthKey][day]="done";
  else if(cur==="done") data[monthKey][day]="skipped";
  else delete data[monthKey][day];
  if(Object.keys(data[monthKey]).length===0) delete data[monthKey];
  save();
  render();
}

function updateReport(key){
  const monthData=data[key]||{};
  const done=[], skipped=[];
  for(const [d,s] of Object.entries(monthData)){ if(s==="done") done.push(d); else if(s==="skipped") skipped.push(d);}
  doneList.textContent=done.length?done.join(", "):"—";
  skippedList.textContent=skipped.length?skipped.join(", "):"—";
}

function resetMonthData(){
  const key=`${viewYear}-${String(viewMonth+1).padStart(2,"0")}`;
  if(confirm(`Reset all data for ${monthNames[viewMonth]} ${viewYear}?`)){
    delete data[key]; save(); render();
  }
}

window.addEventListener('DOMContentLoaded',init);
