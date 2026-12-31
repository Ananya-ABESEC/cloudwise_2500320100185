import { database, schemaSQL } from "../../../lib/db.js";
export const dynamic = "force-dynamic";
export async function GET() {
 try { const sql=await database(); if(!sql) return Response.json({scenarios:[],persistence:false,message:"Add DATABASE_URL to enable cloud persistence."});
 await sql(schemaSQL); const rows=await sql`SELECT id,name,owner,created_at,payload FROM scenarios ORDER BY created_at DESC LIMIT 100`;
 return Response.json({scenarios:rows,persistence:true}); } catch(e) { return Response.json({error:"Database unavailable",detail:e.message},{status:503}); }
}
export async function POST(req) {
 try {
  const body=await req.json(); if(!body.name?.trim()||!body.payload) return Response.json({error:"Scenario name and estimate payload are required."},{status:400});
  const sql=await database(); if(!sql) return Response.json({error:"Database is not configured. Set DATABASE_URL to a Neon Postgres connection string."},{status:503});
  await sql(schemaSQL);
  const id=crypto.randomUUID(); const owner=String(body.owner||"Ananya").slice(0,100);
  await sql`INSERT INTO scenarios(id,name,owner,payload) VALUES(${id},${body.name.trim().slice(0,100)},${owner},${JSON.stringify(body.payload)}::jsonb)`;
  return Response.json({id,url:`/scenario/${id}`},{status:201});
 } catch(e) { return Response.json({error:e.message||"Could not save scenario"},{status:500}); }
}
