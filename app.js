
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let budgets = {Food:20000,Transport:10000,Bills:15000,Shopping:8000,Other:5000};

function save(){
localStorage.setItem('transactions',JSON.stringify(transactions));
}

function addTransaction(){
const desc=document.getElementById('desc').value;
const amount=parseFloat(document.getElementById('amount').value);
const type=document.getElementById('type').value;
const category=document.getElementById('category').value;
const recurring=document.getElementById('recurring').checked;

if(!desc||!amount)return;

transactions.push({desc,amount,type,category,recurring,date:new Date()});
save();
updateUI();
}

function updateUI(){
let income=0,expense=0;
const list=document.getElementById('list');
list.innerHTML='';

transactions.forEach((t,i)=>{
if(t.type==='income') income+=t.amount;
else expense+=t.amount;

let li=document.createElement('li');
li.innerHTML=`${t.desc} (${t.category}) <span>${t.amount}</span>`;
li.onclick=()=>{transactions.splice(i,1);save();updateUI();};
list.appendChild(li);
});

document.getElementById('income').innerText=income;
document.getElementById('expense').innerText=expense;
document.getElementById('balance').innerText=income-expense;

renderBudgets();
renderInsights(income,expense);
renderChart(income,expense);
}

function renderBudgets(){
let html="";
Object.keys(budgets).forEach(cat=>{
let spent=transactions.filter(t=>t.category===cat && t.type==='expense')
.reduce((a,b)=>a+b.amount,0);
let percent=Math.min((spent/budgets[cat])*100,100);
html+=`<div><strong>${cat}</strong> ${spent}/${budgets[cat]}
<div style="height:8px;background:#333;border-radius:5px;overflow:hidden;">
<div style="width:${percent}%;height:8px;background:linear-gradient(135deg,#00c6ff,#0072ff);"></div>
</div></div><br>`;
});
document.getElementById('budgetStatus').innerHTML=html;
}

function renderInsights(income,expense){
let text="";
if(expense>income) text="Warning: You are overspending this month.";
else if(income-expense>10000) text="Excellent savings performance.";
else text="Your spending is under control.";
document.getElementById('insights').innerText=text;
}

function renderChart(income,expense){
const ctx=document.getElementById('chart').getContext('2d');
if(window.chart)window.chart.destroy();
window.chart=new Chart(ctx,{
type:'doughnut',
data:{labels:['Income','Expense'],datasets:[{data:[income,expense]}]},
options:{responsive:true,maintainAspectRatio:false}
});
}

function exportCSV(){
let csv="Description,Amount,Type,Category\n";
transactions.forEach(t=>{
csv+=`${t.desc},${t.amount},${t.type},${t.category}\n`;
});
let blob=new Blob([csv],{type:'text/csv'});
let url=URL.createObjectURL(blob);
let a=document.createElement('a');
a.href=url;a.download="moneyflow.csv";a.click();
}

function exportJSON(){
let blob=new Blob([JSON.stringify(transactions)],{type:'application/json'});
let url=URL.createObjectURL(blob);
let a=document.createElement('a');
a.href=url;a.download="moneyflow.json";a.click();
}

updateUI();
