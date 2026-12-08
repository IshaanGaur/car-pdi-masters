// Tests firestore.rules in the Firestore emulator: website bookings for every plan
// (Standard, Comprehensive, Luxury, EV) are accepted with the right prices and
// refused with wrong prices, TEST mode or unknown plans; strangers cannot read,
// change or delete bookings or change pricing. Exits 1 on any unexpected result.
// Run: firebase emulators:exec --only firestore --project demo-cpm "node scripts/firestore-rules-test.mjs"
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {readFileSync} from 'fs';
import {doc,setDoc,addDoc,collection,getDoc,updateDoc,deleteDoc,serverTimestamp} from 'firebase/firestore';
const file=process.argv[2]||'firestore.rules';
const env=await initializeTestEnvironment({projectId:'demo-cpm-'+file.replace(/\W/g,''),firestore:{rules:readFileSync(file,'utf8'),host:'127.0.0.1',port:8089}});
await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();
 await setDoc(doc(d,'pricing/current'),{balanceAmount:1500,bookingAmount:499,comprehensiveBalanceAmount:2000,comprehensiveBookingAmount:499,comprehensiveFinalAmount:2499,comprehensivePrice:2499,comprehensiveTaxAmount:0,finalAmount:1999,paymentMode:'LIVE',servicePrice:1999,taxAmount:0,totalServicePrice:1999});
 await setDoc(doc(d,'locations/dwarka'),{status:'ACTIVE',enabledForOrders:true});
 await setDoc(doc(d,'bookings/existing'),{customerName:'x',bookingStatus:'PAYMENT_PENDING'});});
const db=env.unauthenticatedContext().firestore();
const base=(o)=>({customerName:'T',customerPhone:'9999999999',customerEmail:'',inspectionType:'New Car PDI',vehicleMakeModel:'X',inspectionLocation:'Dwarka',locationSlug:'dwarka',inspectionDate:'2026-12-20',timeSlot:'10',bookingId:'CPM-1',bookingStatus:'PAYMENT_PENDING',bookingPaymentStatus:'PENDING',balancePaymentStatus:'PENDING',paymentMode:'LIVE',currency:'INR',source:'WEBSITE',createdAt:serverTimestamp(),updatedAt:serverTimestamp(),...o});
const cases=[
 ['standard 1999/499',true,{packageId:'standard-pdi',totalServicePrice:1999,finalAmount:1999,bookingAmount:499,balanceAmount:1500}],
 ['comprehensive 2499/499',true,{packageId:'comprehensive-360-pdi',totalServicePrice:2499,finalAmount:2499,bookingAmount:499,balanceAmount:2000}],
 ['luxury 4999/1999',true,{packageId:'luxury-car-pdi',totalServicePrice:4999,finalAmount:4999,bookingAmount:1999,balanceAmount:3000}],
 ['ev 2999/499',true,{packageId:'ev-car-pdi',totalServicePrice:2999,finalAmount:2999,bookingAmount:499,balanceAmount:2500}],
 ['BAD standard ₹1',false,{packageId:'standard-pdi',totalServicePrice:1999,bookingAmount:1,balanceAmount:1998}],
 ['BAD luxury ₹1 booking',false,{packageId:'luxury-car-pdi',totalServicePrice:4999,bookingAmount:1,balanceAmount:4998}],
 ['BAD luxury cheap total',false,{packageId:'luxury-car-pdi',totalServicePrice:2000,bookingAmount:1999,balanceAmount:1}],
 ['BAD ev ₹1',false,{packageId:'ev-car-pdi',totalServicePrice:2999,bookingAmount:1,balanceAmount:2998}],
 ['BAD ev balance mismatch',false,{packageId:'ev-car-pdi',totalServicePrice:2999,bookingAmount:499,balanceAmount:0}],
 ['BAD TEST mode',false,{packageId:'standard-pdi',totalServicePrice:1999,bookingAmount:499,balanceAmount:1500,paymentMode:'TEST'}],
 ['BAD unknown plan',false,{packageId:'free-pdi',totalServicePrice:0,bookingAmount:0,balanceAmount:0}],
];
let bad=0;
for(const [n,ok,o] of cases){let r;try{await addDoc(collection(db,'bookings'),base(o));r=true}catch(e){r=false}console.log((r===ok?'  ok ':'  XX ')+n+' -> '+(r?'allowed':'denied'));if(r!==ok)bad++}
for(const [n,fn] of [['read booking',()=>getDoc(doc(db,'bookings/existing'))],['update booking',()=>updateDoc(doc(db,'bookings/existing'),{bookingPaymentStatus:'PAID'})],['delete booking',()=>deleteDoc(doc(db,'bookings/existing'))],['write pricing',()=>setDoc(doc(db,'pricing/current'),{bookingAmount:1})]]){let r;try{await fn();r=true}catch(e){r=false}console.log((r?'  XX ':'  ok ')+'stranger '+n+' -> '+(r?'allowed':'denied'));if(r)bad++}
let r;try{await getDoc(doc(db,'pricing/current'));r=true}catch{r=false}console.log((r?'  ok ':'  XX ')+'public read pricing');
console.log(file,'unexpected:',bad);await env.cleanup();process.exit(bad?1:0)
