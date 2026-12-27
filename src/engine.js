// Scheme data and search logic, shared by the web page and eval.js
const obc="https://www.myscheme.gov.in/schemes/pm-yasasvipmsobcebcdnts", js="https://jansuraksha.gov.in";
const SCHEMES=[
 {id:"obc",type:"scholarship",name:"PM YASASVI Post-Matric Scholarship (OBC)",text:"Scholarship for OBC, EBC and DNT students studying after class 10. Family income up to Rs 2.5 lakh a year. Some states set a lower limit.",cat:"obc",income:2.5,student:true,url:obc},
 {id:"sc",type:"scholarship",name:"Post-Matric Scholarship for SC students",text:"Scholarship for Scheduled Caste students studying after class 10. Family income up to Rs 2.5 lakh a year.",cat:"sc",income:2.5,student:true,url:"https://scholarships.gov.in"},
 {id:"csss",type:"scholarship",name:"Central Sector Scholarship (PM-USP)",text:"Merit scholarship for college and university students above the 80th percentile in class 12, regular course, family income up to Rs 4.5 lakh, no other scholarship.",income:4.5,student:true,url:"https://scholarships.gov.in"},
 {id:"apy",type:"pension",name:"Atal Pension Yojana",text:"Pension after age 60. Join between 18 and 40 with a savings account. Income tax payers cannot newly join.",min:18,max:40,url:js},
 {id:"pmsby",type:"insurance",name:"PM Suraksha Bima Yojana",text:"Accident insurance for ages 18 to 70 with a savings account.",min:18,max:70,url:js},
 {id:"pmjjby",type:"insurance",name:"PM Jeevan Jyoti Bima Yojana",text:"Life insurance for ages 18 to 50 with a bank account.",min:18,max:50,url:"https://jansuraksha.gov.in"},
 {id:"kisan",type:"farming",name:"PM-KISAN",text:"Income support of Rs 6000 a year for farmer families with cultivable land. Higher income groups are excluded.",need:"farmer",url:"https://pmkisan.gov.in"},
 {id:"pmfby",type:"farming",name:"PM Fasal Bima Yojana",text:"Crop insurance for farmers growing notified crops. Apply before the season deadline.",need:"farmer",url:"https://pmfby.gov.in"},
 {id:"kcc",type:"farming",name:"Kisan Credit Card",text:"Bank credit for farmers for cultivation and allied activities.",need:"farmer",url:"https://www.jansamarth.in"},
 {id:"pmuy",type:"household",name:"PM Ujjwala Yojana",text:"LPG cooking gas connection for adult women from poor households that do not have one.",need:"woman",min:18,url:"https://www.pmuy.gov.in"},
 {id:"pmmvy",type:"health",name:"PM Matru Vandana Yojana",text:"Maternity cash benefit for pregnant women and new mothers, for a first child, or a second child if a girl.",need:"pregnant",url:"https://pmmvy.wcd.gov.in"},
 {id:"ssy",type:"savings",name:"Sukanya Samriddhi Yojana",text:"Savings account in the name of a girl child below 10 years.",need:"daughter",url:"https://www.indiapost.gov.in"},
 {id:"vay",type:"health",name:"Ayushman Vay Vandana (70+)",text:"Health cover of up to Rs 5 lakh a year for citizens aged 70 and above, at any income.",min:70,url:"https://beneficiary.nha.gov.in"},
 {id:"st",type:"scholarship",name:"Post-Matric Scholarship for ST students",benefit:"Study fees and allowance",text:"Scholarship for Scheduled Tribe students after class 10.",cat:"st",income:2.5,student:true,url:"https://scholarships.gov.in"},
 {id:"dis",type:"scholarship",name:"Scholarship for Students with Disabilities",benefit:"Study support",text:"For students with at least 40% disability, after class 10.",need:"disabled",income:2.5,student:true,url:"https://scholarships.gov.in"},
 {id:"pragati",type:"scholarship",name:"AICTE Pragati Scholarship",benefit:"Support for girls in technical courses",text:"For girls in AICTE approved technical degree or diploma courses.",need:"woman",income:8,student:true,url:"https://www.aicte-india.org"},
 {id:"vidya",type:"loan",name:"PM Vidyalaxmi",benefit:"Education loan",text:"Education loans for students admitted to eligible higher education institutes.",student:true,url:"https://pmvidyalaxmi.co.in"},
 {id:"jdy",type:"savings",name:"PM Jan Dhan Yojana",benefit:"Basic bank account",text:"Zero balance bank account for people without one.",min:10,url:"https://pmjdy.gov.in"},
 {id:"sym",type:"pension",name:"PM Shram Yogi Maandhan",benefit:"₹3,000 monthly after 60",text:"Pension for unorganised workers earning up to Rs 15000 a month.",need:"worker",min:18,max:40,url:"https://maandhan.in"},
 {id:"kmy",type:"pension",name:"PM Kisan Maandhan",benefit:"Pension after 60",text:"Contributory pension for small and marginal farmers.",need:"farmer",min:18,max:40,url:"https://maandhan.in"},
 {id:"eshram",type:"work",name:"e-Shram Card",benefit:"Worker registration",text:"National registration for unorganised workers.",need:"worker",min:16,max:59,url:"https://eshram.gov.in"},
 {id:"svanidhi",type:"loan",name:"PM SVANidhi",benefit:"Working capital loan",text:"Loans for street vendors.",need:"vendor",url:"https://pmsvanidhi.mohua.gov.in"},
 {id:"vishwa",type:"work",name:"PM Vishwakarma",benefit:"Training, toolkit and credit",text:"For self-employed artisans in listed traditional trades.",need:"artisan",min:18,url:"https://pmvishwakarma.gov.in"},
 {id:"mudra",type:"loan",name:"PM Mudra Yojana",benefit:"Small business loan",text:"Loans for small non-farm businesses.",need:"business",min:18,url:"https://www.mudra.org.in"},
 {id:"pmegp",type:"loan",name:"PM Employment Generation Programme",benefit:"Subsidy on business loan",text:"Help to start a new small enterprise.",need:"business",min:18,url:"https://www.kviconline.gov.in"},
 {id:"pmay",type:"housing",name:"PM Awas Yojana",benefit:"Help to build or buy a house",text:"For eligible households without a pucca house.",need:"nohouse",min:18,url:"https://pmaymis.gov.in"}
];
const ASK={disabled:"that you have a disability",worker:"that you are an unorganised worker",vendor:"that you are a street vendor",artisan:"that you are an artisan",business:"that you run or plan a business",nohouse:"that you have no pucca house",farmer:"that you are a farmer",woman:"that you are a woman",pregnant:"that you are pregnant or a new mother",daughter:"that you have a daughter under 10"};
const HINDI={"छात्रवृत्ति":"scholarship","पेंशन":"pension","बीमा":"insurance","दुर्घटना":"accident","जीवन":"life","छात्र":"student","पढ़":"student","कॉलेज":"college student","बुढ़ापे":"pension","वजीफा":"scholarship"};
const words=s=>s.toLowerCase().match(/[a-z]+/g)||[];
const docs=SCHEMES.map(s=>words(s.name+" "+s.text+" "+s.type));
function score(q,i){ // BM25
  const avg=docs.reduce((a,d)=>a+d.length,0)/docs.length;
  return [...new Set(words(q))].reduce((sum,w)=>{
    const tf=docs[i].filter(x=>x===w).length, df=docs.filter(d=>d.includes(w)).length;
    return tf?sum+Math.log(1+(docs.length-df+.5)/(df+.5))*tf*2.2/(tf+1.2*(.25+.75*docs[i].length/avg)):sum;
  },0);
}
function profile(q){
  const t=q.toLowerCase();
  const age=t.match(/(\d{1,2})[\s-]*(?:year|yr|साल|वर्ष)/)||t.match(/(?:age|उम्र|आयु)\D{0,6}(\d{1,2})/);
  const inc=t.match(/([\d.]+)\s*(?:lakh|lac|लाख)/);
  return {age:age&&+age[1], income:inc&&+inc[1],
    cat:/\bobc\b|ओबीसी|पिछड़ा/.test(t)?"obc":/\bsc\b|scheduled caste|एससी|अनुसूचित जाति/.test(t)?"sc":/\bst\b|scheduled tribe|आदिवासी|जनजाति/.test(t)?"st":/\bgeneral\b|सामान्य/.test(t)?"general":null,
    student:/student|college|study|छात्र|पढ़|कॉलेज/.test(t),
    farmer:/farmer|farming|kisan|किसान|खेती/.test(t), woman:/woman|female|housewife|homemaker|mother|pregnan|महिला|गृहिणी|गर्भ/.test(t),
    pregnant:/pregnan|गर्भ/.test(t), disabled:/disab|divyang|दिव्यांग/.test(t), worker:/labour|labor|worker|मजदूर/.test(t), vendor:/vendor|hawker|रेहड़ी/.test(t), artisan:/artisan|tailor|carpenter|potter|कारीगर/.test(t), business:/business|shop|व्यापार|दुकान/.test(t), nohouse:/house|घर|मकान/.test(t), daughter:/daughter|बेटी/.test(t)};
}
function search(q){
  const full=q+" "+Object.keys(HINDI).filter(k=>q.includes(k)).map(k=>HINDI[k]).join(" ");
  const want=["scholarship","pension","insurance"].filter(x=>full.toLowerCase().includes(x));
  return evaluate(profile(q),full,want);
}
function evaluate(p,full="",want=[]){
  const matches=[], rejected=[];
  SCHEMES.forEach((s,i)=>{
    if(want.length&&!want.includes(s.type))return;
    if((s.student&&!p.student)||(s.need&&!p[s.need])||(s.cat&&p.cat&&p.cat!==s.cat))return;
    const no=[], check=[];
    if(s.cat){ if(!p.cat)check.push("your category"); else if(p.cat!==s.cat)no.push("only for "+s.cat.toUpperCase()); }
    if(s.income){ if(p.income==null)check.push("family income"); else if(p.income>s.income)no.push("income limit is ₹"+s.income+" lakh"); }
    if(s.min){  if(p.age==null)check.push("your age"); else if(p.age<s.min||(s.max&&p.age>s.max))no.push("age must be "+s.min+(s.max?"–"+s.max:" or above")); }
    if(s.student&&!p.student)check.push("that you are a student");
    if(s.need&&!p[s.need])check.push(ASK[s.need]);
    (no.length?rejected:matches).push({...s,no,check,score:score(full,i)+(p.student&&s.student?2:0)+(s.need&&p[s.need]?3:0)});
  });
  matches.sort((a,b)=>b.score-a.score||a.check.length-b.check.length);
  return {matches,rejected};
}
const baseline=q=>SCHEMES.map((s,i)=>({id:s.id,score:score(q,i)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
export {SCHEMES,search,baseline,evaluate,profile};
