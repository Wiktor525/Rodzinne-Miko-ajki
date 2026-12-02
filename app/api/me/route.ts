import { db,participantId,jsonError } from "@/lib/server";
export async function GET(){const id=await participantId();if(!id)return jsonError("Brak aktywnej sesji.",401);const {data}=await db.from("access_codes").select("result_name,used").eq("participant_id",id).maybeSingle();if(!data?.used)return jsonError("Brak odebranego wyniku.",404);return Response.json({result:data.result_name})}
