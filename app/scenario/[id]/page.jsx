"use client";
import {useEffect,useState} from "react";
export default function ScenarioPage({params}) {
 const [data,setData]=useState(null),[error,setError]=useState("");
 useEffect(()=>{fetch("/api/scenarios/"+params.id).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);setData(d)}).catch(e=>setError(e.message))},[params.id]);
 return <main className="scenario-page"><h1>CloudWise shared scenario</h1>{error&&<p>{error}</p>}{!data&&!error&&<p>Loading scenario…</p>}{data&&<section className="panel"><h2>{data.name}</h2><p>Owner: {data.owner}</p><p>Recommended service: {data.payload.recommendation.serviceModel}</p><p>Deployment model: {data.payload.recommendation.deploymentModel}</p><h3>Monthly cost comparison</h3>{data.payload.costs.map(c=><p key={c.id}>{c.name}: ₹{Number(c.total).toLocaleString("en-IN")}</p>)}</section>}<a href="/">← Back to CloudWise</a></main>;
}
