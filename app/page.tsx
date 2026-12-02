 "use client";
import { useEffect, useState } from "react";
type Person={id:string,name:string,excludes:string[]};
export default function Home(){
 const [mode,setMode]=useState<"login"|"result"|"admin">("login");
 const [name,setName]=useState(""); const [code,setCode]=useState("");
 const [result,setResult]=useState(""); const [error,setError]=useState("");
 const [adminPassword,setAdminPassword]=useState(""); const [people,setPeople]=useState<Person[]>([]);
 const [newName,setNewName]=useState(""); const [newEx,setNewEx]=useState("");
 const [codes,setCodes]=useState<{name:string,code:string}[]>([]);
 const [status,setStatus]=useState<{name:string,used:boolean}[]>([]);
 const [busy,setBusy]=useState(false);
 async function api(url:string,body?:unknown){const r=await fetch(url,{method:body?"POST":"GET",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined});const d=await r.json();if(!r.ok)throw new Error(d.error||"Wystąpił błąd");return d}
 async function login(){setBusy(true);setError("");try{const d=await api("/api/login",{name,code});setResult(d.result);setMode("result")}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 async function checkSession(){try{const d=await api("/api/me");if(d.result){setResult(d.result);setMode("result")}}catch{}}
 async function adminLogin(){setBusy(true);setError("");try{await api("/api/admin/login",{password:adminPassword});await loadAdmin();setMode("admin")}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 async function loadAdmin(){const d=await api("/api/admin/participants");setPeople(d.people);setStatus(d.status)}
 async function addPerson(){if(!newName.trim())return;try{const excludes=newEx.split(",").map(x=>x.trim()).filter(Boolean);await api("/api/admin/participants",{name:newName.trim(),excludes});setNewName("");setNewEx("");await loadAdmin()}catch(e){setError((e as Error).message)}}
 async function removePerson(id:string){try{await api("/api/admin/remove",{id});await loadAdmin()}catch(e){setError((e as Error).message)}}
 async function savePerson(p:Person){try{await api("/api/admin/update",{id:p.id,name:p.name,excludes:p.excludes});await loadAdmin()}catch(e){setError((e as Error).message)}}
 async function draw(){setBusy(true);setError("");try{const d=await api("/api/admin/draw",{});setCodes(d.codes);await loadAdmin()}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 useEffect(()=>{checkSession()},[]);
 return <main className="wrap"><header className="hero"><div className="tree">🎄</div><h1>Mikołaj rodzinny</h1><p>Tajne losowanie prezentów</p></header>
 {error&&<div className="notice" role="alert">{error}</div>}
 {mode==="login"&&<section className="card"><h2>🎁 Odbierz swoje losowanie</h2><p className="muted">Wpisz swoje imię oraz jednorazowy kod otrzymany od organizatora. Wynik zobaczysz tylko Ty.</p><div className="field"><label>Twoje imię</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Np. Zosia"/></div><div className="field"><label>Jednorazowy kod</label><input value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="Wpisz kod" autoComplete="one-time-code"/></div><button disabled={busy||!name.trim()||!code.trim()} onClick={login}>{busy?"Sprawdzam…":"Sprawdź, kogo wylosowałem"}</button><p className="small">Kod można wykorzystać tylko raz. Po zalogowaniu wynik pozostanie dostępny w tej przeglądarce.</p></section>}
 {mode==="result"&&<section className="card"><h2>🎉 Twoja osoba do obdarowania</h2><div className="success">W tym roku przygotowujesz prezent dla:<strong>{result}</strong></div><p className="muted">Zachowaj tę informację w tajemnicy! Nie pokazuj wyniku innym uczestnikom.</p></section>}
 {mode==="admin"&&<><section className="card"><h2>🔐 Panel organizatora</h2><p className="muted">Dodaj uczestników. Wykluczenia wpisuj po przecinku, używając dokładnych imion z listy.</p><div className="field"><label>Imię uczestnika</label><input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Np. Zosia"/></div><div className="field"><label>Nie może wylosować (opcjonalnie)</label><input value={newEx} onChange={e=>setNewEx(e.target.value)} placeholder="Np. Mariola, Jędrek"/></div><button onClick={addPerson}>Dodaj uczestnika</button><h3>Uczestnicy ({people.length})</h3>{people.map(p=><div className="person" key={p.id}><input aria-label="Imię uczestnika" value={p.name} onChange={e=>setPeople(old=>old.map(x=>x.id===p.id?{...x,name:e.target.value}:x))}/><input aria-label="Wykluczenia oddzielone przecinkami" value={p.excludes.join(", ")} onChange={e=>setPeople(old=>old.map(x=>x.id===p.id?{...x,excludes:e.target.value.split(",").map(v=>v.trim()).filter(Boolean)}:x))}/><div className="row"><button className="secondary" onClick={()=>savePerson(p)}>Zapisz</button><button className="danger" onClick={()=>removePerson(p.id)}>Usuń</button></div></div>)}<div className="notice">Ponowne losowanie unieważni poprzednie kody i wyniki. Nowe kody trzeba przekazać uczestnikom od nowa.</div><button disabled={busy||people.length<2} onClick={draw}>{busy?"Losuję…":"🎲 Wykonaj / ponów losowanie"}</button></section>
 {codes.length>0&&<section className="card"><h2>🔑 Nowe kody jednorazowe</h2><p className="muted">Skopiuj i przekaż każdej osobie jej kod prywatnie. Ta lista nie będzie ponownie dostępna po odświeżeniu strony.</p><table className="table"><thead><tr><th>Uczestnik</th><th>Kod</th></tr></thead><tbody>{codes.map(c=><tr key={c.name}><td>{c.name}</td><td><span className="code">{c.code}</span></td></tr>)}</tbody></table><button className="secondary" onClick={()=>navigator.clipboard.writeText(codes.map(c=>`${c.name}: ${c.code}`).join("\n"))}>Kopiuj wszystkie kody</button></section>}
 <section className="card"><h2>📋 Status kodów</h2>{status.map(s=><div className="row" key={s.name}><span>{s.name}</span><span className="muted">{s.used?"Kod wykorzystany":"Nieodebrany"}</span></div>)}</section></>}
 <footer className="small" style={{textAlign:"center",padding:20}}>Wesołych Świąt! 🎅</footer>
 <p className="small" style={{textAlign:"center"}}><button className="secondary" onClick={()=>{setMode("login");setError("")}}>Strona uczestnika</button> <button className="secondary" onClick={()=>{setMode("admin");setError("")}}>Panel organizatora</button></p>
 {mode!=="admin"&&<section className="card"><h2>Wejście organizatora</h2><div className="field"><label>Hasło organizatora</label><input type="password" value={adminPassword} onChange={e=>setAdminPassword(e.target.value)}/></div><button onClick={adminLogin} disabled={busy||!adminPassword}>Zaloguj organizatora</button></section>}
 </main>
}
