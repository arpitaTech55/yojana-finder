// Scheme data and search logic, shared by the web page and eval.js
const obc="https://www.myscheme.gov.in/schemes/pm-yasasvipmsobcebcdnts", js="https://services.india.gov.in/service/detail/access-reserve-bank-of-india-rbi";
const SCHEMES=[
 {id:"obc",type:"scholarship",name:"PM YASASVI Post-Matric Scholarship (OBC)",text:"Scholarship for OBC, EBC and DNT students studying after class 10. Family income up to Rs 2.5 lakh a year. Some states set a lower limit.",cat:"obc",income:2.5,student:true,url:obc},
 {id:"sc",type:"scholarship",name:"Post-Matric Scholarship for SC students",text:"Scholarship for Scheduled Caste students studying after class 10. Family income up to Rs 2.5 lakh a year.",cat:"sc",income:2.5,student:true,url:"https://manipurobcsc.mn.gov.in/?p=23"},
 {id:"csss",type:"scholarship",name:"Central Sector Scholarship (PM-USP)",text:"Merit scholarship for college and university students above the 80th percentile in class 12, regular course, family income up to Rs 4.5 lakh, no other scholarship.",income:4.5,student:true,url:"https://Scholarships.Gov.In/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf"},
 {id:"apy",type:"pension",name:"Atal Pension Yojana",text:"Pension after age 60. Join between 18 and 40 with a savings account. Income tax payers cannot newly join.",min:18,max:40,url:js},
 {id:"pmsby",type:"insurance",name:"PM Suraksha Bima Yojana",text:"Accident insurance for ages 18 to 70 with a savings account.",min:18,max:70,url:js},
 {id:"pmjjby",type:"insurance",name:"PM Jeevan Jyoti Bima Yojana",text:"Life insurance for ages 18 to 50 with a bank account.",min:18,max:50,url:"https://myscheme.gov.in/schemes/pmjjby"}
];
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
    cat:/\bobc\b|ओबीसी|पिछड़ा/.test(t)?"obc":/\bsc\b|scheduled caste|एससी|अनुसूचित जाति/.test(t)?"sc":/\bgeneral\b|सामान्य/.test(t)?"general":null,
    student:/student|college|study|छात्र|पढ़|कॉलेज/.test(t)};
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
    const no=[], check=[];
    if(s.cat){ if(!p.cat)check.push("your category"); else if(p.cat!==s.cat)no.push("only for "+s.cat.toUpperCase()); }
    if(s.income){ if(p.income==null)check.push("family income"); else if(p.income>s.income)no.push("income limit is ₹"+s.income+" lakh"); }
    if(s.min){ if(p.age==null)check.push("your age"); else if(p.age<s.min||p.age>s.max)no.push("age must be "+s.min+"–"+s.max); }
    if(s.student&&!p.student)check.push("that you are a student");
    (no.length?rejected:matches).push({...s,no,check,score:score(full,i)+(p.student&&s.student?2:0)});
  });
  matches.sort((a,b)=>b.score-a.score||a.check.length-b.check.length);
  return {matches,rejected};
}
const baseline=q=>SCHEMES.map((s,i)=>({id:s.id,score:score(q,i)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
export {SCHEMES,search,baseline,evaluate,profile};
