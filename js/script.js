const sampleHoldings = [
  {name:"Apple Inc.",ticker:"AAPL",category:"Technology",price:241.85,shares:120,value:29022,returnPct:12.45},
  {name:"NVIDIA Corp.",ticker:"NVDA",category:"Technology",price:138.25,shares:150,value:20737.50,returnPct:24.80},
  {name:"Microsoft",ticker:"MSFT",category:"Technology",price:425.22,shares:65,value:27639.30,returnPct:8.62},
  {name:"Amazon",ticker:"AMZN",category:"Consumer",price:219.40,shares:80,value:17552,returnPct:-2.14}
];

function money(value){
  return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);
}

function renderHoldings(items){
  const body=document.getElementById("holdingsBody");
  body.innerHTML="";
  if(!items.length){
    body.innerHTML='<tr><td colspan="5" class="text-center py-4">No matching assets found.</td></tr>';
  }else{
    items.forEach(item=>{
      const tr=document.createElement("tr");
      const logoClass=item.ticker==="AAPL"?"apple":item.ticker==="NVDA"?"nvidia":item.ticker==="MSFT"?"microsoft":"amazon";
      const logo=item.ticker==="AAPL"?'<i class="bi bi-apple"></i>':item.ticker==="NVDA"?"N":item.ticker==="MSFT"?"M":"a";
      tr.innerHTML=`<td><div class="asset-cell"><span class="asset-logo ${logoClass}">${logo}</span><span><strong>${item.name}</strong><small>${item.ticker} · ${item.category}</small></span></div></td><td>${money(item.price)}</td><td>${item.shares}</td><td class="value-cell">${money(item.value)}</td><td><span class="return-pill ${item.returnPct>=0?"up":"down"}">${item.returnPct>=0?"+":""}${item.returnPct.toFixed(2)}%</span></td>`;
      body.appendChild(tr);
    });
  }
  document.getElementById("rowCount").textContent=items.length;
}

document.getElementById("assetSearch").addEventListener("input",event=>{
  const q=event.target.value.toLowerCase();
  renderHoldings(sampleHoldings.filter(item=>[item.name,item.ticker,item.category].some(v=>v.toLowerCase().includes(q))));
});

document.getElementById("exportBtn").addEventListener("click",()=>{
  const columns=["Asset","Ticker","Category","Price","Shares","Market Value","Return (%)"];
  const rows=sampleHoldings.map(x=>[x.name,x.ticker,x.category,x.price,x.shares,x.value,x.returnPct]);
  const csv=[columns,...rows].map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download="investpro-holdings.csv";a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("menuToggle").addEventListener("click",()=>{
  document.getElementById("sidebar").classList.toggle("open");
});
document.querySelectorAll(".side-link[href^='#']").forEach(link=>{
  link.addEventListener("click",()=>{
    document.querySelectorAll(".side-link").forEach(item=>item.classList.remove("active"));
    link.classList.add("active");
    document.getElementById("sidebar").classList.remove("open");
  });
});

const chartLabels={
  "3":["Sep","Oct","Nov"],
  "6":["Jun","Jul","Aug","Sep","Oct","Nov"],
  "12":["Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov"]
};
const chartValues={
  "3":[226400,233800,248560],
  "6":[198200,204500,201800,219400,231800,248560],
  "12":[180300,184600,190100,188900,196400,201200,198200,204500,201800,219400,231800,248560]
};
let growthChart;
function drawGrowth(period){
  const ctx=document.getElementById("growthChart");
  if(growthChart)growthChart.destroy();
  const gradient=ctx.getContext("2d").createLinearGradient(0,0,0,220);
  gradient.addColorStop(0,"rgba(56,104,237,.22)");
  gradient.addColorStop(1,"rgba(56,104,237,0)");
  growthChart=new Chart(ctx,{
    type:"line",
    data:{labels:chartLabels[period],datasets:[{data:chartValues[period],borderColor:"#3868ed",backgroundColor:gradient,fill:true,tension:.38,borderWidth:2.5,pointRadius:0,pointHoverRadius:5,pointHoverBackgroundColor:"#3868ed"}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{displayColors:false,callbacks:{label:context=>money(context.parsed.y)}}},scales:{x:{grid:{display:false},ticks:{color:"#9aa5b6",font:{family:"DM Sans",size:9}}},y:{grid:{color:"#eef1f6"},ticks:{color:"#9aa5b6",font:{family:"DM Sans",size:9},callback:value=>"$"+Math.round(value/1000)+"k"}}}}
  });
}
drawGrowth("6");
document.getElementById("periodSelect").addEventListener("change",event=>drawGrowth(event.target.value));

new Chart(document.getElementById("allocationChart"),{
  type:"doughnut",
  data:{labels:["Stocks","Bonds","ETFs","Cash"],datasets:[{data:[58,22,14,6],backgroundColor:["#3c6bea","#8c75d9","#f0ae63","#46b99b"],borderWidth:0,hoverOffset:5}]},
  options:{responsive:true,maintainAspectRatio:false,cutout:"76%",plugins:{legend:{display:false},tooltip:{callbacks:{label:context=>context.label+": "+context.parsed+"%"}}}}
});
renderHoldings(sampleHoldings);