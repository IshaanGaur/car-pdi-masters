import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(old,new):
    global s
    n=s.count(old); assert n==1,(n,old[:80]); s=s.replace(old,new)
# 1. initial state
rep('comprehensiveBookingAmount:"",serviceCharges:"0",taxApplicable:!1,taxRate:"",bookingAmount:"",paymentMode:"LIVE",serviceActive:!0})',
    'comprehensiveBookingAmount:"",serviceCharges:"0",taxApplicable:!1,taxRate:"",bookingAmount:"",paymentMode:"LIVE",serviceActive:!0,evPrice:"2999",evBooking:"499",luxuryPrice:"4999",luxuryBooking:"1999"})')
# 2. load from Firestore services map
rep('paymentMode:E.paymentMode||"LIVE",serviceActive:E.serviceActive!==!1})',
    'paymentMode:E.paymentMode||"LIVE",serviceActive:E.serviceActive!==!1,...(()=>{const sv=E.services||{},ev=sv.evCarPdi||{},lx=sv.luxuryCarPdi||{},ok=v=>v!=null&&v!==""&&Number.isFinite(Number(v));return{evPrice:ok(ev.price)?String(ev.price):"2999",evBooking:ok(ev.bookingAmount)?String(ev.bookingAmount):"499",luxuryPrice:ok(lx.price)?String(lx.price):"4999",luxuryBooking:ok(lx.bookingAmount)?String(lx.bookingAmount):"1999"}})()})')
# 3. calculations
rep('compBookingAmount:$,compBalanceAmount:q}}',
    'compBookingAmount:$,compBalanceAmount:q,evPrice:Number(s.evPrice||0),evBooking:Number(s.evBooking||0),evBalance:Number(s.evPrice||0)-Number(s.evBooking||0),luxuryPrice:Number(s.luxuryPrice||0),luxuryBooking:Number(s.luxuryBooking||0),luxuryBalance:Number(s.luxuryPrice||0)-Number(s.luxuryBooking||0)}}')
# 4. validation before save
rep('c("Comprehensive Booking Amount cannot be greater than the Comprehensive Final Amount.");return}try{',
    'c("Comprehensive Booking Amount cannot be greater than the Comprehensive Final Amount.");return}if(!Number.isFinite(C.evPrice)||C.evPrice<=0||!Number.isFinite(C.evBooking)||C.evBooking<=0||C.evBooking>C.evPrice){c("EV Car PDI: price and booking amount must be positive, and booking cannot be greater than the price.");return}if(!Number.isFinite(C.luxuryPrice)||C.luxuryPrice<=0||!Number.isFinite(C.luxuryBooking)||C.luxuryBooking<=0||C.luxuryBooking>C.luxuryPrice){c("Luxury Car PDI: price and booking amount must be positive, and booking cannot be greater than the price.");return}try{')
# 5. write to Firestore (merge:true keeps other services keys)
rep('paymentMode:s.paymentMode,serviceActive:s.serviceActive,currency:"INR",updatedAt:we()',
    'paymentMode:s.paymentMode,serviceActive:s.serviceActive,services:{evCarPdi:{name:"EV Car PDI",price:C.evPrice,bookingAmount:C.evBooking,balanceAmount:C.evBalance,active:!0},luxuryCarPdi:{name:"Luxury Car PDI",price:C.luxuryPrice,bookingAmount:C.luxuryBooking,balanceAmount:C.luxuryBalance,active:!0}},currency:"INR",updatedAt:we()')
rep('comprehensive ${C.compService}/${C.compFinalAmount}/${C.compBookingAmount}/${C.compBalanceAmount}`',
    'comprehensive ${C.compService}/${C.compFinalAmount}/${C.compBookingAmount}/${C.compBalanceAmount} | ev ${C.evPrice}/${C.evBooking}/${C.evBalance} | luxury ${C.luxuryPrice}/${C.luxuryBooking}/${C.luxuryBalance}`')
# 6. UI fields after Comprehensive Balance
inp=lambda label,key:'l.jsxs("div",{children:[l.jsx("span",{children:"%s"}),l.jsx("input",{type:"number",min:"0",value:s.%s,onChange:C=>e(E=>({...E,%s:C.target.value}))})]})'%(label,key,key)
rd=lambda label,expr:'l.jsxs("div",{children:[l.jsx("span",{children:"%s"}),l.jsx("div",{className:"read",children:At(%s)})]})'%(label,expr)
new=','.join([inp("EV Car PDI Price","evPrice"),inp("Luxury Car PDI Price","luxuryPrice"),inp("EV Car PDI Booking Amount","evBooking"),inp("Luxury Car PDI Booking Amount","luxuryBooking"),rd("EV Car PDI Balance Before Inspection","g.evBalance"),rd("Luxury Car PDI Balance Before Inspection","g.luxuryBalance")])
rep('l.jsx("span",{children:"Comprehensive Balance Before Inspection"}),l.jsx("div",{className:"read",children:At(g.compBalanceAmount)})]}),',
    'l.jsx("span",{children:"Comprehensive Balance Before Inspection"}),l.jsx("div",{className:"read",children:At(g.compBalanceAmount)})]}),'+new+',')
rep('children:"The website shows two plans: Standard PDI and Comprehensive 360° PDI',
    'children:"EV Car PDI and Luxury Car PDI are fixed packages (no service charges or tax added): Final Amount = Price, Balance = Price - Booking Amount. The website shows two plans: Standard PDI and Comprehensive 360° PDI')
open(dst,'w',encoding='utf-8').write(s)
print('patched OK')
