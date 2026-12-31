import { SYSTEM } from "../../../config/system.js";
export const dynamic = "force-dynamic";
export async function GET() {
 return Response.json({status:"ok",application:"CloudWise",student:"Ananya",rollNumber:"2500320100185",section:"CSE 1",problem:2,commit:process.env.GIT_COMMIT||"local-development",databaseConfigured:Boolean(process.env.DATABASE_URL),parameters:{targetUtilisation:SYSTEM.targetUtilisation,minimumInstances:SYSTEM.minimumInstances,scaleUpDelayHours:SYSTEM.scaleUpDelayHours}});
}
