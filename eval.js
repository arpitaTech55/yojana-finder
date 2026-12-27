import {search,baseline} from "./src/engine.js";
// [question, schemes that should come back]
const T=[
["19 year old OBC student, family income 3 lakh, need scholarship","csss"],
["OBC college student income 2 lakh scholarship","obc csss"],
["SC student, family income 1.5 lakh, scholarship","sc csss"],
["general category student income 4 lakh scholarship","csss"],
["general student income 6 lakh scholarship",""],
["I am 45 years old and want a pension",""],
["I am 30 years old and want a pension","apy"],
["accident insurance for a 65 year old","pmsby"],
["insurance for a 60 year old","pmsby"],
["life and accident insurance, age 25","pmsby pmjjby"],
["मैं 20 साल का ओबीसी छात्र हूँ, आय 2 लाख, छात्रवृत्ति चाहिए","obc csss"],
["एससी छात्रा, आय 2 लाख, वजीफा","sc csss"],
["मेरी उम्र 35 है, पेंशन योजना बताइए","apy"],
["उम्र 55, बीमा चाहिए","pmsby"],
["बुढ़ापे के लिए योजना, 28 साल","apy"],
["money for college fees, SC, income 2 lakh","sc csss"],
["old age income plan, I am 22 years","apy"],
["cover if I die, age 40","pmjjby"],
["help with my studies, OBC, 2.4 lakh","obc csss"],
["student with family income 5 lakh, any scholarship?",""],
["I am a farmer, age 72","kisan pmfby kcc vay pmsby"],
["मैं किसान हूँ","kisan pmfby kcc"],
["housewife, age 30, need a cooking gas connection","pmuy"],
["pregnant woman, age 25","pmmvy"],
["savings for my daughter","ssy"]];
for(const [name,run] of [["keyword only",q=>baseline(q)],["with Hindi mapping + eligibility rules",q=>search(q).matches]]){
  let exact=0,found=0,total=0;
  for(const [q,e] of T){
    const want=e?e.split(" "):[], got=run(q).slice(0,3).map(x=>x.id);
    total+=want.length; found+=want.filter(x=>got.includes(x)).length;
    if(want.every(x=>got.includes(x))&&got.every(x=>want.includes(x)))exact++;
  }
  console.log(`${name}: recall@3 ${(100*found/total).toFixed(0)}%, exact match ${exact}/${T.length}`);
}
