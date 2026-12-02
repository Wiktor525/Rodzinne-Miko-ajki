import { adminOk,db,jsonError } from "@/lib/server";
export async function POST(req:Request){
 if(!await adminOk())return jsonError("Brak dostępu.",401);
 const {id,name,excludes=[]}=await req.json();
 if(!id||!name?.trim())return jsonError("Uzupełnij imię.");
 const {error}=await db.from("participants").update({name:name.trim(),excludes}).eq("id",id);
 if(error)return jsonError(error.message,500);
 return Response.json({ok:true});
}
