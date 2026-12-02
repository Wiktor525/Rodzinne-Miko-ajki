import { adminOk,db,jsonError,hash,newCode } from "@/lib/server";
type P={id:string,name:string,excludes:string[]};
function shuffle<T>(a:T[]){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function assign(ps:P[]):number[]|null{
 const n=ps.length, order=ps.map((_,i)=>i).sort((a,b)=>(ps[a].excludes?.length||0)-(ps[b].excludes?.length||0));
 const out=Array(n).fill(-1),used=new Set<number>();
 function go(k:number):boolean{if(k===n)return true;const giver=order[k];for(const receiver of shuffle(Array.from({length:n},(_,i)=>i))){if(used.has(receiver)||receiver===giver)continue;const excluded=ps[giver].excludes||[];if(excluded.includes(ps[receiver].name))continue;out[giver]=receiver;used.add(receiver);if(go(k+1))return true;used.delete(receiver);out[giver]=-1;}return false}
 return go(0)?out:null;
}
export async function POST(){if(!await adminOk())return jsonError("Brak dostępu.",401);const {data:ps,error}=await db.from("participants").select("id,name,excludes");if(error)return jsonError(error.message,500);if(!ps||ps.length<2)return jsonError("Dodaj co najmniej dwie osoby.");const names=ps.map(p=>p.name);for(const p of ps){for(const x of p.excludes||[]){if(!names.includes(x))return jsonError(`Wykluczenie „${x}” przy osobie ${p.name} nie pasuje do żadnego uczestnika.`)}}
 const assignment=assign(ps as P[]);if(!assignment)return jsonError("Nie da się ułożyć losowania z takimi wykluczeniami. Zmień ograniczenia.");
 const {error:delErr}=await db.from("access_codes").delete().neq("participant_id","00000000-0000-0000-0000-000000000000");if(delErr)return jsonError(delErr.message,500);
 const rows=ps.map((p,i)=>{const code=newCode();return {participant_id:p.id,code_hash:hash(code),result_name:ps[assignment[i]].name,used:false,plain:code}});
 const {error:insErr}=await db.from("access_codes").insert(rows.map(({plain,...r})=>r));if(insErr)return jsonError(insErr.message,500);
 return Response.json({codes:rows.map((r,i)=>({name:ps[i].name,code:r.plain}))});
}
