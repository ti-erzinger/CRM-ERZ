#!/usr/bin/env node
// Testes das funcoes puras de remapeamento. Rode: node scripts/base44-data-import.test.mjs
import { stripGenerated, remapRefs } from './base44-data-import.mjs';
let pass=0, fail=0;
const ok=(c,m)=>{ c?(pass++,console.log("  PASS "+m)):(fail++,console.log("  FAIL "+m)); };

// 1. campos gerados removidos
const s = stripGenerated({id:"x",created_date:"d",created_by:"u",name:"N",value:1});
ok(!('id' in s) && !('created_date' in s) && !('created_by' in s), "remove id/created_date/created_by");
ok(s.name==="N" && s.value===1, "preserva campos de negocio");

// 2. Deal: project_id DIFERIDO (nao vai na fase 1)
const idMap={Company:{c1:"C1"},Contact:{ct1:"CT1"},Funnel:{f1:"F1"},EngProject:{p1:"P1"}};
const r=remapRefs("Deal",{company_id:"c1",contact_id:"ct1",funnel_id:"f1",project_id:"p1",title:"T"},idMap);
ok(!('project_id' in r.data), "Deal.project_id OMITIDO na fase 1 (quebra do ciclo)");
ok(r.data.company_id==="C1" && r.data.contact_id==="CT1" && r.data.funnel_id==="F1", "demais refs remapeadas");
ok(r.unresolved.length===0, "nenhuma orfa quando tudo resolve");

// 3. orfa -> null + reportada
const r2=remapRefs("Contact",{company_id:"NAO_EXISTE",name:"J"},{Company:{}});
ok(r2.data.company_id===null, "ref orfa gravada como null (nao id invalido)");
ok(r2.unresolved.length===1 && r2.unresolved[0].oldId==="NAO_EXISTE", "orfa reportada com oldId");

// 4. campo vazio/nulo nao vira orfa
const r3=remapRefs("Contact",{company_id:"",name:"J"},{Company:{}});
ok(r3.unresolved.length===0, "company_id vazio nao conta como orfa");

// 5. entidade sem refs passa intacta
const r4=remapRefs("UserGroup",{name:"G",permissions:["crm"]},{});
ok(r4.data.name==="G" && r4.unresolved.length===0, "entidade sem refs intacta");

console.log(`\n${pass} passaram, ${fail} falharam`);
process.exit(fail?1:0);
