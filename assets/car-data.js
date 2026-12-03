/* Car PDI Masters booking form: car makes, models and variants sold in India, 2012 to date.
   Makes and models are ordered by Indian sales (best sellers first); discontinued models come after
   current ones. Model flag: 1 = electric (EV Car PDI package), 2 = luxury or premium model (Luxury Car PDI package),
   used for premium EVs from regular makes too (Kia EV6/EV9, MG Cyberster/M9).
   A make marked luxury puts every one of its models on the Luxury Car PDI package (luxury EVs included). */
(function(){
  var V=function(s){return s.split('|')};
  var D=[
  ['Maruti Suzuki',0,[
    ['Dzire','LXi|VXi|ZXi|ZXi+|VXi CNG|ZXi CNG'],['Swift','LXi|VXi|VXi (O)|ZXi|ZXi+|VXi CNG|ZXi CNG'],['Wagon R','LXi|VXi|ZXi|ZXi+|LXi CNG|VXi CNG'],['Ertiga','LXi (O)|VXi (O)|ZXi (O)|ZXi+|VXi CNG|ZXi CNG'],['Brezza','LXi|VXi|ZXi|ZXi+|LXi CNG|VXi CNG|ZXi CNG'],['Fronx','Sigma|Delta|Delta+|Delta+ (O)|Zeta Turbo|Alpha Turbo|Sigma CNG|Delta CNG'],['Baleno','Sigma|Delta|Zeta|Alpha|Delta CNG|Zeta CNG'],['Eeco','5 Seater STD|5 Seater AC|7 Seater STD|5 Seater AC CNG'],['Grand Vitara','Sigma|Delta|Zeta|Zeta+|Alpha|Alpha+|Zeta+ Strong Hybrid|Alpha+ Strong Hybrid|Delta CNG|Zeta CNG'],['Victoris','LXi|VXi|ZXi|ZXi (O)|ZXi+|ZXi+ (O)|Strong Hybrid|CNG'],['Alto K10','STD|LXi|VXi|VXi+|LXi CNG|VXi CNG'],['Celerio','LXi|VXi|ZXi|ZXi+|VXi CNG'],['XL6','Zeta|Alpha|Alpha+|Zeta CNG'],['Ignis','Sigma|Delta|Zeta|Alpha'],['S-Presso','STD|LXi|VXi|VXi+|LXi CNG|VXi CNG'],['Jimny','Zeta|Alpha'],['Invicto','Zeta+ 7 Seater|Zeta+ 8 Seater|Alpha+ 7 Seater'],['e Vitara','Delta|Zeta|Alpha',1],['Ciaz','Sigma|Delta|Zeta|Alpha'],['S-Cross','Sigma|Delta|Zeta|Alpha'],['Vitara Brezza (old)','LDi|VDi|ZDi|ZDi+|LXi|VXi|ZXi|ZXi+'],['Swift Dzire (old)','LXi|VXi|ZXi|LDi|VDi|ZDi'],['Alto 800','STD|LXi|VXi|LXi CNG'],['Alto','STD|LXi|VXi'],['Ritz','LXi|VXi|ZXi|LDi|VDi|ZDi'],['A-Star','LXi|VXi|ZXi'],['Estilo','LXi|VXi|VXi CNG'],['Stingray','LXi|VXi|VXi (O)'],['Omni','5 Seater|8 Seater|Cargo'],['Gypsy','King Soft Top|King Hard Top'],['SX4','VXi|ZXi|VDi|ZDi'],['Kizashi','Standard']]],
  ['Mahindra',0,[
    ['Scorpio-N','Z2|Z4|Z6|Z8 Select|Z8|Z8L|Z8L 4WD'],['Scorpio Classic','S|S11'],['XUV 3XO','MX1|MX2|MX2 Pro|MX3|MX3 Pro|AX5|AX5L|AX7|AX7L|REVX M|REVX A'],['Thar Roxx','MX1|MX3|MX5|AX3L|AX5L|AX7L|AX7L 4WD'],['XUV700','MX|AX3|AX5|AX5 Select|AX7|AX7L'],['XUV 7XO','AX|AX3|AX5|AX7|AX7L'],['Thar','AX (O)|LX|LX Hard Top|LX 4WD|Earth Edition'],['Bolero','B4|B6|B6 (O)'],['Bolero Neo','N4|N8|N10|N10 (O)|Neo Plus'],['BE 6','Pack One|Pack One Above|Pack Two|Pack Three Select|Pack Three',1],['XEV 9e','Pack One|Pack Two|Pack Three Select|Pack Three',1],['XEV 9S','Pack One|Pack Two|Pack Three',1],['XUV400','EC Pro|EL Pro',1],['Marazzo','M2|M4+|M6+'],['XUV300','W4|W6|W8|W8 (O)'],['XUV500','W5|W7|W9|W11|W11 (O)'],['Alturas G4','2WD|4WD'],['KUV100','K2|K4|K6|K8'],['TUV300','T4|T6|T8|T10'],['Scorpio (old)','S3|S5|S7|S9|S11|LX|SLE|VLX'],['Xylo','D2|D4|E4|E8|E9|H4|H8|H9'],['Quanto','C2|C4|C6|C8'],['Verito','D2|D4|D6'],['Verito Vibe','D2|D4|D6'],['e2o','T2|T4|T6',1],['e2o Plus','P2|P4|P6|P8',1],['e-Verito','D2|D4|D6',1],['Nuvosport','N4|N6|N8'],['Logan','D2|D4|D6']]],
  ['Tata',0,[
    ['Nexon','Smart|Smart+|Pure|Pure+|Creative|Creative+|Fearless|Fearless+|CNG'],['Punch','Pure|Adventure|Accomplished|Creative|Pure CNG|Adventure CNG|Accomplished CNG'],['Tiago','XE|XM|XT|XZ|XZ+|XE CNG|XT CNG|XZ+ CNG|NRG'],['Altroz','Smart|Pure|Creative|Accomplished|Accomplished S|Racer|CNG'],['Curvv','Smart|Pure+|Creative|Creative S|Accomplished S|Accomplished+ A'],['Harrier','Smart|Pure|Pure+|Adventure|Adventure+|Fearless|Fearless+'],['Safari','Smart|Pure|Pure+|Adventure|Adventure+|Accomplished|Accomplished+'],['Sierra','Smart|Pure|Adventure|Accomplished'],['Tigor','XE|XM|XZ|XZ+|XM CNG|XZ+ CNG'],['Nexon EV','Creative|Fearless|Fearless+|Empowered|Empowered+ LR',1],['Nexon EV Max','XZ+|XZ+ Lux',1],['Punch EV','Smart|Adventure|Empowered|Empowered+ LR',1],['Tiago EV','XE MR|XT MR|XT LR|XZ+ LR|XZ+ Tech Lux LR',1],['Curvv EV','Creative|Accomplished|Accomplished+ S|Empowered+|Empowered+ A',1],['Harrier EV','Adventure|Fearless+|Empowered|Empowered QWD',1],['Tigor EV','XE|XT|XZ+|XZ+ Lux',1],['Xpres-T EV','XM+|XZ+',1],['Sierra EV','Smart|Adventure|Accomplished',1],['Hexa','XE|XM|XM+|XT|XTA|XT 4x4'],['Zest','XE|XM|XMS|XT|XMA'],['Bolt','XE|XM|XMS|XT'],['Indica','eV2|Vista LX|Vista VX|Vista ZX'],['Indigo','eCS LS|eCS LX|eCS VX'],['Nano','STD|XE|XM|XT|XTA|GenX'],['Sumo','Gold CX|Gold EX|Gold GX'],['Safari Storme','LX|EX|VX|VX 4x4'],['Aria','Pure|Pleasure|Prestige|Pride'],['Manza','Aqua|Aura|Aura+|Elan'],['Vista','LX|VX|ZX|D90']]],
  ['Hyundai',0,[
    ['Creta','E|EX|EX (O)|S|S (O)|SX|SX Tech|SX (O)|King'],['Venue','HX2|HX4|HX5|HX6|HX7|HX8|HX10|N Line'],['Exter','EX|EX (O)|S|S (O)|S+|SX|SX (O)|SX (O) Connect|CNG'],['i20','Era|Magna|Sportz|Sportz (O)|Asta|Asta (O)|N Line'],['Grand i10 Nios','Era|Magna|Corporate|Sportz|Asta|Magna CNG|Sportz CNG'],['Aura','E|S|SX|SX (O)|S CNG|SX CNG'],['Verna','EX|S|SX|SX (O)|SX Turbo|SX (O) Turbo'],['Alcazar','Executive|Prestige|Platinum|Signature'],['Tucson','Platinum|Signature'],['Creta Electric','Executive|Smart|Premium|Excellence',1],['Ioniq 5','Long Range RWD',2],['Kona Electric','Premium|Premium Dual Tone',1],['Creta N Line','N8|N10'],['Santro','D-Lite|Era|Magna|Sportz|Asta|Magna CNG'],['Grand i10','Era|Magna|Sportz|Asta'],['i10','D-Lite|Era|Magna|Sportz|Asta'],['Eon','D-Lite|Era+|Magna+|Sportz'],['Xcent','E|S|SX|SX (O)'],['Elite i20','Era|Magna|Sportz|Asta|Asta (O)'],['i20 Active','Base|S|SX|SX (O)'],['Elantra','S|SX|SX (O)'],['Santa Fe','2WD|4WD'],['Sonata','Base|Transform|Hybrid'],['i20 (old)','Era|Magna|Sportz|Asta']]],
  ['Toyota',0,[
    ['Innova Crysta','GX|GX+|VX|ZX'],['Innova Hycross','G|GX|GX (O)|VX|VX (O)|ZX|ZX (O)'],['Urban Cruiser Hyryder','E|S|G|V|S Hybrid|G Hybrid|V Hybrid|S CNG|G CNG'],['Fortuner','4x2|4x4|Legender|GR-S'],['Glanza','E|S|G|V|S CNG|G CNG'],['Urban Cruiser Taisor','E|S|S+|G|V|E CNG'],['Rumion','S|G|V|S CNG'],['Hilux','Standard|High'],['Camry','Elegant Hybrid'],['Vellfire','Hi-Grade|VIP Executive Lounge',2],['Land Cruiser 300','ZX|GR-S',2],['Land Cruiser Prado','VX|VX L',2],['Urban Cruiser EV','Standard',1],['Innova','G|GX|VX|ZX'],['Etios','G|GD|V|VX|VD'],['Etios Liva','G|GD|V|VX|VD'],['Etios Cross','G|GD|V|VD'],['Corolla Altis','J|G|GL|VL|Hybrid'],['Yaris','J|G|V|VX'],['Urban Cruiser (old)','Mid|High|Premium']]],
  ['Kia',0,[
    ['Sonet','HTE|HTE (O)|HTK|HTK (O)|HTK+|HTX|HTX+|GTX|GTX+|X-Line'],['Seltos','HTE|HTE (O)|HTK|HTK (O)|HTK+|HTX|HTX (O)|GTX|GTX+|X-Line'],['Carens','Premium|Premium (O)|Prestige|Prestige+|Gravity|Luxury|Luxury+|X-Line'],['Carens Clavis','HTE|HTK|HTK+|HTX|HTX+'],['Syros','HTK|HTK (O)|HTK+|HTX|HTX+|HTX+ (O)'],['Carnival','Limousine|Limousine+'],['EV6','GT Line|GT Line AWD',2],['EV9','GT Line AWD',2],['Carens Clavis EV','HTK+|HTX|HTX+|HTX+ ER',1]]],
  ['Honda',0,[
    ['Amaze','V|VX|ZX|E|S'],['City','SV|V|VX|ZX|e:HEV V|e:HEV ZX'],['Elevate','SV|V|VX|ZX|Apex Edition'],['City (old)','E|S|SV|V|VX|ZX'],['Jazz','V|VX|ZX|S|SV'],['WR-V','SV|VX|S|V'],['Brio','E|S|V|VX'],['Mobilio','E|S|V|RS'],['BR-V','E|S|V|VX'],['Civic','V|VX|ZX'],['Accord','Hybrid|V6'],['CR-V','2WD|AWD']]],
  ['MG',0,[
    ['Windsor EV','Excite|Exclusive|Essence|Essence Pro',1],['Hector','Style|Shine|Select|Smart|Sharp|Savvy'],['Hector Plus','Style|Select|Smart|Sharp|Savvy'],['Astor','Sprint|Shine|Select|Sharp Pro|Savvy Pro'],['ZS EV','Executive|Excite Pro|Exclusive Plus|Essence',1],['Comet EV','Executive|Excite|Exclusive|100 Year Edition',1],['Gloster','Sharp|Savvy|Blackstorm'],['Cyberster','Standard',2],['M9','Presidential Limousine',2],['Majestor','Standard']]],
  ['Skoda',0,[
    ['Kylaq','Classic|Signature|Signature+|Prestige'],['Kushaq','Classic|Onyx|Signature|Prestige|Monte Carlo'],['Slavia','Classic|Signature|Prestige|Monte Carlo'],['Kodiaq','Sportline|Selection L&K'],['Superb','L&K|Sportline'],['Octavia','Ambition|Style|L&K|RS'],['Rapid','Active|Ambition|Style|Rider|Onyx'],['Fabia','Active|Ambition|Elegance'],['Yeti','Active|Ambition|Elegance'],['Karoq','Style']]],
  ['Renault',0,[
    ['Kiger','RXE|RXL|RXT|RXT (O)|RXZ'],['Triber','RXE|RXL|RXT|RXZ'],['Kwid','RXE|RXL|RXL (O)|RXT|Climber'],['Duster','RXE|RXL|RXS|RXZ|AWD'],['Lodgy','STD|RxE|RxL|RxZ'],['Pulse','RxE|RxL|RxZ'],['Scala','RxE|RxL|RxZ'],['Captur','RXE|RXT|Platine'],['Koleos','4x2|4x4'],['Fluence','E2|E4']]],
  ['Volkswagen',0,[
    ['Virtus','Comfortline|Highline|Topline|GT Line|GT Plus'],['Taigun','Comfortline|Highline|Topline|GT Line|GT Plus'],['Tiguan','R-Line|Elegance'],['Golf GTI','Standard'],['Polo','Trendline|Comfortline|Highline|Highline Plus|GT TSI'],['Vento','Trendline|Comfortline|Highline|Highline Plus'],['Ameo','Trendline|Comfortline|Highline'],['T-Roc','Standard'],['Jetta','Trendline|Comfortline|Highline'],['Passat','Comfortline|Highline'],['Tiguan Allspace','Standard']]],
  ['Nissan',0,[
    ['Magnite','Visia|Visia+|Acenta|N-Connecta|Tekna|Tekna+|Kuro'],['X-Trail','Standard'],['Kicks','XL|XV|XV Premium'],['Sunny','XE|XL|XV'],['Micra','XE|XL|XV'],['Micra Active','XE|XL|XV'],['Terrano','XE|XL|XV'],['Teana','XL|XV']]],
  ['BYD',0,[
    ['Atto 3','Dynamic|Premium|Superior',1],['Seal','Dynamic|Premium|Performance',1],['Sealion 7','Premium|Performance',2],['eMAX 7','Premium|Superior',1],['e6','Standard',1]]],
  ['Citroën',0,[
    ['C3','Live|Feel|Shine|Turbo'],['Basalt','You|Plus|Max'],['C3 Aircross','You|Plus|Max'],['Aircross X','You|Plus|Max'],['C5 Aircross','Feel|Shine'],['eC3','Live|Feel|Shine',1]]],
  ['Jeep',0,[
    ['Compass','Sport|Longitude|Longitude (O)|Limited (O)|Model S|Trailhawk'],['Meridian','Longitude|Longitude+|Limited|Limited (O)|Overland'],['Wrangler','Unlimited|Rubicon',2],['Grand Cherokee','Limited (O)',2]]],
  ['Force Motors',0,[
    ['Gurkha','3 Door|5 Door'],['Trax Cruiser','Standard'],['Urbania','Standard'],['One','Standard']]],
  ['Isuzu',0,[
    ['D-Max V-Cross','Z|Z Prestige|4x4'],['MU-X','4x2|4x4'],['Hi-Lander','Standard'],['MU-7','Standard']]],
  ['Tesla',1,[
    ['Model Y','RWD|Long Range RWD',1]]],
  ['VinFast',0,[
    ['VF 7','Earth|Wind|Sky',1],['VF 6','Earth|Wind',1]]],
  ['Mercedes-Benz',1,[
    ['GLC','300 4MATIC|220d 4MATIC'],['E-Class','LWB 200|LWB 220d|LWB 450 4MATIC'],['GLE','300d 4MATIC|450 4MATIC|53 AMG'],['C-Class','200|220d|300 AMG Line'],['GLA','200|220d 4MATIC'],['GLS','450|450d|Maybach GLS 600'],['S-Class','350d|450 4MATIC|Maybach S 580|Maybach S 680'],['A-Class Limousine','200|200d'],['CLE Cabriolet','300 4MATIC'],['G-Class','400d|G 63 AMG'],['EQS SUV','450 4MATIC|580 4MATIC',1],['EQE SUV','500 4MATIC',1],['EQA','250+',1],['EQC','400 4MATIC',1],['EQB','250+|350 4MATIC',1],['EQS','580 4MATIC|AMG EQS 53',1],['G 580 with EQ Technology','Edition One',1],['AMG GT','63 S|53'],['Maybach EQS SUV','680',1],['GLB','200|220d'],['GLE Coupe','53 AMG'],['CLA','200|200 CDI|45 AMG'],['B-Class','180|200 CDI'],['A-Class (hatchback)','180|200 CDI'],['GL-Class','350 CDI|63 AMG'],['ML-Class','250 CDI|350 CDI'],['SLK','350|55 AMG']]],
  ['BMW',1,[
    ['3 Series','330Li M Sport|330Li M Sport Pro|M340i xDrive'],['X1','sDrive18i|sDrive18d|M Sport'],['5 Series','530Li M Sport|LWB'],['X5','xDrive40i|xDrive30d|M Sport'],['X3','xDrive20|xDrive20d|M Sport'],['2 Series Gran Coupe','218i M Sport|218i M Sport Pro'],['7 Series','740i M Sport|740d M Sport'],['X7','xDrive40i|xDrive40d|M Sport'],['Z4','M40i'],['M2','Coupe'],['M4','Competition|CS'],['M5','Standard'],['XM','Plug-in Hybrid'],['X5 M','Competition'],['iX1','eDrive20L|xDrive30',1],['iX','xDrive40|xDrive50|M60',1],['i4','eDrive35|eDrive40',1],['i5','M60 xDrive',1],['i7','eDrive50|xDrive60|M70',1],['iX3','xDrive',1],['X4','xDrive20d|xDrive30i'],['6 Series GT','620d|630i|630d'],['3 Series GT','320d|330i'],['X6','xDrive40i'],['1 Series','116i|118d'],['5 Series (old)','520d|530d|530i'],['3 Series (old)','320d|330i']]],
  ['Audi',1,[
    ['Q5','Premium Plus|Technology|Sportback'],['Q3','Premium|Premium Plus|Technology|Sportback'],['A4','Premium|Premium Plus|Technology'],['A6','Premium Plus|Technology'],['Q7','Premium Plus|Technology|Signature Edition'],['Q8','Celebration|Technology'],['A8 L','Celebration|Technology'],['RS Q8','Standard'],['RS5','Sportback'],['S5','Sportback'],['Q8 e-tron','50|55|Sportback',1],['e-tron GT','Standard|RS',1],['e-tron','50|55|Sportback',1],['Q6 e-tron','Quattro|Sportback',1],['Q2','Standard|Premium|Premium Plus|Technology'],['A3','Premium|Premium Plus|Technology'],['A3 Cabriolet','Premium Plus'],['TT','Coupe'],['R8','V10|V10 Plus'],['A5','Sportback|Cabriolet'],['Q5 (old)','30 TDI|45 TFSI']]],
  ['Land Rover',1,[
    ['Defender','90|110|130|X-Dynamic|X|Octa'],['Range Rover Velar','Dynamic SE|Dynamic HSE'],['Range Rover Evoque','S|Dynamic SE'],['Range Rover Sport','Dynamic SE|Dynamic HSE|Autobiography|SV'],['Range Rover','SE|HSE|Autobiography|SV'],['Discovery Sport','S|Dynamic SE'],['Discovery','S|HSE|Metropolitan Edition'],['Freelander 2','S|SE|HSE']]],
  ['Volvo',1,[
    ['XC60','B5 Ultimate'],['XC90','B5 Ultimate'],['XC40 Recharge','Ultimate',1],['EX30','Ultra',1],['C40 Recharge','Ultimate',1],['EX40','Ultimate',1],['EX90','Ultra',1],['XC40','B4 Ultimate'],['S90','B5 Ultimate'],['S60','B5 Inscription'],['V40','Kinetic|R-Design'],['S80','D4|D5']]],
  ['Lexus',1,[
    ['ES','300h Exquisite|300h Luxury'],['NX','350h Exquisite|350h Luxury|F Sport'],['RX','350h Luxury|500h F Sport+'],['LM','350h 7 Seater|350h 4 Seater'],['LX','500d'],['LS','500h'],['LC','500h']]],
  ['MINI',1,[
    ['Cooper S','3 Door|John Cooper Works'],['Countryman','S|JCW'],['Countryman Electric','E|SE All4',1],['Cooper SE','Electric',1],['Cooper Convertible','S']]],
  ['Porsche',1,[
    ['Macan','Standard|T|S|GTS'],['Cayenne','Standard|Coupe|E-Hybrid|Turbo GT'],['911','Carrera|Carrera S|Carrera GTS|Turbo S|GT3'],['Panamera','Standard|4|GTS|Turbo E-Hybrid'],['Macan Electric','4|Turbo',1],['Taycan','Standard|4S|Turbo|Turbo S|Cross Turismo',1],['718 Cayman','Standard|GTS'],['718 Boxster','Standard|GTS']]],
  ['Jaguar',1,[
    ['F-Pace','R-Dynamic S'],['I-Pace','HSE',1],['F-Type','R-Dynamic|R'],['XE','S|SE'],['XF','Prestige|Portfolio|R-Sport'],['XJ','50|L'],['E-Pace','S|SE|HSE']]],
  ['Lamborghini',1,[['Urus','S|Performante|SE'],['Huracan','EVO|Tecnica|STO|Sterrato'],['Revuelto','Standard'],['Temerario','Standard'],['Aventador','S|SVJ']]],
  ['Ferrari',1,[['Roma','Coupe|Spider'],['296 GTB','Standard'],['SF90 Stradale','Standard'],['Purosangue','Standard'],['12Cilindri','Standard'],['F8 Tributo','Standard'],['Portofino','M']]],
  ['Rolls-Royce',1,[['Cullinan','Series II|Black Badge'],['Ghost','Series II|Black Badge'],['Phantom','Standard|EWB'],['Spectre','Standard',1],['Wraith','Standard'],['Dawn','Standard']]],
  ['Bentley',1,[['Bentayga','V8|EWB|Azure'],['Continental GT','Speed|Azure'],['Flying Spur','Speed|Azure'],['Mulsanne','Standard']]],
  ['Maserati',1,[['Grecale','GT|Modena|Trofeo'],['Levante','GT|Modena|Trofeo'],['Ghibli','GT|Modena'],['Quattroporte','GT|Modena'],['MC20','Standard'],['GranTurismo','Modena|Trofeo|Folgore']]],
  ['Aston Martin',1,[['DBX','707'],['Vantage','Standard'],['DB12','Coupe|Volante'],['Vanquish','Standard']]],
  ['McLaren',1,[['750S','Coupe|Spider'],['Artura','Standard'],['GT','Standard']]],
  ['Lotus',1,[['Eletre','Standard|S|R',1],['Emeya','Standard|R',1]]],
  ['Ford',0,[
    ['EcoSport','Ambiente|Trend|Titanium|Titanium+|Sports'],['Endeavour','Titanium|Titanium+|Sport'],['Figo','Ambiente|Trend|Titanium|Titanium+'],['Aspire','Ambiente|Trend|Titanium|Titanium+'],['Freestyle','Ambiente|Trend|Titanium|Flair'],['Figo (old)','LXi|EXi|ZXi'],['Fiesta','Ambiente|Trend|Titanium|Titanium+'],['Fiesta Classic','LXi|CLXi'],['Mustang','GT']]],
  ['Chevrolet',0,[
    ['Beat','LS|LT|LT (O)'],['Spark','LS|LT'],['Sail','LS|LT|LT (O)'],['Sail U-VA','LS|LT'],['Cruze','LT|LTZ'],['Enjoy','LS|LT|LTZ'],['Tavera','Neo 3 LS|Neo 3 LT'],['Captiva','LT|LTZ'],['Trailblazer','LTZ'],['Aveo','LS|LT'],['Optra Magnum','LS|LT']]],
  ['Fiat',0,[
    ['Punto Evo','Active|Dynamic|Emotion'],['Linea','Active|Dynamic|Emotion'],['Avventura','Active|Dynamic|Emotion'],['Urban Cross','Active|Dynamic'],['Abarth Punto','Standard'],['Punto','Active|Dynamic|Emotion']]],
  ['Datsun',0,[
    ['redi-GO','D|A|T|T (O)'],['GO','D|A|T|T (O)'],['GO+','D|A|T|T (O)']]],
  ['Mitsubishi',0,[
    ['Pajero Sport','4x2|4x4'],['Outlander','Standard'],['Lancer','GLX|GLXD'],['Montero','Standard'],['Cedia','Sports']]],
  ['Ssangyong',0,[['Rexton','RX5|RX6|RX7']]],
  ['Hindustan Motors',0,[['Ambassador','Classic|Encore|Avigo']]],
  ['Premier',0,[['Rio','GLS|GLX|DX']]]
  ];
  var out={order:[],models:{},variants:{},cls:{},luxuryMakes:{}};
  D.forEach(function(m){
    var make=m[0];out.order.push(make);if(m[1])out.luxuryMakes[make]=true;
    out.models[make]=[];
    m[2].forEach(function(r){
      out.models[make].push(r[0]);
      out.variants[make+'|'+r[0]]=V(r[1]);
      var c=m[1]?'luxury':(r[2]===2?'luxury':(r[2]===1?'ev':''));
      if(c) out.cls[make+'|'+r[0]]=c;
    });
  });
  // 'luxury' | 'ev' | '' for a make and model ('' for Other or unknown).
  out.category=function(make,model){
    if(!make||make==='Other') return '';
    if(out.luxuryMakes[make]) return 'luxury';
    return out.cls[make+'|'+model]||'';
  };
  window.CPM_CARS=out;
})();
