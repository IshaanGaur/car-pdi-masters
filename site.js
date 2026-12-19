(function(){
  /* Legacy navigation compatibility
   * Older location pages may still point to previous homepage anchors.
   * Current homepage anchors are #process and #faq.
   */
  const LEGACY_HASHES={
    '/#how-it-works':'/#process',
    '/#faqs':'/#faq'
  };

  function setupLegacyNavigation(){

    document.addEventListener('click',event=>{

      const link=event.target.closest?.('a[href]');

      if(!link) return;

      const target=link.getAttribute('href');

      const replacement=
        LEGACY_HASHES[target];

      if(!replacement) return;

      event.preventDefault();

      window.location.href=replacement;
    });

    const current=
      window.location.pathname+
      window.location.hash;

    const replacement=
      LEGACY_HASHES[current];

    if(replacement){
      window.history.replaceState(
        null,
        '',
        replacement
      );
    }
  }

  setupLegacyNavigation();
  const firebaseConfig={apiKey:'AIzaSyD60AqqE6Hs6GlEORAkCa-UydrEtTg1P5w',authDomain:'car-pdi-masters.firebaseapp.com',projectId:'car-pdi-masters',storageBucket:'car-pdi-masters.firebasestorage.app',messagingSenderId:'540105751171',appId:'1:540105751171:web:5edba36edd0effcccb79b6',measurementId:'G-BGWPW2HG1J'};
  const fallback={paymentMode:'LIVE',serviceActive:true,currency:'INR',servicePrice:1999,finalAmount:1999,bookingAmount:499,balanceAmount:1500,comprehensivePrice:2499,comprehensiveFinalAmount:2499,comprehensiveBookingAmount:499,comprehensiveBalanceAmount:2000};
  const money=n=>'\u20B9'+Number(n||0).toLocaleString('en-IN');
  let dbPromise;
  async function db(){
    if(!dbPromise) dbPromise=Promise.all([
      import('https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js'),
      import('https://www.gstatic.com/firebasejs/12.0.0/firebase-functions.js')
    ]).then(([appMod,fs,functions])=>{const app=appMod.getApps()[0]||appMod.initializeApp(firebaseConfig);return{app,db:fs.getFirestore(app),fs,functions}});
    return dbPromise;
  }
  window.CPM_FIREBASE_READY=db;
  function luxuryPricing(p){
    const svc=p?.services?.luxuryCarPdi||{};
    const validNumber=(v)=>v!=null&&v!==''&&Number.isFinite(Number(v));
    const total=validNumber(svc.price)?Number(svc.price):4999;
    const booking=validNumber(svc.bookingAmount)?Number(svc.bookingAmount):1999;
    const balance=validNumber(svc.balanceAmount)?Number(svc.balanceAmount):total-booking;
    return total>0&&booking>0&&booking<=total&&balance>=0
      ? {total,booking,balance}
      : {total:4999,booking:1999,balance:3000};
  }
  // EV Car PDI package: read from pricing/current.services.evCarPdi (set from the admin panel).
  // Falls back to the owner's 2026-12-03 price: total ₹2,999, booking ₹499.
  function evPricing(p){
    const svc=p?.services?.evCarPdi||{};
    const validNumber=(v)=>v!=null&&v!==''&&Number.isFinite(Number(v));
    const total=validNumber(svc.price)?Number(svc.price):2999;
    const booking=validNumber(svc.bookingAmount)?Number(svc.bookingAmount):499;
    const balance=validNumber(svc.balanceAmount)?Number(svc.balanceAmount):total-booking;
    return total>0&&booking>0&&booking<=total&&balance>=0&&booking+balance===total
      ? {total,booking,balance}
      : {total:2999,booking:499,balance:2500};
  }
  function isEvType(v){return /^ev car(?: pdi)?$/i.test(String(v||'').trim());}
  window.CPM_IS_EV_TYPE=isEvType;
  function selectedBookingPricing(p){
    const type=String(document.getElementById('type')?.value||'').trim().toLowerCase();
    // Accept both the current label and the shorter legacy/live value "Luxury Car".
    const isLuxury=type==='luxury car pdi'||type==='luxury car';
    if(isEvType(type)) return evPricing(p);
    return isLuxury?luxuryPricing(p):null;
  }
  function apply(p){
    // Always normalize missing/invalid dashboard pricing to the known website fallback.
    // This prevents a transient/partial Firestore record from rendering ₹—.
    const raw=p&&typeof p==='object'?p:{};
    const validNumber=(v)=>v!=null&&v!==''&&Number.isFinite(Number(v));
    const source={
      ...fallback,
      ...raw,
      servicePrice:validNumber(raw.servicePrice)?Number(raw.servicePrice):fallback.servicePrice,
      finalAmount:validNumber(raw.finalAmount)?Number(raw.finalAmount):fallback.finalAmount,
      bookingAmount:validNumber(raw.bookingAmount)?Number(raw.bookingAmount):fallback.bookingAmount,
      balanceAmount:validNumber(raw.balanceAmount)?Number(raw.balanceAmount):fallback.balanceAmount,
      comprehensivePrice:validNumber(raw.comprehensivePrice)?Number(raw.comprehensivePrice):fallback.comprehensivePrice,
      comprehensiveFinalAmount:validNumber(raw.comprehensiveFinalAmount)?Number(raw.comprehensiveFinalAmount):fallback.comprehensiveFinalAmount,
      comprehensiveBookingAmount:validNumber(raw.comprehensiveBookingAmount)?Number(raw.comprehensiveBookingAmount):fallback.comprehensiveBookingAmount,
      comprehensiveBalanceAmount:validNumber(raw.comprehensiveBalanceAmount)?Number(raw.comprehensiveBalanceAmount):fallback.comprehensiveBalanceAmount
    };
    const basePrice=Number(source.servicePrice);
    const charges=validNumber(raw.serviceCharges)?Number(raw.serviceCharges):0;
    const taxApplicable=String(raw.taxApplicable||'NO').toUpperCase()==='YES';
    const taxAmount=taxApplicable&&validNumber(raw.taxAmount)?Number(raw.taxAmount):0;
    const finalAmount=validNumber(raw.finalAmount)?Number(raw.finalAmount):(basePrice+charges+taxAmount);
    const booking=Number(source.bookingAmount);
    const balance=validNumber(raw.balanceAmount)?Number(raw.balanceAmount):finalAmount-booking;
    const compTotal=Number(source.comprehensiveFinalAmount);
    const compBalance=validNumber(raw.comprehensiveBalanceAmount)?Number(raw.comprehensiveBalanceAmount):compTotal-Number(source.comprehensiveBookingAmount);
    const compBooking=Number(source.comprehensiveBookingAmount);
    const compReady=Number.isFinite(compTotal)&&Number.isFinite(compBalance)&&Number.isFinite(compBooking)&&compBooking>0&&compBooking<=compTotal;
    PLAN_PRICES['standard-pdi']={total:finalAmount,booking,balance};
    PLAN_PRICES['comprehensive-360-pdi']=compReady?{total:compTotal,booking:compBooking,balance:compBalance}:null;
    const chosen=PLAN_PRICES[selectedPlan]||PLAN_PRICES['standard-pdi'];
    const luxury=selectedBookingPricing(source);
    const values=luxury
      ? {service:luxury.total,balance:luxury.balance,booking:luxury.booking,standard:finalAmount,'standard-booking':booking,'standard-balance':balance,comprehensive:compReady?compTotal:fallback.comprehensiveFinalAmount,'comprehensive-booking':compReady?compBooking:fallback.comprehensiveBookingAmount,'comprehensive-balance':compReady?compBalance:fallback.comprehensiveBalanceAmount,'luxury-service':luxuryPricing(source).total,'luxury-booking':luxuryPricing(source).booking,'luxury-balance':luxuryPricing(source).balance,'ev-service':evPricing(source).total,'ev-booking':evPricing(source).booking}
      : {service:chosen.total,balance:chosen.balance,booking:chosen.booking,standard:finalAmount,'standard-booking':booking,'standard-balance':balance,comprehensive:compReady?compTotal:fallback.comprehensiveFinalAmount,'comprehensive-booking':compReady?compBooking:fallback.comprehensiveBookingAmount,'comprehensive-balance':compReady?compBalance:fallback.comprehensiveBalanceAmount,'luxury-service':source.services?.luxuryCarPdi?.price??4999,'luxury-booking':source.services?.luxuryCarPdi?.bookingAmount??1999,'luxury-balance':source.services?.luxuryCarPdi?.balanceAmount??3000,'ev-service':evPricing(source).total,'ev-booking':evPricing(source).booking};
    document.querySelectorAll('[data-price]').forEach(el=>{const val=values[el.dataset.price]; el.textContent=validNumber(val)?money(val):'₹—'});
    document.querySelectorAll('[data-plan-name]').forEach(el=>{el.textContent=PLANS[selectedPlan].name});
    if(typeof window.CPM_SYNC_LUXURY_PACKAGE_UI==='function') window.CPM_SYNC_LUXURY_PACKAGE_UI();
    const activePkg=packageForType(document.getElementById('type')?.value)||selectedPlan;
    document.querySelectorAll('input[name="plan"]').forEach(r=>{r.checked=r.value===activePkg; const off=(PLANS[r.value]?!PLAN_PRICES[r.value]:false)||!allowedPackage(r.value); r.disabled=off; r.closest('label')?.classList.toggle('plan-unavailable',off)});
    document.querySelectorAll('[data-service-price]').forEach(el=>{const key=el.dataset.servicePrice; const svc=source.services&&source.services[key]; const serviceValue=validNumber(svc?.price)?Number(svc.price):basePrice; el.textContent=money(serviceValue)});
    const priceInput=document.getElementById('bookingPrice'); if(priceInput) priceInput.value=luxury?luxury.total:chosen.total;
    const bookingInput=document.getElementById('bookingAmount'); if(bookingInput) bookingInput.value=luxury?luxury.booking:chosen.booking;
    const balanceInput=document.getElementById('balanceAmount'); if(balanceInput) balanceInput.value=luxury?luxury.balance:chosen.balance;
    lastPricing=source;
    window.CPM_PRICING={...source,defaultServicePrice:luxury?luxury.total:chosen.total,bookingAmount:luxury?luxury.booking:chosen.booking,balanceAmount:luxury?luxury.balance:chosen.balance};
    return window.CPM_PRICING;
  }

  // Two inspection plans: Standard PDI and Comprehensive 360° PDI.
  // Prices come from the dashboard Pricing screen (pricing/current); each plan has its own booking amount.
  const PLANS={
    'standard-pdi':{name:'Standard PDI'},
    'comprehensive-360-pdi':{name:'Comprehensive 360° PDI'}
  };
  const PLAN_PRICES={};
  let selectedPlan='standard-pdi', lastPricing=null;
  const CAR_TYPES={new:'New Car PDI',used:'Used Car Inspection'};
  // Car-based package lock: a luxury car can only book Luxury Car PDI, an electric car only EV Car PDI,
  // and a regular car only Standard or Comprehensive. 'Other' or a not-yet-chosen model is not locked.
  function carCategory(){
    const make=document.getElementById('carMake')?.value||'', model=document.getElementById('carModel')?.value||'';
    const cars=window.CPM_CARS;
    if(!cars) return null;
    if(make&&cars.luxuryMakes[make]) return 'luxury';
    const v=id=>document.getElementById(id)?.value||'', variantSel=v('variant');
    // Fuel type chosen in the form (added 19 Dec after an EV booked as Standard PDI).
    if(v('fuelType')==='Electric (EV)') return 'ev';
    // A customer may type "EV" / "electric" in the Other model or Other variant box (19 Dec: XUV 3XO typed as "Ev car" came in as Standard PDI).
    const typed=[make==='Other'?v('otherMake'):'',model==='Other'?v('otherModel'):'',variantSel==='Other'?v('otherVariant'):variantSel].join(' ');
    if(/(^|[^a-z])(ev|bev|electric)([^a-z]|$)/i.test(typed)) return 'ev';
    if(!make||make==='Other'||!model||model==='Other') return null;
    return cars.category(make,model)||'regular';
  }
  function allowedPackage(value){
    const cat=carCategory();
    if(!cat) return true;
    if(cat==='luxury') return value==='luxury-car-pdi';
    if(cat==='ev') return value==='ev-car-pdi';
    return value==='standard-pdi'||value==='comprehensive-360-pdi';
  }
  function enforceCarPackage(){
    const type=document.getElementById('type'); if(!type) return;
    // A model that is electric in the car list fills the fuel type for the customer.
    const fuel=document.getElementById('fuelType'), mk=document.getElementById('carMake')?.value||'', md=document.getElementById('carModel')?.value||'';
    if(fuel&&window.CPM_CARS){
      const evModel=!!(mk&&md&&md!=='Other'&&window.CPM_CARS.category(mk,md)==='ev');
      if(evModel&&fuel.value!=='Electric (EV)'){fuel.value='Electric (EV)';fuel.dataset.auto='1'}
      // Clear a fuel type we filled ourselves once the customer picks a non-electric model.
      else if(!evModel&&fuel.dataset.auto){fuel.value='';delete fuel.dataset.auto}
    }
    const cat=carCategory();
    const lockType=cat==='luxury'?'Luxury Car PDI':cat==='ev'?'EV Car PDI':null;
    Array.from(type.options).forEach(o=>{
      if(!o.value){o.disabled=false;return}
      const pkg=packageForType(o.value);
      o.disabled=lockType?o.value!==lockType:(cat==='regular'&&!!pkg);
    });
    let changed=false;
    if(lockType&&type.value!==lockType){type.value=lockType;changed=true}
    else if(cat==='regular'&&packageForType(type.value)){type.value='';changed=true}
    // A type the car lock chose is cleared again when the car changes to one without that lock.
    else if(!lockType&&type.dataset.autoLocked&&type.value===type.dataset.autoLocked){type.value='';changed=true}
    if(lockType) type.dataset.autoLocked=lockType; else delete type.dataset.autoLocked;
    if(cat==='regular'&&!PLANS[selectedPlan]) selectedPlan='standard-pdi';
    const note=document.getElementById('carPackageNote');
    if(note){note.hidden=!lockType;note.textContent=cat==='luxury'?'Luxury car selected: the Luxury Car PDI package applies.':cat==='ev'?'Electric car selected: the EV Car PDI package applies.':''}
    if(changed) type.dispatchEvent(new Event('change'));
    else apply(lastPricing||fallback);
  }
  window.CPM_ENFORCE_CAR_PACKAGE=enforceCarPackage;
  // EV Car PDI and Luxury Car PDI are fixed packages tied to the inspection type.
  const PACKAGE_TYPES={'ev-car-pdi':'EV Car PDI','luxury-car-pdi':'Luxury Car PDI'};
  function packageForType(v){
    if(isEvType(v)) return 'ev-car-pdi';
    if(/^luxury car(?: pdi)?$/i.test(String(v||'').trim())) return 'luxury-car-pdi';
    return null;
  }
  function choosePlan(plan,car){
    const type=document.getElementById('type');
    if(PACKAGE_TYPES[plan]){
      if(type&&type.value!==PACKAGE_TYPES[plan]){type.value=PACKAGE_TYPES[plan];type.dispatchEvent(new Event('change'))}
      apply(lastPricing||fallback);
      return;
    }
    if(PLANS[plan]){
      selectedPlan=plan;
      // Leaving a fixed package: ask the customer to pick the inspection type again.
      if(type&&packageForType(type.value)){type.value='';type.dispatchEvent(new Event('change'))}
    }
    if(type&&CAR_TYPES[car]&&(!type.value||Object.values(CAR_TYPES).includes(type.value))){type.value=CAR_TYPES[car];type.dispatchEvent(new Event('change'))}
    if(car) setCarTab(car);
    apply(lastPricing||fallback);
  }
  function setCarTab(car){
    document.querySelectorAll('.cpm-plans').forEach(el=>el.dataset.car=car);
    document.querySelectorAll('[data-car-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.carTab===car)));
  }
  function setupPlans(){
    if(window.CPM_PLANS_BOUND) return; window.CPM_PLANS_BOUND=true;
    document.addEventListener('click',e=>{
      const tab=e.target.closest?.('[data-car-tab]'); if(tab){setCarTab(tab.dataset.carTab);return}
      const book=e.target.closest?.('[data-choose-plan]');
      if(book&&document.getElementById('booking')){choosePlan(book.dataset.choosePlan,book.dataset.car||document.querySelector('.cpm-plans')?.dataset.car)}
    });
    document.addEventListener('change',e=>{if(e.target.name==='plan') choosePlan(e.target.value)});
    const q=new URLSearchParams(location.search);
    // Payment page: show the plan saved with this booking.
    try{const b=JSON.parse(localStorage.getItem('cpm_booking')||'null');if(b&&b.bookingId&&b.bookingId===q.get('bookingId')&&PLANS[b.packageId])selectedPlan=b.packageId}catch(_){}
    if(!PLANS[q.get('plan')]&&!CAR_TYPES[q.get('car')]) return;
    const pick=()=>choosePlan(q.get('plan'),q.get('car'));
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',pick,{once:true}); else pick();
  }

  const CPM_MODELS={
    'Maruti Suzuki':['Alto K10','S-Presso','Celerio','Wagon R','Swift','Baleno','Dzire','Fronx','Brezza','Grand Vitara','Victoris','Ertiga','XL6','Invicto','e Vitara','Other'],
    'Hyundai':['Grand i10 Nios','i20','Aura','Exter','Venue','Creta','Verna','Alcazar','Tucson','Other'],
    'Tata':['Tiago','Tigor','Altroz','Punch','Nexon','Curvv','Harrier','Safari','Sierra','Tiago EV','Tigor EV','Punch EV','Nexon EV','Curvv EV','Other'],
    'Mahindra':['Bolero','Bolero Neo','Thar','Thar Roxx','Scorpio','Scorpio-N','XUV 3XO','XUV 7XO','XUV700','Marazzo','BE 6','XEV 9e','XEV 9S','Other'],
    'Toyota':['Glanza','Rumion','Urban Cruiser Taisor','Urban Cruiser Hyryder','Innova Crysta','Innova Hycross','Fortuner','Hilux','Camry','Other'],
    'Kia':['Sonet','Seltos','Carens','Syros','Other'],
    'Honda':['Amaze','City','Elevate','Other'],
    'MG':['Comet EV','Astor','Windsor EV','Hector','Gloster','ZS EV','Other'],
    'Skoda':['Slavia','Kushaq','Kylaq','Kodiaq','Superb','Other'],
    'Volkswagen':['Virtus','Taigun','Tiguan','Other'],
    'Renault':['Kwid','Triber','Kiger','Other'],
    'Nissan':['Magnite','Other'],
    'Citroën':['C3','C3 Aircross','Aircross X','Basalt','eC3','Other'],
    'Jeep':['Compass','Meridian','Other'],
    'Isuzu':['D-Max','MU-X','Other'],
    'BYD':['Atto 3','Seal','e6','Seal U','Other'],
    'BMW':['2 Series','3 Series','5 Series','7 Series','X1','X3','X5','X7','Other'],
    'Mercedes-Benz':['A-Class','C-Class','E-Class','S-Class','GLA','GLC','GLE','GLS','Other'],
    'Audi':['A4','A6','A8','Q3','Q5','Q7','Q8','Other'],
    'Volvo':['EX30','XC40','XC60','XC90','Other'],
    'Lexus':['ES','NX','RX','LX','LM','Other'],
    'Jaguar':['F-Pace','I-Pace','F-Type','Other'],
    'Land Rover':['Range Rover Evoque','Range Rover Velar','Range Rover Sport','Defender','Discovery','Other'],
    'Porsche':['Macan','Cayenne','911','Taycan','Other'],
    'MINI':['Cooper','Countryman','Other'],
    'Force Motors':['Gurkha','Trax Cruiser','Other']
  };
  // Preferred Date: the next 30 days, so past dates can't be chosen.
  function fillPreferredDates(){
    const select=document.getElementById('date'); if(!select) return;
    const today=new Date(); today.setHours(0,0,0,0);
    const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const day=i=>{const d=new Date(today); d.setDate(today.getDate()+i); return d};
    // CMS-published pages may use a date picker instead of the list: limit it to the same 30 days.
    if(select.tagName==='INPUT'){
      select.min=iso(day(0));select.max=iso(day(29));
      // Open the calendar when the box itself is tapped, not only the small icon.
      if(!select.dataset.pickerBound){select.dataset.pickerBound='1';select.addEventListener('click',()=>{try{select.showPicker?.()}catch(_){}})}
      return;
    }
    if(select.tagName!=='SELECT') return;
    const keep=select.value;
    select.innerHTML='<option value="">Select preferred date</option>';
    for(let i=0;i<30;i++){
      const d=day(i), o=document.createElement('option');
      o.value=iso(d);
      o.textContent=d.toLocaleDateString('en-IN',{weekday:'long',day:'2-digit',month:'short',year:'numeric'});
      select.appendChild(o);
    }
    if(keep) select.value=keep;
  }
  // Every page gets the same mobile menu button as the homepage (most pages only have the desktop links).
  function ensureMobileMenu(){
    const links=document.querySelector('header.nav nav.links'); if(!links) return;
    if(!links.id) links.id='main-navigation';
    if(document.querySelector('.menu-toggle')) return;
    const btn=document.createElement('button');
    btn.className='menu-toggle'; btn.type='button'; btn.textContent='☰';
    btn.setAttribute('aria-label','Open navigation'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls',links.id);
    links.parentNode.insertBefore(btn,links);
  }
  function setupHomepageUI(){
    ensureMobileMenu();
    fillPreferredDates();
    const menu=document.querySelector('.menu-toggle'), nav=document.getElementById('main-navigation');
    if(menu&&nav&&!menu.dataset.cpmNavBound){
      menu.dataset.cpmNavBound='true';
      menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
      nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));
    }
    const make=document.getElementById('carMake'), model=document.getElementById('carModel'), otherMakeWrap=document.getElementById('otherMakeWrap'), otherModelWrap=document.getElementById('otherModelWrap'), variant=document.getElementById('variant'), otherVariantWrap=document.getElementById('otherVariantWrap'), type=document.getElementById('type'), regWrap=document.getElementById('registrationWrap');
    if(make&&model&&!make.dataset.cpmBookingBound){
      make.dataset.cpmBookingBound='true';
      const fillModels=()=>{
        const cars=window.CPM_CARS;
        const rows=cars&&cars.models[make.value]?cars.models[make.value].concat('Other'):(CPM_MODELS[make.value]||[]);
        model.disabled=!make.value||make.value==='Other';
        model.innerHTML=make.value==='Other'?'<option value="">Enter model below</option>':rows.length?'<option value="">Select car model</option>':'<option value="">Select model</option>';
        rows.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x;model.appendChild(o)});
        otherMakeWrap?.classList.toggle('hidden-field',make.value!=='Other');
        if(make.value==='Other') document.getElementById('otherMake')?.focus();
        otherModelWrap?.classList.toggle('hidden-field',model.value!=='Other');
        updateVariant();
      };
      const updateVariant=()=>{
        const otherModel=model.value==='Other';
        otherModelWrap?.classList.toggle('hidden-field',!otherModel);
        const modelKey=otherModel?(document.getElementById('otherModel')?.value||'Other'):model.value;
        const known=window.CPM_CARS&&window.CPM_CARS.variants[make.value+'|'+model.value];
        const variants=known?known.concat('Other'):(modelKey&&modelKey!=='Other')?['Standard','Mid','Top','Other']:['Other'];
        variant.innerHTML='<option value="">Select variant if known</option>';
        variants.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x;variant.appendChild(o)});
        otherVariantWrap?.classList.toggle('hidden-field',variant.value!=='Other');
        enforceCarPackage();
      };
      make.addEventListener('change',fillModels); model.addEventListener('change',updateVariant);
      const useCarData=()=>{
        const cars=window.CPM_CARS; if(!cars) return;
        const current=make.value;
        make.innerHTML='<option value="">Select car make</option>';
        cars.order.concat('Other').forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x;make.appendChild(o)});
        if(current&&(cars.order.includes(current)||current==='Other')){make.value=current;fillModels()}
      };
      if(window.CPM_CARS) useCarData();
      else{const sc=document.createElement('script');sc.src='/assets/car-data.js?v=20261203c';sc.async=true;sc.onload=useCarData;document.head.appendChild(sc)}
      document.getElementById('otherModel')?.addEventListener('input',updateVariant);
      variant.addEventListener('change',()=>otherVariantWrap?.classList.toggle('hidden-field',variant.value!=='Other'));
      ['otherMake','otherModel','otherVariant'].forEach(id=>document.getElementById(id)?.addEventListener('input',()=>enforceCarPackage()));
      document.getElementById('fuelType')?.addEventListener('change',e=>{delete e.target.dataset.auto;enforceCarPackage()});
      variant.addEventListener('change',()=>enforceCarPackage());
      type?.addEventListener('change',()=>{
        const needs=['Used Car PDI','Used Car Inspection','Pre-Purchase Car Inspection'].includes(type.value);
        regWrap?.classList.toggle('hidden-field',!needs);
        const reg=document.getElementById('registrationNumber'); if(reg) reg.required=false;
        apply(lastPricing||fallback);
      });
    }
  }

  async function loadPricing(){try{const {db:firestoreDb,fs}=await db();const snap=await fs.getDoc(fs.doc(firestoreDb,'pricing','current'));return snap.exists()?apply(snap.data()):apply(fallback)}catch(e){console.warn('Live pricing unavailable; using website fallback.',e);return apply(fallback)}}
  const isCatchAll=n=>/^(other|all) /i.test(String(n||''));
  const normArea=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  function fillAreas(){
    const city=document.getElementById('city')?.value||'', list=document.getElementById('areaList'), note=document.getElementById('locationMsg');
    const rows=(window.CPM_LOCS||{})[city]||[];
    if(list) list.innerHTML=rows.filter(x=>!isCatchAll(x.name)).map(x=>{const o=document.createElement('option');o.value=x.name;return o.outerHTML}).join('');
    if(note) note.textContent=city?`Type your area in ${city}. Pick a suggestion or type any area, colony or sector.`:'Choose your city, then type your area. Any area in the city can be booked.';
  }
  // City + typed area. A known area uses its own record; any other area uses the city's "Other areas / All areas" record.
  function resolveLocation(city,area){
    const rows=(window.CPM_LOCS||{})[city]||[], hit=rows.find(x=>normArea(x.name)===normArea(area));
    if(hit) return {slug:hit.id,label:city==='Delhi'?hit.name:`${hit.name}, ${city}`,known:true};
    const all=rows.find(x=>isCatchAll(x.name));
    return all?{slug:all.id,label:city==='Delhi'?area:`${area}, ${city}`,known:false}:null;
  }
  async function loadLocations(){
    const select=document.getElementById('city'); if(!select) return;
    if(!select.dataset.bound){select.dataset.bound='1';select.addEventListener('change',fillAreas);setupMapsButton()}
    try{
      const {db:firestoreDb,fs}=await db();
      const snap=await fs.getDocs(fs.query(fs.collection(firestoreDb,'locations'),fs.where('status','==','ACTIVE'),fs.where('enabledForOrders','==',true)));
      const rows=snap.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.name);
      const cityOrder=['Delhi','Gurugram','Noida','Greater Noida','Ghaziabad','Faridabad'],rank=c=>{const i=cityOrder.indexOf(c);return i<0?cityOrder.length:i},groups={};
      rows.forEach(x=>{const city=x.city||'Delhi';(groups[city]=groups[city]||[]).push(x)});
      Object.values(groups).forEach(g=>g.sort((a,b)=>String(a.name).localeCompare(String(b.name),undefined,{numeric:true})));
      window.CPM_LOCS=groups;
      const prev=select.value;
      select.innerHTML='<option value="">Select city</option>'+Object.keys(groups).sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b)).map(c=>`<option>${c}</option>`).join('');
      if(prev&&groups[prev]) select.value=prev;
      select.disabled=rows.length===0;
      if(!rows.length){select.innerHTML='<option value="">No city currently accepting orders</option>';const note=document.getElementById('locationMsg');if(note)note.textContent='No location is currently accepting new bookings. Please call or WhatsApp us.'}
      else fillAreas();
    }catch(e){select.innerHTML='<option value="">Locations temporarily unavailable</option>';select.disabled=true;const note=document.getElementById('locationMsg');if(note)note.textContent='Please call or WhatsApp Car PDI Masters to confirm service availability.';console.warn('Live locations unavailable.',e)}
  }
  function setupMapsButton(){
    const btn=document.getElementById('useMyLocation'), out=document.getElementById('mapsMsg'), input=document.getElementById('mapsUrl');
    if(!btn||btn.dataset.bound) return; btn.dataset.bound='1';
    btn.addEventListener('click',()=>{
      if(!navigator.geolocation){if(out)out.textContent='Your browser cannot share location. Paste a Google Maps link instead.';return}
      if(out)out.textContent='Getting your location…';
      navigator.geolocation.getCurrentPosition(p=>{if(input)input.value=`https://www.google.com/maps?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`;if(out)out.textContent='Location added.'},()=>{if(out)out.textContent='Could not get your location. Allow location access, or paste a Google Maps link.'},{enableHighAccuracy:true,timeout:15000});
    });
  }

  setupHomepageUI();
  setupPlans();
  // Avoid loading Firebase pricing modules on pages that do not render dynamic pricing.
  // Booking/price pages still load pricing normally; informational pages skip the extra network work.
  if(document.querySelector('[data-price],[data-service-price]')) loadPricing();
  loadLocations();
  window.CPM_MONEY=money;
  window.CPM_SUBMIT_BOOKING=async function(e){
    e.preventDefault();
    if(typeof window.gtag==='function') window.gtag('event','booking_start',{event_category:'lead',lead_source:'website_booking_form',page_location:window.location.href});
    const f=e.target, get=id=>(document.getElementById(id)?.value||'').trim(), msg=document.getElementById('bookingMsg'), btn=f.querySelector('button[type="submit"]');
    const make=get('carMake'), model=get('carModel'), otherMake=get('otherMake'), otherModel=get('otherModel'), variantSelect=get('variant'), otherVariant=get('otherVariant');
    const data={name:get('name'),mobile:get('mobile'),email:get('email').toLowerCase(),type:get('type'),car:make==='Other'?(otherMake||'Other'):make+' '+model,vehicleMake:make,vehicleModel:model,otherMake,otherModel,variant:variantSelect==='Other'?(otherVariant||''):variantSelect,fuelType:get('fuelType'),dealer:'',address:get('address'),location:get('location'),date:get('date'),time:get('time'),notes:get('notes'),placeType:get('placeType'),city:get('city'),pincode:get('pincode'),mapsUrl:get('mapsUrl'),registrationNumber:get('registrationNumber')};
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)){if(msg)msg.textContent='Please enter a valid email address.';return false}
    if(!data.city){if(msg)msg.textContent='Please select your city.';return false};
    if(!data.location){if(msg)msg.textContent='Please type your area or locality.';return false};
    if(data.pincode&&!/^[1-9]\d{5}$/.test(data.pincode)){if(msg)msg.textContent='Please enter a valid 6-digit PIN code, or leave it empty.';return false};
    if(data.mapsUrl&&!/^https?:\/\/([a-z0-9-]+\.)*(google\.[a-z.]+|goo\.gl|maps\.app\.goo\.gl)\//i.test(data.mapsUrl)){if(msg)msg.textContent='That is not a Google Maps link. In Google Maps tap Share, then Copy link, and paste it here.';return false};
    if(document.getElementById('placeType')&&!data.placeType){if(msg)msg.textContent='Please choose where the car will be inspected (showroom, stockyard, doorstep and so on).';return false};
    if(!data.vehicleMake||data.vehicleMake==='Other'&&!data.otherMake){if(msg)msg.textContent='Please enter the car make.';return false}
    if(data.vehicleMake!=='Other'&&!data.vehicleModel){if(msg)msg.textContent='Please select the car model.';return false}
    {const cat=carCategory();
     if(cat==='luxury'&&data.type!=='Luxury Car PDI'){if(msg)msg.textContent='This is a luxury car, so the Luxury Car PDI package applies. Please choose Luxury Car PDI.';return false}
     if(cat==='ev'&&!isEvType(data.type)){if(msg)msg.textContent='This is an electric car, so the EV Car PDI package applies. Please choose EV Car PDI.';return false}
     if(cat==='regular'&&packageForType(data.type)){if(msg)msg.textContent='Please choose an inspection type and plan that match your car.';return false}}
    if(['Used Car PDI','Used Car Inspection','Pre-Purchase Car Inspection'].includes(data.type)&&!data.registrationNumber){/* registration remains optional */}
    if(btn){btn.disabled=true;btn.textContent='Checking availability…'}
    try{
      const {db:firestoreDb,fs}=await db();
      const resolved=resolveLocation(data.city,data.location);
      if(!resolved)throw new Error(`Online booking for this area of ${data.city} is not open yet. Please call or WhatsApp 99711 16411 and we will book it for you.`);
      const locationSlug=resolved.slug;
      const locSnap=await fs.getDoc(fs.doc(firestoreDb,'locations',locationSlug));
      if(!locSnap.exists()||locSnap.data().status!=='ACTIVE'||locSnap.data().enabledForOrders!==true)throw new Error('This location is currently paused for new orders. Please call or WhatsApp 99711 16411.');
      const priceSnap=await fs.getDoc(fs.doc(firestoreDb,'pricing','current'));
      const p=priceSnap.exists()?priceSnap.data():fallback;
      const configuredTotal=p.finalAmount??p.totalServicePrice??p.servicePrice;
      const pricingReady=configuredTotal!=null && Number.isFinite(Number(configuredTotal));
      if(!pricingReady) throw new Error('Pricing is not configured for new bookings. Please contact Car PDI Masters.');
      const servicePrice=Number(p.servicePrice??p.totalServicePrice??configuredTotal);
      const serviceCharges=Number(p.serviceCharges||0);
      const taxApplicable=String(p.taxApplicable||'NO').toUpperCase()==='YES';
      const taxAmount=taxApplicable?Number(p.taxAmount||0):0;
      const finalAmount=Number(p.finalAmount??(servicePrice+serviceCharges+taxAmount));
      const isEv=isEvType(data.type);
      const luxury=data.type==='Luxury Car PDI'?luxuryPricing(p):(isEv?evPricing(p):null);
      let booking=luxury?luxury.booking:Number(p.bookingAmount??0);
      const plan=luxury?(isEv?'ev-car-pdi':'luxury-car-pdi'):(PLANS[selectedPlan]?selectedPlan:'standard-pdi');
      let balance=luxury?luxury.balance:finalAmount-booking, total=luxury?luxury.total:finalAmount;
      if(plan==='comprehensive-360-pdi'){
        total=Number(p.comprehensiveFinalAmount); balance=Number(p.comprehensiveBalanceAmount); booking=Number(p.comprehensiveBookingAmount??p.bookingAmount);
        if(p.comprehensiveFinalAmount==null||!Number.isFinite(total)||!Number.isFinite(balance)||!Number.isFinite(booking)) throw new Error('The Comprehensive 360° PDI plan is not open for booking right now. Please choose Standard PDI or call us.');
      }
      const packageName=luxury?(isEv?'EV Car PDI':'Luxury Car PDI'):PLANS[plan].name;
      const code=`CPM-${data.date.replaceAll('-','')}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
      const ref=await fs.addDoc(fs.collection(firestoreDb,'bookings'),{customerName:data.name,customerPhone:data.mobile,customerEmail:data.email,inspectionType:data.type,packageId:plan,packageName,vehicleMakeModel:data.car,vehicleMake:data.vehicleMake,vehicleModel:data.vehicleModel,otherMake:data.otherMake,otherModel:data.otherModel,variant:data.variant,fuelType:data.fuelType||'',dealerSeller:data.dealer,registrationNumber:data.registrationNumber,inspectionLocation:resolved.label,locationSlug,inspectionCity:data.city,inspectionArea:data.location,pincode:data.pincode||'',mapsUrl:data.mapsUrl||'',inspectionDate:data.date,timeSlot:data.time,inspectionAddress:[data.address,data.pincode?'PIN '+data.pincode:''].filter(Boolean).join(', '),inspectionPlaceType:data.placeType||'',additionalInformation:[data.fuelType?'Fuel: '+data.fuelType:'',data.placeType?'Inspection place: '+data.placeType:'',data.mapsUrl?'Maps: '+data.mapsUrl:'',data.notes||''].filter(Boolean).join(' | '),bookingId:code,bookingStatus:'PAYMENT_PENDING',bookingPaymentStatus:'PENDING',balancePaymentStatus:'PENDING',totalServicePrice:total,servicePrice:luxury?luxury.total:(plan==='comprehensive-360-pdi'?Number(p.comprehensivePrice??total):servicePrice),serviceCharges:serviceCharges,taxApplicable:taxApplicable,taxAmount:luxury?0:(plan==='comprehensive-360-pdi'?Number(p.comprehensiveTaxAmount||0):taxAmount),finalAmount:total,bookingAmount:booking,balanceAmount:balance,paymentMode:p.paymentMode||'LIVE',currency:'INR',source:'WEBSITE',createdAt:fs.serverTimestamp(),updatedAt:fs.serverTimestamp()});
      try{localStorage.setItem('cpm_booking',JSON.stringify({...data,packageId:plan,packageName,bookingId:code,firestoreId:ref.id,totalServicePrice:total,servicePrice:luxury?luxury.total:servicePrice,serviceCharges:luxury?0:serviceCharges,taxApplicable:luxury?false:taxApplicable,taxAmount:luxury?0:taxAmount,finalAmount:total,bookingAmount:booking,balanceAmount:balance}))}catch(_){ }
      if(typeof window.gtag==='function') window.gtag('event','booking_submit',{event_category:'lead',lead_source:'website_booking_form',booking_plan:plan,inspection_type:data.type,page_location:window.location.href});
      if(msg)msg.textContent=`Booking ${code} created. Opening payment page…`;
      // Only booking references go in the address; customer details stay in localStorage (cpm_booking).
      const params=new URLSearchParams({bookingId:code,bookingDocId:ref.id,bookingAmount:String(booking)});
      if(typeof window.gtag==='function') window.gtag('event','payment_start',{event_category:'conversion',payment_stage:'booking_to_payment',booking_plan:plan,page_location:window.location.href});
      setTimeout(()=>location.href='/payment.html?'+params.toString(),250);
    }catch(err){const denied=err&&(err.code==='permission-denied'||/permission/i.test(String(err.message||'')));if(typeof window.gtag==='function'&&denied) window.gtag('event','booking_blocked',{event_category:'lead',inspection_type:String(document.getElementById('type')?.value||''),page_location:window.location.href});if(msg)msg.textContent=denied?'This booking could not be saved online. No payment was taken. Please call or WhatsApp 99711 16411 and we will book it for you.':(err.message||'Booking could not be created. Please call or WhatsApp us.');if(btn){btn.disabled=false;btn.textContent=`Continue to \u20B9${Number(window.CPM_PRICING?.bookingAmount||0).toLocaleString('en-IN')} Payment`}}
    return false;
  };
  
  function paidBookingFormMarkup(){
    return "<section class=\"section booking-section\" id=\"booking\">\n  <div class=\"container booking-box\">\n    <div class=\"booking-copy\">\n      <div class=\"eyebrow\">BOOK YOUR INSPECTION</div>\n      <h2>Ready to inspect before you decide?</h2>\n      <p>Choose your plan, inspection type, active location, vehicle details and preferred slot. Your booking will then move through the review and assignment process.</p>\n      <p class=\"booking-plan-line\">Selected plan: <b data-plan-name>Standard PDI</b></p>\n      <div class=\"booking-price\">\n        <div><span>Total</span><strong data-price=\"service\">₹1,999</strong></div>\n        <div><span>Booking</span><strong data-price=\"booking\">₹499</strong></div>\n        <div><span>Balance</span><strong data-price=\"balance\">₹1,500</strong></div>\n      </div>\n    </div>\n    <form class=\"booking-form\" onsubmit=\"return CPM_SUBMIT_BOOKING(event)\">\n      <label><span>Customer Name *</span><input id=\"name\" placeholder=\"Your name\" required></label>\n      <label><span>Mobile Number *</span><input id=\"mobile\" inputmode=\"tel\" placeholder=\"WhatsApp / mobile number\" required></label>\n      <label class=\"full\"><span>Email *</span><input id=\"email\" type=\"email\" inputmode=\"email\" autocomplete=\"email\" placeholder=\"For your booking details and inspection report\" required></label>\n      <label class=\"full booking-lead-consent\"><span><input id=\"bookingLeadConsent\" type=\"checkbox\" required> <b>I agree to be contacted by phone or WhatsApp about this inspection.</b></span></label>\n      <p class=\"form-msg full\" id=\"bookingLeadMsg\" aria-live=\"polite\"></p>\n      <label><span>Inspection Type *</span><select id=\"type\" required><option value=\"\">Select inspection type</option><option>New Car PDI</option><option>New Car Inspection</option><option>Used Car PDI</option><option>Used Car Inspection</option><option>Pre-Purchase Car Inspection</option><option>Luxury Car PDI</option><option>EV Car PDI</option></select></label>\n      <label><span>City *</span><select id=\"city\" required><option value=\"\">Loading cities…</option></select></label>\n      <label class=\"full\"><span>Area / Locality *</span><input id=\"location\" list=\"areaList\" autocomplete=\"off\" placeholder=\"Type your area, e.g. Bhajanpura\" required><datalist id=\"areaList\"></datalist></label>\n      <p class=\"form-msg full\" id=\"locationMsg\">Choose your city, then type your area. Any area in the city can be booked.</p>\n      <label class=\"full\"><span>Inspection Place *</span><select id=\"placeType\" required><option value=\"\">Where will the car be inspected?</option><option>Car showroom</option><option>Dealer stockyard</option><option>Doorstep (home or office)</option><option>Used car dealer or seller</option><option>Other place</option></select></label>\n      <label class=\"full\"><span>Car Make *</span><select id=\"carMake\" required><option value=\"\">Select car make</option><option>Maruti Suzuki</option><option>Hyundai</option><option>Tata</option><option>Mahindra</option><option>Toyota</option><option>Kia</option><option>Honda</option><option>MG</option><option>Skoda</option><option>Volkswagen</option><option>Renault</option><option>Nissan</option><option>Citroën</option><option>Jeep</option><option>Isuzu</option><option>BYD</option><option>BMW</option><option>Mercedes-Benz</option><option>Audi</option><option>Volvo</option><option>Lexus</option><option>Jaguar</option><option>Land Rover</option><option>Porsche</option><option>MINI</option><option>Force Motors</option><option>Other</option></select></label>\n      <label id=\"otherMakeWrap\" class=\"full hidden-field\"><span>Other Make</span><input id=\"otherMake\" placeholder=\"Enter car make\"></label>\n      <label><span>Car Model *</span><select id=\"carModel\" required disabled><option value=\"\">Select make first</option></select></label>\n      <label id=\"otherModelWrap\" class=\"hidden-field\"><span>Other Model</span><input id=\"otherModel\" placeholder=\"Enter car model\"></label>\n      <label><span>Variant (Optional)</span><select id=\"variant\"><option value=\"\">Select variant if known</option><option>Other</option></select></label>\n      <label id=\"otherVariantWrap\" class=\"hidden-field\"><span>Other Variant (Optional)</span><input id=\"otherVariant\" placeholder=\"Enter variant if known\"></label>\n      <label class=\"full\"><span>Fuel Type *</span><select id=\"fuelType\" required><option value=\"\">Select fuel type</option><option>Petrol</option><option>Diesel</option><option>CNG</option><option>Hybrid</option><option>Electric (EV)</option><option>Not sure</option></select></label>\n      <label id=\"registrationWrap\" class=\"full hidden-field\"><span>Registration Number</span><input id=\"registrationNumber\" placeholder=\"Registration number\"></label>\n      <fieldset class=\"plan-picker full\" data-plan-picker>\n        <legend>Inspection Plan *</legend>\n        <label><input type=\"radio\" name=\"plan\" value=\"standard-pdi\" checked><span><b>Standard PDI</b><small><span data-price=\"standard\">₹1,999</span> · booking <span data-price=\"standard-booking\">₹499</span></small></span></label>\n        <label><input type=\"radio\" name=\"plan\" value=\"comprehensive-360-pdi\"><span><b>Comprehensive 360° PDI</b><small><span data-price=\"comprehensive\">₹2,499</span> · booking <span data-price=\"comprehensive-booking\">₹499</span></small></span></label>\n        <label data-plan-option=\"ev-package\"><input type=\"radio\" name=\"plan\" value=\"ev-car-pdi\"><span><b>EV Car PDI</b><small><span data-price=\"ev-service\">₹2,999</span> · booking <span data-price=\"ev-booking\">₹499</span></small></span></label>\n        <label data-plan-option=\"luxury\"><input type=\"radio\" name=\"plan\" value=\"luxury-car-pdi\"><span><b>Luxury Car PDI</b><small><span data-price=\"luxury-service\">₹4,999</span> · booking <span data-price=\"luxury-booking\">₹1,999</span></small></span></label>\n        <a class=\"plan-picker-link\" href=\"#pricing\">What's included in each plan?</a>\n      </fieldset>\n      <p class=\"form-msg full car-package-note\" id=\"carPackageNote\" hidden></p>\n      <label class=\"full\"><span>Inspection Address (Optional)</span><input id=\"address\" placeholder=\"Showroom / stockyard name or full address\"></label>\n      <label><span>PIN Code (Optional)</span><input id=\"pincode\" inputmode=\"numeric\" maxlength=\"6\" placeholder=\"6-digit PIN code\"></label>\n      <label><span>Google Maps Link (Optional)</span><input id=\"mapsUrl\" inputmode=\"url\" placeholder=\"Paste a Google Maps link\"></label>\n      <p class=\"form-msg full\"><button type=\"button\" class=\"btn btn-outline\" id=\"useMyLocation\">📍 Use my current location</button> <span id=\"mapsMsg\" aria-live=\"polite\"></span></p>\n      <label class=\"date-field\">\n  <span>Preferred Date *</span>\n  <input id=\"date\" type=\"date\" required aria-label=\"Preferred date\">\n</label>\n      <label><span>Preferred Time *</span><select id=\"time\" required><option value=\"\">Select preferred time</option><option>7:00 AM – 8:00 AM</option><option>8:00 AM – 9:00 AM</option><option>9:00 AM – 10:00 AM</option><option>10:00 AM – 11:00 AM</option><option>11:00 AM – 12:00 PM</option><option>12:00 PM – 1:00 PM</option><option>1:00 PM – 2:00 PM</option><option>2:00 PM – 3:00 PM</option><option>3:00 PM – 4:00 PM</option><option>4:00 PM – 5:00 PM</option><option>5:00 PM – 6:00 PM</option><option>6:00 PM – 7:00 PM</option></select></label>\n      <label class=\"full\"><span>Additional Notes (Optional)</span><textarea id=\"notes\" placeholder=\"Anything else we should know?\"></textarea></label>\n      <button class=\"btn btn-primary btn-large full\" type=\"submit\">Continue to Booking Payment</button>\n      <p class=\"form-msg full\" id=\"bookingMsg\"></p>\n    </form>\n  </div>\n</section>";
  }
  function ensureSitewidePaidBookingForm(){
    const existing=document.getElementById('booking');
    if(existing && existing.querySelector('form[onsubmit*="CPM_SUBMIT_BOOKING"]')) return;
    if(existing) existing.remove();
    const footer=document.querySelector('footer');
    if(!footer) return;
    const wrap=document.createElement('div');
    wrap.innerHTML=paidBookingFormMarkup();
    const section=wrap.firstElementChild;
    footer.parentNode.insertBefore(section,footer);
    setupHomepageUI();
    loadLocations();
  }
  ensureSitewidePaidBookingForm();

  function setupBookingLeadCapture(){
    const form=document.querySelector('form[onsubmit*="CPM_SUBMIT_BOOKING"]');
    if(!form || form.dataset.bookingLeadBound==='1') return;
    const nameInput=document.getElementById('name');
    const mobileInput=document.getElementById('mobile');
    const consentInput=document.getElementById('bookingLeadConsent');
    const leadMsg=document.getElementById('bookingLeadMsg');
    if(!nameInput||!mobileInput||!consentInput) return;
    form.dataset.bookingLeadBound='1';

    let saved=false;
    try{saved=sessionStorage.getItem('cpm_booking_lead_saved')==='1'}catch(_){}

    const token=(()=>{
      try{
        const key='cpm_booking_lead_token';
        let value=sessionStorage.getItem(key);
        if(!value){
          value=window.crypto?.randomUUID?.()||('lead_'+Date.now()+'_'+Math.random().toString(36).slice(2));
          sessionStorage.setItem(key,value);
        }
        return value;
      }catch(_){
        return 'lead_'+Date.now()+'_'+Math.random().toString(36).slice(2);
      }
    })();

    let timer;
    const trySave=()=>{
      clearTimeout(timer);
      timer=setTimeout(async()=>{
        if(saved||!consentInput.checked) return;
        const name=nameInput.value.trim();
        const phone=mobileInput.value.replace(/\D/g,'').slice(-10);
        if(name.length<2 || !/^[6-9]\d{9}$/.test(phone)) return;

        const service=document.getElementById('type')?.value||'Other / Not Sure';
        const location=[document.getElementById('location')?.value,document.getElementById('city')?.value].filter(Boolean).join(', ')||'Not provided yet';
        const make=document.getElementById('carMake')?.value||'';
        const model=document.getElementById('carModel')?.value||'';
        const vehicle=[make,model].filter(Boolean).join(' ');
        try{
          const response=await fetch('/api/enquiry',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({
              leadStage:'BOOKING_STARTED',
              leadToken:token,
              name,
              phone,
              service,
              vehicle,
              location,
              contactMethod:'WhatsApp',
              notes:'Customer entered name and mobile in the website booking form and consented to contact, but has not completed the booking yet.',
              consent:true,
              sourcePath:window.location.pathname
            })
          });
          const result=await response.json().catch(()=>({}));
          if(!response.ok||!result.success) throw new Error(result.message||'');
          saved=true;
          try{sessionStorage.setItem('cpm_booking_lead_saved','1')}catch(_){}
          if(leadMsg) leadMsg.textContent='Your contact details are saved. You can continue the booking, or we can contact you to confirm availability.';
        }catch(_){
          // Never interrupt the booking flow if lead capture is temporarily unavailable.
        }
      },500);
    };

    ['input','blur'].forEach(evt=>{
      nameInput.addEventListener(evt,trySave);
      mobileInput.addEventListener(evt,trySave);
    });
    consentInput.addEventListener('change',trySave);
    document.getElementById('type')?.addEventListener('change',trySave);
    document.getElementById('location')?.addEventListener('change',trySave);document.getElementById('city')?.addEventListener('change',trySave);
    document.getElementById('carMake')?.addEventListener('change',trySave);
    document.getElementById('carModel')?.addEventListener('change',trySave);
  }

  setupBookingLeadCapture();

  window.CPM_SUBMIT_ENQUIRY=async function(event){
    event.preventDefault();
    const form=event.currentTarget;
    const button=form.querySelector('button[type="submit"]');
    const message=form.querySelector('[data-enquiry-message]');
    const value=name=>(form.elements.namedItem(name)?.value||'').trim();
    const payload={name:value('name'),phone:value('phone'),service:value('service'),vehicle:value('vehicle'),location:value('location'),contactMethod:value('contactMethod')||'WhatsApp',notes:value('notes'),consent:!!form.elements.namedItem('consent')?.checked,website:value('website'),sourcePath:value('sourcePath')||window.location.pathname};
    if(message) message.textContent='Sending your enquiry…';
    if(button){button.disabled=true;button.textContent='Sending…'}
    try{
      const response=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const result=await response.json().catch(()=>({}));
      if(!response.ok||!result.success) throw new Error(result.message||'We could not send your enquiry. Please call or WhatsApp us.');
      if(message) message.textContent='Thank you. Your enquiry has been received. Our team will contact you to confirm details and availability.';
      form.reset();
      const source=form.elements.namedItem('sourcePath'); if(source) source.value=window.location.pathname;
      if(typeof window.gtag==='function') window.gtag('event','generate_lead',{event_category:'lead',lead_source:'website_form',lead_service:payload.service,lead_location:payload.location,lead_page:payload.sourcePath});
    }catch(error){
      if(message) message.textContent=error.message||'Enquiry could not be sent. Please call 99711 16411 or WhatsApp us.';
    }finally{
      if(button){button.disabled=false;button.textContent='Request a Callback'}
    }
    return false;
  };
  // --- CAR PDI MASTERS CMS PUBLIC READ BRIDGE (v1) ---
  // Published CMS records override the matching static page. Static HTML remains
  // the fallback when a CMS record is missing or Firestore is unavailable.
  async function loadPublicCms(){
    try{
      const {db:firestoreDb,fs}=await db();
      const path=window.location.pathname.replace(/\/+$/,'')||'/';
      const clean=v=>String(v??'').trim();
      const normalizePath=v=>{
        const s=clean(v);
        if(!s)return'';
        if(/^https?:\/\//i.test(s)){try{return new URL(s).pathname.replace(/\/+$/,'')||'/'}catch(_){return s}}
        return ('/'+s.replace(/^\/+/,'')).replace(/\/+$/,'')||'/';
      };
      const setMeta=(name,value)=>{
        if(!value)return;
        let el=document.querySelector(`meta[name="${name}"]`);
        if(!el){el=document.createElement('meta');el.setAttribute('name',name);document.head.appendChild(el)}
        el.setAttribute('content',value);
      };
      const setProperty=(property,value)=>{
        if(!value)return;
        let el=document.querySelector(`meta[property="${property}"]`);
        if(!el){el=document.createElement('meta');el.setAttribute('property',property);document.head.appendChild(el)}
        el.setAttribute('content',value);
      };
      const setCanonical=value=>{
        if(!value)return;
        let el=document.querySelector('link[rel="canonical"]');
        if(!el){el=document.createElement('link');el.setAttribute('rel','canonical');document.head.appendChild(el)}
        el.setAttribute('href',value);
      };
      const applyCommon=d=>{
        const seoTitle=clean(d.seoTitle||d.title||d.pageTitle||d.blogTitle);
        const meta=clean(d.metaDescription);
        const keywords=clean(d.keywords);
        const canonical=clean(d.canonicalUrl);
        if(seoTitle)document.title=seoTitle;
        setMeta('description',meta); setMeta('keywords',keywords); setCanonical(canonical);
        setProperty('og:title',seoTitle); setProperty('og:description',meta); setProperty('og:url',canonical);
      };

      // Website Pages: pageContent is the migrated <main> HTML. When present,
      // it replaces the current main element, while all header/footer/booking
      // infrastructure remains intact.
      // Keep the payment page code-owned: legacy CMS HTML can remove the Razorpay button and detach its handler.
      // Page content, titles and descriptions now come from the GitHub files (the master copy).
      // Old CMS copies were silently hiding newer page edits, so Website Pages / Location Content
      // no longer replace page content. Set to true only to re-enable CMS page overrides.
      const CMS_PAGE_OVERRIDES=false;
      let pageSnap={empty:true,docs:[]};
      if(CMS_PAGE_OVERRIDES && path!=="/payment.html"){
        pageSnap=await fs.getDocs(fs.query(
          fs.collection(firestoreDb,"website_pages"),
          fs.where("pagePath","==",path),
          fs.where("status","==","PUBLISHED"),
          fs.limit(1)
        ));
      }

      // Homepage fallback: CMS may store the homepage as /index.html
      if(CMS_PAGE_OVERRIDES && pageSnap.empty && path==='/'){
        pageSnap=await fs.getDocs(fs.query(
          fs.collection(firestoreDb,'website_pages'),
          fs.where('pagePath','==','/index.html'),
          fs.where('status','==','PUBLISHED'),
          fs.limit(1)
        ));
      }
      if(!pageSnap.empty){
        const d=pageSnap.docs[0].data(); applyCommon(d);
        const content=clean(d.pageContent||d.content);
        if(content && /<main[\s>]/i.test(content)){
          const parser=new DOMParser();
          const parsed=parser.parseFromString(content,'text/html');
          const nextMain=sanitizeCmsNode(parsed.querySelector('main'));
          const currentMain=document.querySelector('main');
          if(nextMain&&currentMain){currentMain.replaceWith(nextMain);setupHomepageUI();loadPricing();loadLocations()}
        }else{
          const h1=clean(d.pageTitle);
          if(h1){const el=document.querySelector('main h1');if(el)el.textContent=h1}
        }
        document.documentElement.dataset.cmsPage='published';
      }

      // Location Content: locationContent is the migrated local section HTML.
      const locSnap=!CMS_PAGE_OVERRIDES?{empty:true,docs:[]}:await fs.getDocs(fs.query(
        fs.collection(firestoreDb,'location_content'),
        fs.where('pagePath','==',path),
        fs.where('status','==','PUBLISHED'),
        fs.limit(1)
      ));
      if(!locSnap.empty){
        const d=locSnap.docs[0].data(); applyCommon(d);
        const h1=clean(d.pageHeading||d.locationName);
        if(h1){const el=document.querySelector('main h1');if(el)el.textContent=h1}
        const hero=clean(d.introduction);
        const heroEl=document.querySelector('main .hero .hero-lead');
        if(hero&&heroEl)heroEl.textContent=hero;
        const content=clean(d.locationContent);
        if(content && /<section[\s>]/i.test(content)){
          const parser=new DOMParser();
          const parsed=parser.parseFromString(content,'text/html');
          const nextSection=sanitizeCmsNode(parsed.querySelector('section'));
          const currentSections=[...document.querySelectorAll('main > section')];
          const current= currentSections.find((el,i)=>i>0 && !el.classList.contains('hero')) || currentSections[1];
          if(nextSection&&current)current.replaceWith(nextSection);
        }
        const faqHost=document.querySelector('main .faq-grid');
        if(faqHost&&d.faqs){
          let rows=null;
          try{rows=Array.isArray(d.faqs)?d.faqs:JSON.parse(d.faqs)}catch(_){rows=null}
          if(Array.isArray(rows)){
            faqHost.innerHTML=rows.map(x=>`<details><summary>${escapeHtml(x.question||'')}</summary><p>${escapeHtml(x.answer||'')}</p></details>`).join('');
          }
        }
        document.documentElement.dataset.cmsLocation='published';
      }

      // Published SEO Schema: inject matching JSON-LD from the Admin SEO Schema Manager.
      const schemaSnap=await fs.getDocs(fs.query(
        fs.collection(firestoreDb,'seo_schema'),
        fs.where('status','==','PUBLISHED'),
        fs.limit(50)
      ));
      if(!schemaSnap.empty){
        const currentPath=normalizePath(path);
        const existingSchemas=[...document.querySelectorAll('script[data-cpm-schema="published"]')];
        existingSchemas.forEach(el=>el.remove());

        for(const doc of schemaSnap.docs){
          const d=doc.data()||{};
          const target=clean(d.targetUrl);
          if(!target)continue;

          let targetPath=target;
          try{
            targetPath=new URL(target,window.location.origin).pathname;
          }catch(_){}

          if(normalizePath(targetPath)!==currentPath)continue;

          let json=d.jsonLd;
          try{
            if(typeof json==='string')json=JSON.parse(json);
          }catch(_){
            json=null;
          }

          if(!json)continue;

          const script=document.createElement('script');
          script.type='application/ld+json';
          script.setAttribute('data-cpm-schema','published');
          script.textContent=JSON.stringify(json);
          document.head.appendChild(script);
        }
      }
      // Active redirects are public-read only and never written by the website.
      if(path==='/payment.html')return;
      const redirectSnap=await fs.getDocs(fs.query(
        fs.collection(firestoreDb,'seo_redirects'),
        fs.where('fromPath','==',path),
        fs.where('status','==','ACTIVE'),
        fs.limit(1)
      ));
      if(!redirectSnap.empty){
        const to=clean(redirectSnap.docs[0].data().toPath);
        if(to&&to.startsWith('/')&&!to.startsWith('//')&&normalizePath(to)!==path){window.location.replace(to);return}
      }
    }catch(e){
      console.warn('Public CMS bridge unavailable; keeping static website content.',e);
    }
  }
  // Remove anything executable from CMS-published HTML before it is inserted.
  function sanitizeCmsNode(root){
    if(!root)return root;
    root.querySelectorAll('script,iframe,frame,object,embed,base,link,meta').forEach(el=>el.remove());
    root.querySelectorAll('*').forEach(el=>{
      [...el.attributes].forEach(a=>{
        const n=a.name.toLowerCase(), v=String(a.value||'').trim().toLowerCase();
        if(n.startsWith('on')||n==='srcdoc'||n==='formaction')el.removeAttribute(a.name);
        else if(['href','src','xlink:href','action','poster'].includes(n)&&(v.startsWith('javascript:')||v.startsWith('vbscript:')||(v.startsWith('data:')&&!v.startsWith('data:image/'))))el.removeAttribute(a.name);
      });
    });
    // The booking form's inline onsubmit is stripped above, so re-attach the real handler.
    root.querySelectorAll('form[data-enquiry-form]').forEach(f=>f.addEventListener('submit',e=>window.CPM_SUBMIT_ENQUIRY(e)));
    return root;
  }
  function escapeHtml(v){
    return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }
  loadPublicCms();

})();

/* Luxury Car PDI and EV Car PDI are fixed packages shown as plan options.
   Standard and Comprehensive options remain unchanged for other inspection types. */
(function(){
  function setLuxuryPackageUI(){
    const type=document.getElementById('type');
    const picker=document.querySelector('[data-plan-picker]');
    if(!type||!picker) return;
    const v=String(type.value||'').trim();
    const isEv=typeof window.CPM_IS_EV_TYPE==='function'&&window.CPM_IS_EV_TYPE(v);
    const isLuxury=/^luxury car(?: pdi)?$/i.test(v);
    picker.querySelectorAll('[data-plan-option]').forEach(el=>{el.hidden=false});
    const ev=picker.querySelector('input[value="ev-car-pdi"]'); if(ev) ev.checked=isEv;
    const lux=picker.querySelector('input[value="luxury-car-pdi"]'); if(lux) lux.checked=isLuxury;
    // Only the plan line of this booking form; the payment page's own plan line (above the form) shows the booking's saved plan.
    const summary=(picker.closest('#booking')||picker.closest('form')?.parentElement||picker).querySelector('[data-plan-name]');
    if(summary) summary.textContent=isEv?'EV Car PDI':isLuxury?'Luxury Car PDI':(document.querySelector('input[name="plan"]:checked')?.value==='comprehensive-360-pdi'?'Comprehensive 360° PDI':'Standard PDI');
  }
  window.CPM_SYNC_LUXURY_PACKAGE_UI=setLuxuryPackageUI;
  function init(){
    const type=document.getElementById('type');
    if(!type) return;
    type.addEventListener('change',setLuxuryPackageUI);
    setLuxuryPackageUI();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();

/* Use the current Gurugram locality in the header WhatsApp prefill. */
(function(){
  function init(){
    const match = window.location.pathname.match(/^\/locations\/gurugram\/([^/]+)\.html$/i);
    if(!match) return;
    const slug = match[1].toLowerCase();
    const locality = slug.startsWith('dlf-phase-')
      ? slug.replace('dlf-phase-', 'DLF Phase ')
      : slug.split('-').map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join(' ');
    const link = document.querySelector('.nav-actions a.whatsapp-link');
    if(!link) return;
    const message = `Hello Car PDI Masters, I want to book a car inspection in ${locality}, Gurugram.`;
    link.href = 'https://wa.me/919971116411?text=' + encodeURIComponent(message);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();

/* Floating WhatsApp button (bottom right) and back-to-top arrow (bottom left), added 2026-10-23 */
(function(){
  function init(){
    if(document.querySelector('.float-whatsapp')) return;
    const wa=document.createElement('a');
    wa.className='float-whatsapp';
    wa.href='https://wa.me/919971116411?text=Hello%20Car%20PDI%20Masters%2C%20I%20want%20to%20book%20a%20car%20inspection.';
    wa.target='_blank';
    wa.rel='noopener';
    wa.setAttribute('aria-label','Chat with Car PDI Masters on WhatsApp');
    wa.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.004 3.2C8.94 3.2 3.2 8.938 3.2 16c0 2.258.59 4.464 1.712 6.41L3.09 28.8l6.55-1.718A12.76 12.76 0 0 0 16.004 28.8C23.066 28.8 28.8 23.062 28.8 16S23.066 3.2 16.004 3.2zm0 23.44a10.6 10.6 0 0 1-5.404-1.478l-.388-.23-3.888 1.02 1.038-3.79-.252-.39A10.58 10.58 0 0 1 5.36 16c0-5.866 4.776-10.64 10.644-10.64 5.866 0 10.636 4.774 10.636 10.64 0 5.868-4.77 10.64-10.636 10.64zm5.836-7.966c-.32-.16-1.89-.932-2.184-1.04-.292-.106-.506-.16-.718.16-.214.32-.826 1.04-1.012 1.252-.186.214-.372.24-.692.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.894-1.778-2.214-.186-.32-.02-.492.14-.652.144-.142.32-.372.48-.558.16-.186.212-.32.32-.532.106-.214.052-.4-.028-.56-.08-.16-.718-1.732-.984-2.372-.26-.622-.522-.538-.718-.548l-.612-.012c-.212 0-.558.08-.85.4-.292.32-1.116 1.09-1.116 2.66 0 1.568 1.142 3.084 1.302 3.298.16.212 2.248 3.432 5.446 4.812.762.33 1.356.526 1.82.672.764.244 1.46.21 2.01.128.612-.092 1.89-.774 2.156-1.52.266-.746.266-1.386.186-1.52-.078-.132-.292-.212-.612-.372z"/></svg>';
    const top=document.createElement('button');
    top.type='button';
    top.className='back-to-top';
    top.setAttribute('aria-label','Back to top');
    top.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    top.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
    document.body.appendChild(wa);
    document.body.appendChild(top);
    // Phones: a bar fixed to the bottom with Call and WhatsApp, so calling is one tap from anywhere.
    if(!/\/payment/.test(location.pathname) && !document.querySelector('.cpm-callbar')){
      const bar=document.createElement('nav');
      bar.className='cpm-callbar';
      bar.setAttribute('aria-label','Call or WhatsApp Car PDI Masters');
      bar.innerHTML='<a class="cb-call" href="tel:+919971116411"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>Call 99711 16411</a>'+
        '<a class="cb-wa" href="'+wa.href+'" target="_blank" rel="noopener">WhatsApp</a>';
      document.body.appendChild(bar);
      document.body.classList.add('has-callbar');
    }
    const toggle=()=>top.classList.toggle('show',window.scrollY>400);
    window.addEventListener('scroll',toggle,{passive:true});
    toggle();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();

/* Brand cards now open a make-specific enquiry in the enquiry-first workflow.
   The legacy booking form remains available for future activation. */


/* Track tap-to-call conversions for GA4 without interrupting the phone link. */
(function(){
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a[href^="tel:"]');
    if(!link) return;
    if(typeof window.gtag==='function'){
      window.gtag('event','phone_call_click',{
        event_category:'engagement',
        event_label:link.getAttribute('href'),
        page_location:window.location.href
      });
    }
  });
})();


/* Track high-value resource and payment clicks for GA4. */
(function(){
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a[href]');
    if(!link||typeof window.gtag!=='function') return;
    const href=link.getAttribute('href')||'';
    if(href.includes('/sample-report.html')||href.includes('/reports/')){
      window.gtag('event','sample_report_view',{event_category:'engagement',resource:'sample_report',page_location:window.location.href});
    }
    if(href.includes('/payment.html')){
      window.gtag('event','payment_start',{event_category:'conversion',payment_stage:'payment_link_click',page_location:window.location.href});
    }
  });
})();


/* Add a direct call-to-book action consistently across location pages. */
(function(){
  function addCallLink(container,large){
    if(!container || container.querySelector('a[href^="tel:"]')) return;
    const link=document.createElement('a');
    link.href='tel:+919971116411';
    link.className=large?'btn btn-primary btn-large':'btn btn-primary nav-cta';
    link.textContent='Call to Book: 99711 16411';
    link.setAttribute('aria-label','Call Car PDI Masters to book an inspection at 99711 16411');
    link.dataset.locationCallCta='true';
    container.appendChild(link);
  }
  function removeDuplicateWhatsAppActions(){
    document.querySelectorAll('.location-page .actions').forEach(container=>{
      const links=[...container.querySelectorAll('a')].filter(link=>
        (link.textContent||'').replace(/\\s+/g,' ').trim().toLowerCase()==='enquire on whatsapp'
      );
      links.slice(1).forEach(link=>link.remove());
    });
  }
  function init(){
    if(!document.body.classList.contains('location-page')) return;
    removeDuplicateWhatsAppActions();
    addCallLink(document.querySelector('.loc-hero-copy .actions, .hero .actions'),true);
    addCallLink(document.querySelector('.final-cta .actions'),true);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();


/* Show the same Popular Brands We Inspect strip on every page.
   The homepage already contains the full static section, so it is left untouched. */
(function(){
  function addPopularBrands(){
    if(document.getElementById('brands')) return;
    const footer=document.querySelector('footer');
    if(!footer) return;

    const brands=[
      ['Maruti Suzuki','suzuki'],['Hyundai','hyundai'],['Tata','tata'],
      ['Mahindra','mahindra'],['Toyota','toyota'],['Kia','kia'],
      ['Honda','honda'],['MG','mg'],['Skoda','skoda'],
      ['Volkswagen','volkswagen'],['Renault','renault'],['Nissan','nissan'],
      ['Citroën','citroen'],['Jeep','jeep'],['BMW','bmw'],
      ['Mercedes-Benz','mercedes'],['Audi','audi'],['Volvo','volvo'],
      ['Jaguar','jaguar'],['Land Rover','landrover'],['Porsche','porsche']
    ];

    const makeCards=(duplicate)=>brands.map(([name,logo])=>
      '<a class="brand-card" href="/#booking" data-make="'+name+'"'+(duplicate?' tabindex="-1"':'')+'>'+
      '<img src="/assets/brands/'+logo+'.svg" alt="'+name+' logo" height="40" loading="lazy">'+
      '<span>'+name+'</span></a>'
    ).join('');

    const section=document.createElement('section');
    section.className='brands-section';
    section.id='brands';
    section.setAttribute('aria-labelledby','brands-title');
    section.innerHTML=
      '<div class="container brands-head">'+
        '<span class="brands-pill">ALL MAKES &amp; MODELS</span>'+
        '<h2 id="brands-title">Popular Brands We Inspect</h2>'+
        '<p>Tap your car\'s brand to book its inspection.</p>'+
      '</div>'+
      '<div class="brands-marquee"><div class="brands-track">'+
        '<div class="brands-row">'+makeCards(false)+'</div>'+
        '<div class="brands-row" aria-hidden="true">'+makeCards(true)+'</div>'+
      '</div></div>';

    footer.parentNode.insertBefore(section,footer);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',addPopularBrands,{once:true});
  else addPopularBrands();
})();



/* Enquiry-first conversion path with structured, privacy-safe lead attribution.
   No customer details are added to analytics; make/service/location/page context only. */
(function(){
  const PHONE='919971116411';
  function serviceFromPath(){
    const p=window.location.pathname.toLowerCase();
    if(p.includes('used-car')) return 'used car inspection';
    if(p.includes('ev-car')) return 'EV car PDI';
    if(p.includes('luxury-car')) return 'luxury car PDI';
    if(p.includes('360-degree')) return '360 degree car inspection';
    if(p.includes('new-car')) return 'new car PDI';
    return 'car inspection';
  }
  function localityFromPath(){
    const m=window.location.pathname.match(/^\/locations\/(delhi|gurugram)\/([^/]+)\.html$/i);
    if(!m) return '';
    const city=m[1].toLowerCase()==='gurugram'?'Gurugram':'Delhi';
    const name=m[2].replace(/^dlf-phase-/i,'DLF Phase ').split('-').map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' ');
    return name+', '+city;
  }
  function trackLead(medium,make){
    if(typeof window.gtag!=='function') return;
    window.gtag('event','whatsapp_click',{
      event_category:'lead',
      lead_source:'car_pdi_masters',
      lead_medium:medium||'website',
      lead_service:serviceFromPath(),
      lead_make:make||'not_specified',
      lead_locality:localityFromPath()||'not_specified',
      lead_page:window.location.pathname,
      page_title:document.title
    });
  }
  function openWhatsApp(message,medium,make){
    const referral='\n\nReferral: Car PDI Masters | Service: '+serviceFromPath()+
      (make?' | Make: '+make:'')+
      (localityFromPath()?' | Area: '+localityFromPath():'')+
      ' | Website page: '+window.location.pathname;
    trackLead(medium,make);
    window.open('https://wa.me/'+PHONE+'?text='+encodeURIComponent(message+referral),'_blank','noopener');
  }
  document.addEventListener('click',function(event){
    const brand=event.target.closest&&event.target.closest('.brand-card[data-make]');
    if(brand){
      event.preventDefault();
      const make=document.getElementById('carMake');
      if(make){make.value=brand.dataset.make||'';make.dispatchEvent(new Event('change',{bubbles:true}))}
      document.getElementById('booking')?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    const link=event.target.closest&&event.target.closest('a[href]');
    if(!link||link.closest('form')) return;
    const href=(link.getAttribute('href')||'').toLowerCase();
    if(href==='#booking'&&document.getElementById('booking')){event.preventDefault();document.getElementById('booking').scrollIntoView({behavior:'smooth',block:'start'})}
  });
  document.addEventListener('click',function(event){
    const link=event.target.closest&&event.target.closest('a[href^="https://wa.me/"]');
    if(!link) return;
    if(link.dataset.leadTracked==='true') return;
    link.dataset.leadTracked='true';
    trackLead('direct_whatsapp','');
  });
  // Keep the sitewide booking disclosure aligned with the live website booking/payment flow.
  function addBookingPlatformDisclosure(){
    const footer=document.querySelector('footer');
    if(!footer || footer.querySelector('#booking-platform-disclosure')) return;
    const note=document.createElement('p');
    note.id='booking-platform-disclosure';
    note.style.cssText='max-width:1100px;margin:14px auto;padding:0 20px 14px;color:#9fb2c8;font-size:12px;line-height:1.6;text-align:center';
    note.textContent='Car PDI Masters carries out the vehicle inspection. After availability is confirmed, complete the booking and payment through the website booking form.';
    footer.append(note);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',addBookingPlatformDisclosure,{once:true});
  else addBookingPlatformDisclosure();

})();
// Desktop card rails (Locations, Resources, AI answers): prev/next buttons
// beside the section heading. On phones the rows are swiped, no buttons.
(function(){
  function init(){
    [['#locations','.city-grid'],['#resources','.resource-grid'],['#ai-answers','.resource-grid']].forEach(function(pair){
      var sec=document.querySelector(pair[0]); if(!sec) return;
      var rail=sec.querySelector(pair[1]); var head=sec.querySelector('.section-head');
      if(!rail||!head||head.parentNode.querySelector('.cpm-rail-nav')) return;
      var wrap=document.createElement('div'); wrap.className='cpm-rail-head';
      head.parentNode.insertBefore(wrap,head); wrap.appendChild(head);
      var nav=document.createElement('div'); nav.className='cpm-rail-nav';
      var arrow=function(d){return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="'+(d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>'};
      nav.innerHTML='<button type="button" aria-label="Show previous cards">'+arrow(-1)+'</button><button type="button" aria-label="Show more cards">'+arrow(1)+'</button>';
      wrap.appendChild(nav);
      var prev=nav.children[0], next=nav.children[1];
      var smooth=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
      function step(){var c=rail.firstElementChild;return c?c.getBoundingClientRect().width+18:rail.clientWidth*0.8}
      function update(){var max=rail.scrollWidth-rail.clientWidth-2;nav.hidden=max<=0;prev.disabled=rail.scrollLeft<=2;next.disabled=rail.scrollLeft>=max}
      prev.addEventListener('click',function(){rail.scrollBy({left:-step(),behavior:smooth?'smooth':'auto'})});
      next.addEventListener('click',function(){rail.scrollBy({left:step(),behavior:smooth?'smooth':'auto'})});
      rail.addEventListener('scroll',update,{passive:true}); window.addEventListener('resize',update); update();
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
// Inner pages: arrow buttons over long desktop card rows, and a
// "Swipe for more" line above swiped rows on phones. Layout comes
// from style.css; this only adds controls (no layout shift).
(function(){
  if(document.body.classList.contains('home-page')) return;
  var G='.coverage-grid,.related-grid:not(.price-plans),.location-service-grid,.grid3,.checkpoint-grid,.proof-grid,.resource-grid,.delhi-service-grid,.inspection-video-grid,.service-summary-grid,.rv-pages';
  function init(){
    var grids; try{grids=document.querySelectorAll('main :is('+G+')')}catch(e){return}
    var smooth=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
    var arrow=function(d){return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="'+(d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>'};
    Array.prototype.forEach.call(grids,function(rail){
      if(rail.children.length<3||rail.previousElementSibling&&rail.previousElementSibling.classList.contains('cpm-rail-arrows')) return;
      var nav=document.createElement('div'); nav.className='cpm-rail-arrows';
      nav.innerHTML='<button type="button" aria-label="Show previous cards">'+arrow(-1)+'</button><button type="button" aria-label="Show more cards">'+arrow(1)+'</button>';
      rail.parentNode.insertBefore(nav,rail);
      var prev=nav.children[0], next=nav.children[1];
      function step(){var c=rail.firstElementChild;return c?c.getBoundingClientRect().width+18:rail.clientWidth*0.8}
      function update(){
        var max=rail.scrollWidth-rail.clientWidth-2;
        nav.hidden=max<=0||window.innerWidth<=640;
        prev.disabled=rail.scrollLeft<=2; next.disabled=rail.scrollLeft>=max;
        nav.style.setProperty('--cpm-rail-mid',Math.max(0,rail.offsetHeight/2-22)+'px');
      }
      prev.addEventListener('click',function(){rail.scrollBy({left:-step(),behavior:smooth?'smooth':'auto'})});
      next.addEventListener('click',function(){rail.scrollBy({left:step(),behavior:smooth?'smooth':'auto'})});
      rail.addEventListener('scroll',update,{passive:true}); window.addEventListener('resize',update); update();
      if(window.ResizeObserver) new ResizeObserver(update).observe(rail);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
