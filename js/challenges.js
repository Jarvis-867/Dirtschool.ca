// 365 fixed field problems. Use integer centimetres and cents for exact answers.
window.fieldQuestion=function(day){
 const index=((day%365)+365)%365,i=Math.floor(index/12),t=index%12
 const n=i+10,a=i%5+2,b=i%4+2,eg=10000+i*13,d=(i%2?-1:1)*(i+6)
 const m=x=>(x/100).toFixed(2),rows=[
 ['Cut or fill','Existing ground',m(eg)+' m','Design',m(eg-d)+' m','How much earthwork? Use positive for cut and negative for fill.','cm',d,'Subtract design from existing ground.',m(eg)+' − '+m(eg-d)+' m gives '+Math.abs(d)+' cm of '+(d>0?'cut':'fill')+'.','/cut-or-fill'],
 ['Ditch section','Depth',a+' m','Base',n+' m','On this drawing each side runs '+b+' horizontal for 1 vertical. Find the full top width.','m',n+2*a*b,'Add both side runs to the base.',n+' + 2 × '+a+' × '+b+' = '+(n+2*a*b)+' m. Geometry only.','/training#ditch'],
 ['Spot elevation','Pad edge',m(eg)+' m','Horizontal run',n+' m','The road falls '+a+'%. What is the design elevation at the end?','m',(eg-n*a)/100,'A 1% fall drops 1 cm per horizontal metre.',n+' × '+a+' = '+n*a+' cm of fall. Subtract from the pad edge.','/training#plan'],
 ['Laser rod','Target rod',m(n+120)+' m','Actual rod',m(n+120+d)+' m','Same level beam, upright rod reading up from the foot. How high is the ground relative to target? Use negative for low.','cm',-d,'A bigger reading means lower ground.','Target rod minus actual rod = '+(-d)+' cm.','/laser-level'],
 ['Haul trips','Loose volume',n*11+3+' m³','Capacity',a+8+' m³','How many trips by volume? Include the last partial load.','trips',Math.ceil((n*11+3)/(a+8)),'Divide by capacity and round up.',(n*11+3)+' ÷ '+(a+8)+' rounds up to '+Math.ceil((n*11+3)/(a+8))+'. Check payload separately.','https://dirtcalculator.ca/truck-load-calculator/'],
 ['GPS offset','Design',m(eg)+' m','Edge',m(eg+d)+' m','Target is '+a+' cm below design. Enter the change to reach target. Positive raises the edge.','cm',-a-d,'Subtract the offset from design first.','Target '+m(eg-a)+' m minus edge '+m(eg+d)+' m.','/training#gps'],
 ['Decimal feet','Plan dimension',(n/10).toFixed(1)+' ft','Conversion','12 in / ft','Convert the entire dimension to inches.','in',n*12/10,'Multiply feet by twelve.',(n/10)+' × 12 = '+n*12/10+' in.','/blog/heavy-equipment-operator-math'],
 ['Bank to loose','Bank volume',n*10+' m³','Swell',a*5+'%','How much loose material will you haul?','m³',n*10+n*a/2,'Add the swell volume to the original volume.',n*10+' + '+n*a/2+' = '+(n*10+n*a/2)+' loose m³.','https://dirtcalculator.ca/swell-shrinkage-calculator/'],
 ['Grade stake','Hub elevation',m(eg)+' m','Stake','F '+n+' cm','The survey crew confirms fill is measured up from the hub. What is the design elevation?','m',(eg+n)/100,'Add fill to the confirmed reference.',m(eg)+' + '+m(n)+' = '+m(eg+n)+' m.','/grade-stakes'],
 ['Fuel budget','Burn rate',n+' L/h','Diesel','CAD $1.65/L','What will diesel cost for '+(a+4)+' operating hours?','CAD',n*(a+4)*165/100,'Multiply litres per hour by hours, then by price.',n*(a+4)+' L × $1.65/L.','https://dirtcalculator.ca/fuel-cost-calculator/'],
 ['Material loads','Payload cap',n+' t','Loose density','2 t/m³','The box holds 25 m³. How much fits under both example limits?','m³',n/2,'Divide tonnes by tonnes per cubic metre. Compare with box size.',n+' ÷ 2 = '+n/2+' m³, below the box limit.','https://dirtcalculator.ca/planner'],
 ['Pad excavation','Length',n+' m','Width',a+' m','Strip a uniform 250 mm. Find the volume in place.','bank m³',n*a/4,'Convert millimetres to metres before multiplying.',n+' × '+a+' × 0.25 = '+n*a/4+' bank m³.','https://dirtcalculator.ca/cut-fill-calculator/']
 ]
 const [title,l,x,r,y,prompt,unit,answer,hint,why,url]=rows[t]
 return {index,title,l,x,r,y,prompt,unit,answer,hint,why,url}
}
