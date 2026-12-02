import { setCookie, sign, jsonError } from "@/lib/server";
export async function POST(req:Request){const {password}=await req.json();if(!process.env.ADMIN_PASSWORD||password!==process.env.ADMIN_PASSWORD)return jsonError("Nieprawidłowe hasło.",401);await setCookie("mk_admin",sign("admin"));return Response.json({ok:true})}
