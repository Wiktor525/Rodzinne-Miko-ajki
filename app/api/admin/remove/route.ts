import { adminOk,db,jsonError } from "@/lib/server";
export async function POST(req:Request){if(!await adminOk())return jsonError("Brak dostępu.",401);const {id}=await req.json();await db.from("access_codes").delete().eq("participant_id",id);const {error}=await db.from("participants").delete().eq("id",id);if(error)return jsonError(error.message,500);return Response.json({ok:true})}
