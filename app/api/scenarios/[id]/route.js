import { database, schemaSQL } from "../../../../lib/db.js";
export const dynamic = "force-dynamic";
export async function GET(_req,{params}) {
 try { const sql=await database(); if(!sql) return Response.json({error:"Database is not configured."},{status:503});
 await sql(schemaSQL); const rows=await sql`SELECT id,name,owner,created_at,payload FROM scenarios WHERE id=${params.id} LIMIT 1`;
 if(!rows.length) return Response.json({error:"Scenario not found."},{status:404});
 return Response.json(rows[0]);
 } catch(e) { return Response.json({error:e.message},{status:500}); }
}
