import React,{useState} from "react";
import type {AnalysisResult,CoverageInput} from "../types";
const money=(c:number)=>"$"+(c/100).toLocaleString(undefined,{maximumFractionDigits:0});
// Accessible React/TypeScript version of the demo form: labelled inputs,
// aria-live results, status as text (not colour alone).
export default function CoverageGapAnalyzer(){
 const [result,setResult]=useState<AnalysisResult|null>(null);
 const [error,setError]=useState("");
 async function onSubmit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault(); setError("");
  const f=new FormData(e.currentTarget); const dollars=(n:string)=>Number(f.get(n)||0)*100;
  const input:CoverageInput={annualIncomeCents:dollars("annualIncome"),dependents:Number(f.get("dependents")||0),yearsToReplace:Number(f.get("yearsToReplace")||0),debtsCents:dollars("debts"),educationGoalCents:dollars("educationGoal"),finalExpensesCents:dollars("finalExpenses"),existingCoverageCents:dollars("existingCoverage"),liquidAssetsCents:dollars("liquidAssets"),monthlyBudgetCents:dollars("monthlyBudget"),ageBand:String(f.get("ageBand")||"30s"),smoker:f.get("smoker")==="true"};
  const res=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
  const data=await res.json();
  if(!data.ok){setError(Object.values(data.errors||{}).join(" "));return;}
  setResult(data);
 }
 return(<section><h1>Coverage Gap Analyzer</h1>
 <p>Sample data only — illustrative calculation, not financial advice or a quote.</p>
 <form onSubmit={onSubmit}>
  <label>Annual income ($) <input name="annualIncome" type="number" min="0" required/></label>
  <label>Dependents <input name="dependents" type="number" min="0" max="12" required/></label>
  <label>Years of income to replace <input name="yearsToReplace" type="number" min="0" max="40" required/></label>
  <label>Debts to clear ($) <input name="debts" type="number" min="0" required/></label>
  <label>Education goal ($) <input name="educationGoal" type="number" min="0" required/></label>
  <label>Final expenses ($) <input name="finalExpenses" type="number" min="0" required/></label>
  <label>Existing coverage ($) <input name="existingCoverage" type="number" min="0" required/></label>
  <label>Liquid assets ($) <input name="liquidAssets" type="number" min="0" required/></label>
  <label>Monthly budget ($) <input name="monthlyBudget" type="number" min="0" required/></label>
  <label>Age band <select name="ageBand"><option>20s</option><option>30s</option><option>40s</option><option>50s</option><option>60s</option></select></label>
  <label>Smoker <select name="smoker"><option value="false">No</option><option value="true">Yes</option></select></label>
  <button type="submit">Analyze coverage</button>
 </form>
 {error&&<p role="alert">{error}</p>}
 <div aria-live="polite">{result&&(<div><h2>{result.status.replaceAll("-"," ")} — gap {money(result.gapCents)}</h2>
 <p>Coverage ratio {Math.round(result.coverageRatio*100)}% · illustrative premium {money(result.estimatedMonthlyPremiumCents)}/month ({result.affordable?"within":"above"} budget)</p>
 <ul>{result.scenarios.map(s=><li key={s.label}>{s.label}: {money(s.coverageCents)} at {money(s.monthlyPremiumCents)}/month</li>)}</ul>
 <p><small>{result.disclaimer}</small></p></div>)}</div></section>);
}
