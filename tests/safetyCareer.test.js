import test from 'node:test';import assert from 'node:assert/strict';
import {dailySafety,manualRepayment,signalViolation,chargeSignal,dhakaDay} from '../src/core/safetyCareer.js';
test('daily reward once after five safe rides',()=>{const m={};for(let i=0;i<4;i++)assert.equal(dailySafety(m,false,'a'),0);assert.equal(dailySafety(m,false,'a'),300);assert.equal(dailySafety(m,false,'a'),0);});
test('unsafe day blocks reward and next day resets',()=>{const m={};dailySafety(m,true,'a');for(let i=0;i<6;i++)assert.equal(dailySafety(m,false,'a'),0);assert.equal(dailySafety(m,false,'b'),0);assert.equal(m.dayTrips,1);assert.equal(m.dayUnsafe,false);});
test('manual payment cannot overdraw',()=>{const d={wallet:50,medical:{debt:80}};assert.equal(manualRepayment(d),50);assert.equal(d.wallet,0);assert.equal(d.medical.debt,30);});
test('red crossing only on forward main lane and red phase',()=>{const a={x:-4.5,z:-110,speed:3},b={...a,z:-112};assert.equal(signalViolation(a,b,35),-120);assert.equal(signalViolation(a,b,10),null);assert.equal(signalViolation(b,a,35),null);assert.equal(signalViolation({...a,x:-29},{...b,x:-29},35),null);});
test('red fine creates debt and resets streak',()=>{const d={wallet:40,medical:{trafficDebt:0,redLights:0,streak:4},stats:{reputation:75}};assert.equal(chargeSignal(d),40);assert.equal(d.medical.trafficDebt,110);assert.equal(d.medical.streak,0);assert.equal(d.stats.reputation,72);});
test('Dhaka day rolls over at UTC 18:00',()=>assert.equal(dhakaDay(Date.parse('2026-12-16T18:00:00Z')),'2026-12-17'));
