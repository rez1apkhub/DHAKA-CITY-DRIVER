import test from 'node:test';import assert from 'node:assert/strict';import {severity,medicalCharge,debtPayment,safeTrip} from '../src/core/medical.js';
test('severity boundaries',()=>assert.deepEqual([0,3,6,9].map(x=>severity(x).fine),[200,500,1000,2000]));
test('cash and debt charged immediately',()=>{const d={wallet:300,stats:{reputation:75},medical:{debt:0,total:0,count:0,streak:4,history:[]}};const a=medicalCharge(d,7);assert.equal(a.paid,300);assert.equal(d.wallet,0);assert.equal(d.medical.debt,700);assert.equal(d.stats.reputation,65);assert.equal(d.medical.streak,0);});
test('debt repayment capped',()=>{assert.equal(debtPayment(100,200),60);assert.equal(debtPayment(10,200),10);});
test('safe streak milestones and reset',()=>{const m={streak:4};assert.equal(safeTrip(m,0),100);assert.equal(safeTrip(m,0),0);assert.equal(safeTrip(m,1),0);assert.equal(m.streak,0);});
