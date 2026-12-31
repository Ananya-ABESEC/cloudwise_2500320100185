import test from "node:test";
import assert from "node:assert/strict";
import { estimate,simulate,validateWorkload } from "../lib/engine.js";
test("uses minimum one instance and 70 percent target",()=>{const s=simulate([0,105,106,...Array(21).fill(0)]);assert.equal(s.needed[0],1);assert.equal(s.needed[1],1);assert.equal(s.needed[2],2);});
test("scale-up delay records first demand spike as breach",()=>{const s=simulate([0,300,...Array(22).fill(0)]);assert.equal(s.breaches[0].hour,1);assert.equal(s.breaches[0].available,1);});
test("estimate includes all five options and storage/transfer",()=>{const r=estimate({users:100,template:"College ERP",storageGB:10,dataOutGB:20});assert.equal(r.costs.length,5);assert.equal(r.costs[0].storage,20);assert.equal(r.costs[0].transfer,100);});
test("campus-only data recommends private deployment for small workload",()=>{const r=estimate({users:100,template:"Library portal",storageGB:1,dataOutGB:1,campusData:true});assert.equal(r.recommendation.deploymentModel,"Private");});
test("rejects traffic curves not exactly 24 values",()=>{assert.throws(()=>validateWorkload({users:1,storageGB:0,dataOutGB:0,traffic:[1]}),/exactly 24/);});
