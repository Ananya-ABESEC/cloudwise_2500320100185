import { estimate } from "../../../lib/engine.js";
export async function POST(req) {
 try { const body=await req.json(); return Response.json(estimate(body)); }
 catch(e) { return Response.json({error:e.message||"Invalid request"},{status:400}); }
}
