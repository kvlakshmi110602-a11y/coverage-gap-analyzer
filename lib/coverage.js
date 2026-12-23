// Coverage Gap Analyzer — needs-based sample calculation. Fake/sample data only,
// not financial advice. All money in integer cents to avoid float drift.
const SAMPLE_PROFILES=[
 {id:"young-family",label:"Young family (sample)",annualIncomeCents:9500000,dependents:2,yearsToReplace:15,debtsCents:28500000,educationGoalCents:12000000,finalExpensesCents:2500000,existingCoverageCents:30000000,liquidAssetsCents:4500000,monthlyBudgetCents:18000,ageBand:"30s",smoker:false},
 {id:"single-professional",label:"Single professional (sample)",annualIncomeCents:11000000,dependents:0,yearsToReplace:5,debtsCents:3200000,educationGoalCents:0,finalExpensesCents:2000000,existingCoverageCents:11000000,liquidAssetsCents:8000000,monthlyBudgetCents:12000,ageBand:"30s",smoker:false},
 {id:"near-retirement",label:"Near retirement (sample)",annualIncomeCents:13000000,dependents:1,yearsToReplace:7,debtsCents:9000000,educationGoalCents:0,finalExpensesCents:3000000,existingCoverageCents:50000000,liquidAssetsCents:42000000,monthlyBudgetCents:25000,ageBand:"50s",smoker:false},
];
// Illustrative sample rate per $1,000 of term coverage per month, by age band.
const RATE_PER_1000={ "20s":6, "30s":9, "40s":16, "50s":38, "60s":85 }; // cents
function validate(input){
 const errors={};
 const num=(k,min,max)=>{const v=input[k]; if(typeof v!=="number"||!Number.isFinite(v)) errors[k]="Enter a number."; else if(v<min||v>max) errors[k]=`Must be between ${min} and ${max}.`;};
 num("annualIncomeCents",0,1000000000); num("dependents",0,12); num("yearsToReplace",0,40);
 num("debtsCents",0,1000000000); num("educationGoalCents",0,1000000000); num("finalExpensesCents",0,100000000);
 num("existingCoverageCents",0,2000000000); num("liquidAssetsCents",0,2000000000); num("monthlyBudgetCents",0,10000000);
 if(!RATE_PER_1000[input.ageBand]) errors.ageBand="Choose an age band.";
 if(typeof input.smoker!=="boolean") errors.smoker="Choose yes or no.";
 return errors;
}
function estimateMonthlyPremiumCents(coverageCents,ageBand,smoker){
 if(coverageCents<=0) return 0;
 const base=RATE_PER_1000[ageBand]||9;
 const rate=smoker?Math.round(base*2.4):base;
 return Math.round((coverageCents/100000)*rate); // per $1,000 = 100000 cents
}
function analyze(input){
 const errors=validate(input);
 if(Object.keys(errors).length) return {ok:false,status:400,errors};
 // Needs method: income replacement (adjusted for dependents) + debts + education + final expenses,
 // minus existing coverage and liquid assets the family could use.
 const dependentFactor=input.dependents===0?0.6:input.dependents===1?0.85:1;
 const incomeNeedCents=Math.round(input.annualIncomeCents*input.yearsToReplace*dependentFactor);
 const grossNeedCents=incomeNeedCents+input.debtsCents+input.educationGoalCents+input.finalExpensesCents;
 const resourcesCents=input.existingCoverageCents+input.liquidAssetsCents;
 const gapCents=Math.max(0,grossNeedCents-resourcesCents);
 const surplusCents=Math.max(0,resourcesCents-grossNeedCents);
 const coverageRatio=grossNeedCents===0?1:Math.min(1,resourcesCents/grossNeedCents);
 const status=gapCents===0?"covered":coverageRatio>=0.75?"mostly-covered":coverageRatio>=0.4?"under-covered":"significantly-under-covered";
 const premiumCents=estimateMonthlyPremiumCents(gapCents,input.ageBand,input.smoker);
 const affordable=premiumCents<=input.monthlyBudgetCents;
 // What the monthly budget alone could buy (illustrative), rounded down to nearest $10k.
 const rate=(RATE_PER_1000[input.ageBand]||9)*(input.smoker?2.4:1);
 const budgetCoverageCents=rate>0?Math.floor((input.monthlyBudgetCents/rate)*100000/1000000)*1000000:0;
 const scenarios=[0.5,0.75,1].map(f=>{
   const cover=Math.round(gapCents*f/1000000)*1000000;
   return {label:`${Math.round(f*100)}% of gap`,coverageCents:cover,monthlyPremiumCents:estimateMonthlyPremiumCents(cover,input.ageBand,input.smoker),remainingGapCents:Math.max(0,gapCents-cover)};
 });
 const breakdown=[
  {label:"Income replacement",amountCents:incomeNeedCents,note:`${input.yearsToReplace} years × income${input.dependents===0?" × 0.6 (no dependents)":input.dependents===1?" × 0.85 (1 dependent)":" (2+ dependents)"}`},
  {label:"Debts to clear",amountCents:input.debtsCents,note:"Mortgage and other debts (sample)"},
  {label:"Education goal",amountCents:input.educationGoalCents,note:"Future education funding (sample)"},
  {label:"Final expenses",amountCents:input.finalExpensesCents,note:"Funeral and settling costs (sample)"},
  {label:"Existing coverage",amountCents:-input.existingCoverageCents,note:"Policies already in place"},
  {label:"Liquid assets",amountCents:-input.liquidAssetsCents,note:"Savings the family could use"},
 ];
 const actionPlan=[];
 if(gapCents===0) actionPlan.push("No gap on these sample assumptions — review again after a life change (new dependent, home, job).");
 else{
   actionPlan.push(`Consider term coverage around the gap amount; compare the 50% / 75% / 100% scenarios against your monthly budget.`);
   if(!affordable) actionPlan.push("Full-gap premium estimate is above the monthly budget — the budget-coverage figure shows what the budget alone could buy in this sample model.");
   if(input.dependents>0) actionPlan.push("Confirm beneficiaries and guardianship wishes are up to date.");
   actionPlan.push("Re-check employer group coverage: it usually ends when employment ends, so count it separately from portable cover.");
 }
 return {ok:true,incomeNeedCents,grossNeedCents,resourcesCents,gapCents,surplusCents,coverageRatio:Math.round(coverageRatio*1000)/1000,status,estimatedMonthlyPremiumCents:premiumCents,affordable,budgetCoverageCents,scenarios,breakdown,actionPlan,disclaimer:"Sample calculation with illustrative rates only — not financial advice or a quote."};
}
function createStore(){return {analyses:[]};}
function saveAnalysis(store,input,label){
 const r=analyze(input); if(!r.ok) return r;
 const rec={id:`analysis-${store.analyses.length+1}`,label:label||"Saved analysis",createdAt:new Date().toISOString(),input,gapCents:r.gapCents,status:r.status,coverageRatio:r.coverageRatio};
 store.analyses.push(rec); return {ok:true,record:rec,result:r};
}
module.exports={SAMPLE_PROFILES,RATE_PER_1000,validate,estimateMonthlyPremiumCents,analyze,createStore,saveAnalysis};
