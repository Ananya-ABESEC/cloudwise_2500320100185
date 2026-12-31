import { database, schemaSQL } from "../../../lib/db.js";
export const dynamic="force-dynamic";
export async function POST(req) {
 try { const {ids}=await req.json(); if(!Array.isArray(ids)||ids.length!==2) return Response.json({error:"Provide exactly two scenario IDs."},{status:400});
 const sql=await database(); if(!sql) return Response.json({error:"Database is not configured."},{status:503});
 await sql(schemaSQL); const rows=await sql`SELECT id,name,payload FROM scenarios WHERE id IN (${ids[0]},${ids[1]})`;
 if(rows.length!==2) return Response.json({error:"Both scenarios must exist."},{status:404});
 return Response.json({scenarios:rows});
 } catch(e) { return Response.json({error:e.message},{status:500}); }
}
