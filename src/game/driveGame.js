import {fixedParking246,bayExit246,edge246,bayHeading246,parkingClear246,bayKey246} from '../core/serviceBay246.js';
import {fitFlyover245,wheelAnchors245} from './surfacePose245.js';
import {contact244,siteKey244,servicePolicy244,MARKER_LENGTH244} from '../core/marker244.js';
import {ribbon244} from './marker244.js';
import {canvasTex} from './textures.js';
import {attachMirrors243,updateMirrors243} from './mirrors243.js';
import {curbSite243,arrivalReady243,parkingPose243} from '../core/parking243.js';
import {mechanicSite234,poseMechanic234} from './mechanic234.js';
import {step233,rate233,wheel233,envelope233} from '../core/steering233.js';
import {steeringState223,resetSteering223,steeringMove223,CNG_CONTACT_LENGTH223,CNG_CONTACT_WIDTH223} from '../core/steering223.js';
import {chaseBack218,chaseElevation218,chaseOccluders218,chaseHeading225} from '../core/chase218.js';
import {buildCabin218,fitCabin218,disposeCabin218} from './cabin218.js';
import {cngZ217} from '../core/refinement217.js';
import {driveEnvelope214} from '../core/drive214.js';
import {BYPASS_X} from '../core/roadDimensions161.js';
import {laneRoute211} from '../core/laneRoute211.js';
import {laneHint211,laneMotion211,laneKey211} from '../core/lanes211.js';
import {serviceFeedback205,recoverComfort205} from '../core/service205.js';
import {nearestRoad169,curb169} from '../core/streetLife169.js';
import {onSidewalk76} from '../core/sidewalk76.js';
import {policeStep201,policeState201,signalCross201,legalYaw201,safePoliceStop211} from '../core/police201.js';
import {assessRide200,negotiation200} from '../core/rating200.js';
import {spawn199} from '../core/spawn199.js';
import {riverEnd196,damageLimit196} from '../core/urban196.js';
import {initialPhoto195,adjustPhoto195,photoOffset195,liveWeather195} from '../core/experience195.js';
import {applyPersonal194} from './customVisual194.js';
import {cameraLimit193,cameraRecovery193} from '../core/stability193.js';
import {cityRhythm188} from '../core/cityRhythm188.js';
import {selectProfile187,applyProfile187,profile187,comfortPenalty187,tripGrace187} from '../core/passenger187.js';
import {blankService189,regularOffer189} from '../core/service189.js';
import {validTravel190} from '../core/ownership190.js';
import {bindThreePlayerLights183} from './threeWheeler154.js';
import {mapPin180,mapFooter180,routeArrows211} from './map180.js';
import {prepareRoute178,prepareGuidance178} from '../core/smartNav.js';
import {routeHint170} from '../core/navigation170.js';
import {ExplorerRun170,stableDistrict170} from '../core/explorer170.js';
import {MAIN_HALF,MAIN_LIMIT,BYPASS_HALF,JUNCTION_HALF,SHORTCUT_HALF,DIAGONAL_HALF,ROUND_RADIUS,ROUND_ISLAND,ROUND_LANE} from '../core/roadDimensions161.js';
import {locationAt163} from '../core/district163.js';
import {speedLimit162,governedSpeed162} from '../core/driving162.js';
import {driveCredit160,activeCar160,hiredCars160,business160} from '../core/business160.js';
import {wheelTravel147,brakeGlow147} from '../core/vehicle147.js';
import {mapInk140} from '../core/performance140.js';
import {drivingFov134} from '../core/performance134.js';
import {rickshawYaw136,turnPace136} from '../core/driving136.js';
import {surfaceHeight130,flyoverHeight130,flyoverGrade130,flyoverCorridor130,FLYOVER130,FLYOVERS136,flyoverExit130,flyoverPortal130,flyoverAt136,nextPortal136} from '../core/flyover130.js';
import {createSignalAtlas127,createSignalDisplay127,updateSignalDisplay127} from './signalCountdown127.js';
import {simulationSteps175} from '../core/performance126.js';
import {crowdDetail61} from './human45.js';
import {disposeTrees125} from './optimization125.js';
import {cockpitPose120} from '../core/clarity120.js';
import {pickMap114} from '../core/map114.js';
import {hudInterval112} from '../core/performance112.js';
import {cockpitFit101} from '../core/mobile101.js';
import {roundLimit97,pedestrianContact97,contactStillNear97} from '../core/roadContact97.js';
import {disposeFountain96} from './fountain96.js';
import {icon92} from '../ui/controlIcons92.js';
import {repairQuote80} from '../core/workshop80.js';
import {handling80,cappedYaw80,surfaceRide80} from '../core/handling80.js';
import {diagonalSites79,diagonalAt79} from '../core/diagonal79.js';
import {FoodStops78,nearbyFood78,foodDistance78} from './foodStops78.js';
import {collisionCost78,poleCost78} from '../core/economy78.js';
import {turnSpeed77} from '../core/corners77.js';
import {localX65,localJunction65,localHalf65} from '../core/roadplay.js';
import {makeShyamoliLayout} from '../core/shyamoliDistrict.js';
import {district54} from '../data/dhaka54.js';
import {destination54,arrival54,destinationDistance54,districtRoadMode65} from '../core/routes54.js';
import {pickupContact,dropoffContact,chargeRefund,chargerAhead,foodMarkerContact227,foodMarkerKey227} from '../core/release53.js';
import {driveResponse,suspensionStep} from '../core/physics50.js';
import {driveBoost,turboAvailable} from '../core/turbo48.js';
import {poseWalk,personIdentity} from './human45.js';
import {graphicsProfile} from '../core/driving44.js';
import {drawDashboard41} from './cockpit41.js';
import {buildCockpit51,animateCockpit51,cockpitEye51,disposeCockpit51} from './cockpit51.js';
import {signalTraffic45} from './vehicle45.js';
import {playerRickshawFinish51} from './vehicle51.js';
import {STATION_SPACING,stationsNear,stationAt,chargingReady,chargeQuote,canPickup,tripCharge85,tripFits85,chargerMode85,chooseTrip85,isGas236,fuelLabels236,consumption236,refillSeconds236} from '../core/charging41.js';
import {vehicleTier} from '../core/career41.js';
import {makeVehicle} from './traffic.js';
import {makePerson} from './rickshawModel.js';
import { districtSelection } from '../core/shyamoliDistrict.js';
import {roundZ,bypassNear} from '../core/roundabout.js';
import {closestEmergency,shortcutRoughness,shortcutZ,shortcutCenters,theftEvent} from '../core/urban46.js';
import {callProfile,callProfiles} from '../core/driveAudio.js';
import {exitProgress,journeyNotice,ridePayment} from '../core/journey.js';
import {PICKUP_X,faceToward,selectPickup70} from '../core/pickup.js';
import {rideLoad,energyUsed,turnGrip,atDropoff} from '../core/ridePhysics.js';
import { drivingReaction, impactReaction, reactionEvent } from '../core/passengerReaction.js';
import { canCall, cashLabel, REST_MENU58, stamina58, fatigue58, staminaFactor58, restQuote58, restReady58, restStage59 } from '../core/streetLife.js';
import {totalDebt89,chargeQuote89,foodQuote89} from '../core/state.js';
import {coordinatedPhase,coordinatedSignal127,trafficCost,signalHUD89} from '../core/trafficNetwork.js';
import {trafficColor} from '../core/trafficNetwork.js';
import {routeWorld} from '../core/network.js';
import { navigationFrame, signalPhase,routeProgress68,nearestCharger68,edgePin68,thinRoute68,reroute71,guidance71,reroute87,routeEta87 } from '../core/smartNav.js';
import { junctionAt, branchOpen, destinationPin } from '../core/junctions.js';
import { parkedAtCurb, dialogueLine } from '../core/driveExperience.js';
import { banglaName, bargain, routeLandmarks, areaRoute56, areaProgress56 } from '../core/livingCity.js';
import { advanceRoad, roadPreview, signalPoles59, signalImpact59 } from '../core/roadSafety.js';
import { City3D } from './city3d.js';
import { WEATHER, clearWeather92, wear, conditionFactor } from '../core/advanced.js';
import * as THREE from 'three';
import { World, ROAD_HALF, WALK_EDGE, roadCenterX, roadYaw } from './world.js';
import { buildRickshaw,poseDriver72 } from './rickshawModel.js';
import { Traffic } from './traffic.js';
import { input, bindTouch, releaseAll, bindWheel82, steeringDemand223, inputTimeline232, normalizeSteering82 } from '../core/controls.js';
import { audio } from '../core/audio.js';
import { vehicleStats } from '../data/vehicleData.js';
import { DIFFICULTIES } from '../data/missions.js';
import { LOCATIONS, roadKm, gameMeters } from '../data/locations.js';
import { createPassenger, counterOffer, fairFare } from './negotiate.js';
import { clamp, fmtTime, fmtMoney, esc } from '../core/util.js';

// Camera-mounted first-person cockpit: visible handlebars, instrument pod and dashboard.
// It is independent of the driver mesh so the driver's head can never block the view.
/** Evaluate mission/challenge objectives against the finished trip. Every type is a real measured value. */
export function evaluateObjectives(objs, t) {
  return objs.map((o) => {
    if (o.type === 'noCollision') return { text: 'No collisions', ok: t.collisions === 0 };
    if (o.type === 'noViolation') return {text:'Obey traffic signals',ok:(t.violations??0)===0};
    if (o.type === 'satisfaction') return { text: `Passenger satisfaction ≥ ${o.min}%`, ok: t.sat >= o.min };
    if (o.type === 'time') return { text: `Arrive within ${fmtTime(t.meters / o.avg + 12)}`, ok: t.elapsed <= t.meters / o.avg + 12 };
    if (o.type === 'battery') return { text: `Use under ${o.maxUse}% energy`, ok: t.battUsed <= o.maxUse };
    return { text: o.type, ok: false };
  });
}
export const timeLimitFor = (cfg) => { const o = (cfg.obj || []).find((x) => x.type === 'time'); return o && cfg.kind === 'challenge' ? cfg.meters / o.avg + 12 : null; };

export class DriveGame {
  static async prepare197(data,cfg,progress,paint){
    const origin=cfg.pickup||LOCATIONS.find(l=>l.id==='shyamoli'),free=cfg.kind==='free';
    const spawn=spawn199(origin.id,free,cfg.sessionSeed199??(((Number(data.sessionSerial203)||0)+1)>>>0),cfg.previousSpawn199??data.lastSpawn199?.[origin.id]);
    const scene=new THREE.Scene(),world=await World.create197(scene,{quality:cfg.quality167??data.settings.quality,mobile:!!cfg.mobile96,flyover130:true,startZ:spawn.z,scale167:cfg.scale167,performance173:cfg.performance173,sessionSeed199:cfg.sessionSeed199??(((Number(data.sessionSerial203)||0)+1)>>>0)},progress,paint);
    return {scene,world,spawn};
  }
  /**
   * cfg: { kind:'ride'|'free'|'challenge', title, pickup, dest, meters, diff, tod, fare, trait, startSat, obj, reward, passenger }
   * cb:  { onFinish(result), onFail(reason, partial), onPause(), toast(msg, kind) }
   */
  constructor(data, cfg, cb, hudEl, prepared197=null) {
    this.data = data; this.quality167=cfg.quality167??data.settings.quality; this.cfg = cfg; this.cb = cb; this.hudEl = hudEl;
    this.explorer170=new ExplorerRun170(data.explorer170,cfg.tour170,cfg.replay170);this.origin = cfg.pickup || LOCATIONS.find(l=>l.id==='shyamoli'); this.free = cfg.kind === 'free';this.spawn163=prepared197?.spawn??(spawn199(this.origin.id,this.free,cfg.sessionSeed199??(((Number(data.sessionSerial203)||0)+1)>>>0),cfg.previousSpawn199??data.lastSpawn199?.[this.origin.id]));this.startZ163=this.spawn163.z;this.freeAreaAnchor59=this.startZ163; this.L = this.free ? 1e9 : cfg.meters;
    this.diff = DIFFICULTIES[cfg.diff || 0]; this.stats = vehicleStats(data.upgrades); this.tier=vehicleTier(data.career?.active); this.stats.maxSpeed=Math.max(this.stats.maxSpeed,this.tier.speed/3.6);
    this.scene = prepared197?.scene??new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 500);
    this.cockpit = buildCockpit51(this.tier.id,!!cfg.mobile96); this.cockpit.visible = false; this.camera.add(this.cockpit); this.cabin218=buildCabin218(this.tier.id);attachMirrors243(this.cabin218);this.camera.add(this.cabin218);this.scene.add(this.camera); this.cockpit.position.set(0,0,0); this.cockpit.traverse(o=>{if(o.isMesh){o.material.depthTest=true;o.material.depthWrite=!o.material.transparent;}});
    this.world = prepared197?.world??new World(this.scene,{quality:this.quality167,mobile:!!cfg.mobile96,flyover130:true,startZ:this.startZ163,scale167:cfg.scale167,performance173:cfg.performance173, sessionSeed199:cfg.sessionSeed199??(((Number(data.sessionSerial203)||0)+1)>>>0)}); this.city3d = new City3D(this.scene, roadCenterX, this.quality167,true); this.city3d.update(this.startZ163,0,false); this.nightOn = null;
    if(["cng","car"].includes(this.tier.id)){const group=makeVehicle(this.tier.id,this.tier.id==="cng"?"cng-classic":activeCar160(data),true),w=group.userData.wheels.map(v=>v.axle),driver=group.getObjectByName("seated traffic rider")??new THREE.Group(),passenger=this.tier.id==="cng"?makePerson(0xb23a5a,false):new THREE.Group(),pivot=new THREE.Group();group.add(driver,passenger,pivot);applyPersonal194(group,data,this.tier.id);this.model={group,driver,passenger,pivot,wheels:{front:w[0],rl:w[1],rr:w[2]||w[0]},setLights:this.tier.id==="cng"?bindThreePlayerLights183(group):()=>{}};}else{this.model=buildRickshaw();this.model.apply(data);playerRickshawFinish51(this.model);} this.scene.add(this.model.group);this.model.group.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}});
    // Preserve the actual seat anchor (pelvis is ~0.43 model units above the seated model origin).
    if(this.tier.id==='cng'){this.model.passenger.scale.setScalar(.68);this.model.passenger.position.set(0,.84-.43*.68,cngZ217(.57));}
    this.passengerSeat63=this.model.passenger.position.clone();
    this.model.passenger.visible = !this.free&&!cfg.cargo142;this.rideIdentity=this.model.passenger.userData.identity;
    if(cfg.cargo142&&this.tier.id!=='car'){
      const cargo=new THREE.Group();cargo.name='delivery-cargo142';
      const pos=this.model.passenger.position;cargo.position.set(pos.x,pos.y+.35,pos.z);
      const boxes=[[.62,.45,.54,0,.0,.0,0xc69b61],[.38,.30,.37,.1,.37,.04,0xae8451]];
      for(const [w,h,d,x,y,z,color] of boxes){const box=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.95}));box.position.set(x,y,z);cargo.add(box);}
      const strap=new THREE.Mesh(new THREE.BoxGeometry(.08,.76,.58),new THREE.MeshStandardMaterial({color:0x72624b,roughness:.9}));strap.position.set(.08,.15,0);cargo.add(strap);this.model.group.add(cargo);this.deliveryCargo142=cargo;
    }
    this.manualLights = null;
    this.headBeam = new THREE.SpotLight(0xffedc4, 55, 30, .46, .88, 1.5);
    this.headBeam.position.set(0,.85,this.tier.id==='cng'?cngZ217(-1.1):-1.1); this.headBeam.target.position.set(0,-.10,-12);
    this.model.group.add(this.headBeam, this.headBeam.target); this.headBeam.visible = false;
    this.traffic = new Traffic(this.scene, this.diff, this.quality167);this.traffic.routeArea153=this.origin.id;this.traffic.fleetCars160=()=>hiredCars160(data);this.traffic.mobile96=!!cfg.mobile96;this.traffic.renderScale93=cfg.scale167??1;this.traffic.flyoverEnabled130=true;this.traffic.worldWalk136=this.world;this.world.mobile96=!!cfg.mobile96;this.world.streetscape52.mobile96=!!cfg.mobile96;
    this.p = { flyoverEnabled130:true,flyover130:false,x:this.spawn163.x,z:this.startZ163,yaw:this.spawn163.yaw,speed:0, width:this.tier.id==="car"?1.8:this.tier.id==="cng"?CNG_CONTACT_WIDTH223:1.3,length:this.tier.id==="car"?4.2:this.tier.id==="cng"?CNG_CONTACT_LENGTH223:2.6 }; this.steering171=steeringState223();this.steer = 0; this.battery = data.battery; this.battStart = data.battery; this.driverEnergy=stamina58(data.driverEnergy);
    this.condition = data.condition ?? 100; this.weather = clearWeather92();if(cfg.event144&&WEATHER[cfg.weather])this.weather=WEATHER[cfg.weather];else if(this.free&&Number.isInteger(cfg.weather170)&&WEATHER[cfg.weather170])this.weather=WEATHER[cfg.weather170]; this.elapsed = 0; this.score = 0; this.nearMisses = 0; this.sat = cfg.startSat ?? 100; this.collisions = 0; this.fines = 0; this.hitCd = 0; this.potCd = 0; this.shake = 0;
    this.phase = this.free||cfg.cargo142||cfg.passenger150 ? 'drive' : 'boarding'; this.phaseT = 0; this.stopT = 0;
    this.waiter = null; this.waiterScan = 0; this.passengerRoute = null; this.dialog = null; this.dialogOpen = false; this.freeTrips = 0; this.paused = false; this.done = false; this.hudT = 0; this.wrongSide = false;this.police201=policeState201();
    this.limit = timeLimitFor(cfg); this.expected = this.free ? 0 : cfg.meters / 8 + 20; this.tod = cfg.tod ?? 0.5; this.msgT = 0;
    this.traffic.rhythm188=cityRhythm188(this.p.z,this.tod);this.world.setTime(this.tod); this.traffic.playerZ141=this.startZ163;this.traffic.playerX203=this.p.x;this.traffic.playerHeading86=this.p.yaw;this.traffic.prime(this.startZ163);
    if(this.free){let z=this.startZ163-(this.spawn163.road==='parallel'?50:24);if(this.spawn163.road==='parallel')while(bypassNear(z))z-=1;const offset=this.spawn163.road==='local'?localX65(z)-localHalf65-1.65:this.spawn163.road==='parallel'?BYPASS_X-BYPASS_HALF-1.65:null;this.world.addGantry(z,'',this.origin.name,'#1e7a3c',false,offset);}
    if (this.free && this.origin.id==='sangsad-bhaban') this.world.setParliament(this.startZ163);
    if (this.free && this.origin.id==='shyamoli') this.world.setShyamoli(this.startZ163,-1);else if(this.free&&district54(this.origin.id).length)this.world.setDistricts54(makeShyamoliLayout(this.startZ163,-1,district54(this.origin.id),{flyover130:true}));
    if (!this.free) { this.destination54=destination54(cfg.dest,this.startZ163-this.L,cfg.kind==='challenge'?'main':districtRoadMode65(cfg.pickup,cfg.dest));this.world.addDestinationBeacon(this.destination54.z, cfg.dest.name,this.destination54); this.addRouteSigns(this.origin,cfg.dest,this.startZ163,this.L); }
    for (let z = this.startZ163-110; z > this.startZ163-Math.min(this.L, 3600); z -= 150) this.world.addZebra(z);
    this.foodStops78=new FoodStops78(this.scene);this.workshopMarkers80=new FoodStops78(this.scene,"repair"); this.buildHud(); this.world.update(this.p.z,0,this.weather,this.p.x,this.p,this.traffic.list); this.createStations(); audio.engine(true); audio.ambience(true); audio.stageMusic243(cfg.sessionSeed199);audio.music(true);
    this.camPos = new THREE.Vector3(roadCenterX(this.p.z)+this.p.x,4,this.p.z+8); this.camWorldYaw225 = null; this.model.group.position.set(roadCenterX(this.p.z)+this.p.x,0,this.p.z);this.model.group.rotation.y=this.p.yaw+roadYaw(this.p.z);this.updateCamera(1, true); this.updateHud();
  }
  buildHud() {
    const fuel=fuelLabels236(this.tier?.id);
    const c = this.cfg;
    this.hudEl.innerHTML = `
    <div class="hud-top drive-top59">
      <div class="hud-column83"><div class="instruments48" id="h-instruments"><div class="hud-chip speed"><b id="h-speed">0</b><small>KM/H</small></div><div class="hud-chip battery48"><small>${fuel.icon} ${fuel.hud}</small><b id="h-batt">100%</b><div class="battery-track48"><i id="h-batt-fill"></i></div></div></div>
    <div class="hud-stats drive-stats59">
      <div class="chip driver-energy58" id="h-driver-energy-chip">🍽 <b id="h-driver-energy">100%</b><span> Energy</span><i><em id="h-driver-energy-fill"></em></i></div><div class="chip" title="Active Game Day"><b id="h-business160">Day 1 · 0/60m</b></div><div class="chip" title="City rhythm"><b id="h-rhythm188"></b></div><div class="chip" id="h-request187" hidden></div><div class="chip score-chip" title="Driving score">⭐ <b id="h-score">0</b> pts</div>
      ${this.free ? '<div class="chip">🧍 <b id="h-passengers">0</b> rides</div><div class="chip">৳ <b id="h-earned">0</b></div>' : c.cargo142 ? '<div class="chip" title="Delivery safety">📦 <b id="h-sat"></b></div><div class="chip" title="Reward">৳ <b id="h-fare"></b></div><div class="chip" title="Time">⏱ <b id="h-time"></b></div><div class="chip" title="Remaining">📍 <b id="h-rem"></b></div>' : '<div class="chip" title="Satisfaction">😊 <b id="h-sat"></b></div><div class="chip" title="Fare">৳ <b id="h-fare"></b></div><div class="chip" title="Time">⏱ <b id="h-time"></b></div><div class="chip" title="Remaining">📍 <b id="h-rem"></b></div>'}
      ${this.free ? '<div class="chip">📏 <b id="h-rem">0 m</b></div><div class="chip">🕒 <b id="h-time">0:00</b></div>' : ''}
    </div>
    <button id="h-details103" class="details103" aria-expanded="false">＋ Stats</button>
    </div>
      <div class="hud-mid"><div class="area59" id="h-area">📍 ${esc(banglaName(this.origin))}</div><div class="flyover133" id="h-flyover133" hidden></div><div id="h-receipt" class="fare-receipt" hidden></div><div id="h-reaction" class="passenger-reaction" hidden></div><div class="cash-live"><small>AVAILABLE CASH · REP <span id="h-rep">${this.data.stats.reputation??75}</span></small><b id="h-cash">${cashLabel(this.data.wallet)}</b><span id="h-debt89" class="debt89" hidden></span></div><div class="advanced-status" id="h-advanced"></div><div class="rear-warning193" id="h-rear193" hidden>⚠ REAR TRAFFIC</div>${this.free ? '<div class="near" id="h-near">Explore Dhaka • Find passengers on the roadside</div>' : `<div class="route"><span>${esc(c.pickup.name)}</span><div class="bar"><i id="h-prog"></i></div><span>${esc(c.dest.name)}</span></div><div class="near" id="h-near"></div>`}</div>
      <div class="hud-actions83"><button class="hud-btn" id="h-ind-hazard" aria-label="Hazard lights" aria-pressed="false">${icon92("hazard")}<small>HAZARD</small></button><button class="hud-btn" id="h-cam" aria-label="Switch video camera view" title="Camera view">${icon92("camera")}</button><button class="hud-btn" id="h-pause" aria-label="Pause">${icon92("pause")}${icon92("play")}</button></div>
    </div>
    <div class="finder110"><button id="h-charge-nav87" class="charger-nav87" aria-label="Navigate to nearest ${fuel.station}" aria-pressed="false" title="Navigate to ${fuel.station}"><i aria-hidden="true">${fuel.icon}</i><span>${fuel.nav}</span></button><button id="h-food110" aria-label="Find food" aria-pressed="false"><i aria-hidden="true">🍴</i><span>FOOD</span></button><button id="h-pass110" aria-label="Find passenger" aria-pressed="false"><i aria-hidden="true">👤</i><span>PAX</span></button><button id="h-service243" aria-label="Find workshop" aria-pressed="false"><i aria-hidden="true">🔧</i><span>FIX</span></button></div><canvas id="h-nav" class="road-nav" width="${c.mobile96?300:150}" height="${c.mobile96?300:150}" role="button" tabindex="0" aria-label="Navigation map, tap to switch zoom"></canvas><div id="h-signal89" class="signal89" hidden aria-label="Traffic signal"><span class="sig127-lamps" aria-hidden="true"><i></i><i></i><i></i></span><strong id="h-signal-count127" class="sig127-count">--</strong><span class="sig127-info"><b id="h-signal-phase127"></b><small id="h-signal-distance127"></small></span></div><div class="rain-overlay" id="h-rain"></div><div id="h-msg" class="hud-msg"></div>
    <div class="ctl-left"><div class="indicator-row"><button id="h-ind-left" aria-label="Left indicator" aria-pressed="false">${icon92("left")}<small>LEFT IND.</small></button><button id="h-ind-right" aria-label="Right indicator" aria-pressed="false">${icon92("right")}<small>RIGHT IND.</small></button></div><button class="ctl sm arrow82" data-ctl="horn" aria-label="Horn" title="Hold to sound horn">${icon92("horn")}<span>HORN</span></button><button class="ctl arrow82" data-ctl="left" aria-label="Left">${icon92("left")}</button><button class="ctl arrow82" data-ctl="right" aria-label="Right">${icon92("right")}</button></div>
    <div class="service-controls"><button id="h-service-offer244" hidden></button><button id="h-park-cancel243" hidden>Cancel parking</button><button id="h-charge" hidden>${fuel.icon} ${fuel.action} to full</button><button id="h-charge-25" hidden>${fuel.icon} +25%</button><button id="h-uturn" hidden>↶ U-turn</button><button id="h-break" hidden>☕ খাবার ও বিশ্রাম</button><button id="h-break-cancel" hidden>বিরতি বাতিল</button><button id="h-repair-25" hidden>🔧 +25%</button><button id="h-repair-full" hidden>🔧 Full repair</button><button id="h-repair-cancel" hidden>Cancel repair</button><span id="h-repair-status"></span><span id="h-break-status"></span><span id="h-charge-status"></span></div><div class="ctl-right"><div class="utility92"><button class="hud-btn" id="h-light" aria-label="Toggle headlights" aria-pressed="false">${icon92("light")}<small>LIGHT</small></button><button class="hud-btn" id="h-sound" aria-label="Toggle game sound" aria-pressed="false">${icon92("sound")}<small>SOUND</small></button><button class="ctl turbo48" data-ctl="turbo" id="h-turbo" aria-label="Hold Turbo, uses extra battery" title="Hold Turbo (Shift)">${icon92("turbo")}<span>TURBO</span><small id="h-turbo-state">HOLD</small></button></div><button class="ctl" data-ctl="rev" aria-label="Reverse">${icon92("reverse")}<span>REV</span></button><button class="ctl" data-ctl="brake" aria-label="Brake">${icon92("brake")}<span>BRAKE</span></button><button class="ctl big" data-ctl="gas" aria-label="Hold accelerator">${icon92("accel")}<span>ACCEL</span></button></div>`;
    this.hudEl.classList.add('on');this.hudEl.classList.toggle('mobile101',!!c.mobile96);
    const hudNodes=new Map();this.$ = (id) => {if(!hudNodes.has(id))hudNodes.set(id,this.hudEl.querySelector('#'+id));return hudNodes.get(id);};
    const details=this.$('h-details103');if(details)details.onclick=()=>{const open=this.hudEl.classList.toggle('details-open103');details.setAttribute('aria-expanded',String(open));details.textContent=open?'− Stats':'＋ Stats';};this.hudEl.classList.remove('details-open103');
    this.signal=0; this.signalLamps=[];
    for(const side of [-1,1]) for(const z of (this.tier.id==="car"?[-2.12,2.12]:[-1.1,1.1])){const m=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:0xffa000}));m.position.set(side*(this.tier.id==="car"?.79:.64),.65,this.tier.id==='cng'?cngZ217(z):z);m.visible=false;this.model.group.add(m);this.signalLamps.push({m,side});}
    ['left','right','hazard'].forEach((name,i)=>{this.$('h-ind-'+name).onclick=()=>{this.signal=this.signal===i+1?0:i+1;['left','right','hazard'].forEach((n,j)=>{const b=this.$('h-ind-'+n),active=this.signal===j+1;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});};});
    const chargeNav=this.$('h-charge-nav87');chargeNav.onclick=()=>{this.selected114=null;this.finder110=null;this.chargeNav87=!this.chargeNav87;this.charger68=null;this.routeCache=null;chargeNav.setAttribute?.('aria-pressed',String(this.chargeNav87));this.msg(this.chargeNav87?fuel.stationBn+"ের পথ":"স্বাভাবিক রুট",1600);this.updateHud();};
    for(const [id,mode] of [['h-food110','food'],['h-pass110','passenger'],['h-service243','repair']])this.$(id).onclick=()=>{this.selected114=null;this.finder110=this.finder110===mode?null:mode;this.chargeNav87=false;this.routeCache=null;this.updateHud();};
    const map=this.$('h-nav');map.onclick=e=>{const hit=pickMap114(this.mapPins114,e?.clientX,e?.clientY,map.getBoundingClientRect?.());if(hit&&(hit.kind!=='passenger'||(this.free&&!this.passengerRoute))){this.selected114=hit;this.chargeNav87=hit.kind==='charge';this.finder110=hit.kind==='charge'?null:hit.kind;this.charger68=null;this.routeCache=null;this.updateHud();return;}this.localMap68=!this.localMap68;map.setAttribute?.('aria-pressed',String(this.localMap68));this.updateHud();};map.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();map.onclick();}};this.$('h-service-offer244').onclick=()=>this.chooseService244();this.$('h-park-cancel243').onclick=()=>{if(this.pendingService244){this.pendingService244=null;this.phase='drive';this.msg('Parking cancelled',1200);}else if(this.exitParking246&&!this.parking243){this.exitParking246=false;delete this.p.merge246;if(this.completion246){const b=this.completion246.querySelector('button');b.disabled=false;b.textContent=this.data.settings?.language==='bn'?'নিরাপদে রাস্তায় ফিরুন':'Return to road';}}else this.cancelParking243();};this.$('h-charge').onclick=()=>this.requestCharge243(100);this.$('h-charge-25').onclick=()=>this.requestCharge243(this.battery+25);this.$('h-uturn').onclick=()=>this.startUTurn();this.$('h-break').onclick=()=>this.requestRest243();this.$('h-break-cancel').onclick=()=>this.closeRest58();this.$('h-repair-25').onclick=()=>this.requestRepair243(25);this.$('h-repair-full').onclick=()=>this.requestRepair243(100);this.$('h-repair-cancel').onclick=()=>this.cancelRepair80(); if(this.hudEl.dataset)this.hudEl.dataset.steering='arrows';this.unbindTouch224=bindTouch(this.hudEl,()=>!this.paused&&!this.done&&!this.disposed&&!this.dialogOpen&&!this.policeStop201&&this.phase==='drive'&&!this.hudEl.inert,45); this.$('h-sound').onclick=()=>{const v=!this.data.settings.sound;this.data.settings.sound=v;audio.setEnabled(v);if(v){audio.init();audio.music(true);}this.cb.onSound83?.();this.syncSound83();}; this.$('h-pause').onclick = () => this.cb.onPause(); this.$('h-cam').onclick = () => this.cycleCam(); this.$('h-light').onclick = () => { this.manualLights = !(this.manualLights ?? (this.world.night > .45)); this.$('h-light').setAttribute('aria-pressed',String(this.manualLights)); this.msg(this.manualLights ? 'Headlights ON' : 'Headlights OFF'); };
    this.refs = { score: this.$('h-score'), speed: this.$('h-speed'), passengers: this.$('h-passengers'), earned: this.$('h-earned'), batt: this.$('h-batt'), sat: this.$('h-sat'), fare: this.$('h-fare'), time: this.$('h-time'), rem: this.$('h-rem'), prog: this.$('h-prog'), near: this.$('h-near'), msg: this.$('h-msg') };
  }
  cycleCam() {
    const o = ['chase', 'driver'], st = this.data.settings;
    st.cam = o[(o.indexOf(st.cam) + 1) % o.length];
    this.updateCamera(1, true);
    this.msg('Camera: ' + { chase: 'Chase view', driver: 'Driver view' }[st.cam], 1400);
  }
  msg(t, ms = 1800) { this.refs.msg.textContent = t; this.refs.msg.classList.add('show'); this.msgT = ms / 1000; }
  setPaused(v) { if(v) { this.flushMileage190(); audio.setHorn(false); audio.stopCall(); audio.ambience(false);  } else {audio.ambience(true);audio.music(true);} this.paused = v; this.hudEl.classList.toggle('paused243',v); const pause=this.$?.('h-pause');pause?.setAttribute?.('aria-label',v?'Resume':'Pause');pause?.setAttribute?.('aria-pressed',String(v)); if(v){this.turboActive=false;audio.setTurboMusic(false);this.updateDriveReadout226();} if (v) { releaseAll();this.steer=resetSteering223(this.steering171); audio.engine(false); } else audio.engine(true); }
  cancelCharge(){const c=this.charge;if(!c)return 0;this.charge=null;const refund=chargeRefund(c,this.battery);if(this.cb.onChargeSettled)this.cb.onChargeSettled(this.battery);else if(refund)this.cb.onChargeRefund?.(refund);this.cb.onEnergy?.(this.battery);if(this.chargeCable)this.chargeCable.visible=false;this.phase='drive';releaseAll();this.torque50=0;return refund;}
  flushMileage190(){const meters=this.pendingMileage190??0;this.pendingMileage190=0;if(meters>0&&this.cb.onMileage190){const condition=this.cb.onMileage190(meters);if(Number.isFinite(condition))this.condition=condition;}}
  dispose() {
    this.flushMileage190();
    if(this.disposed)return;this.disposed=true;this.unbindWheel82?.();this.unbindTouch224?.();
    this.clearComplete246();this.hudEl.classList.remove('paused243');this.foodStops78?.dispose();this.workshopMarkers80?.dispose();this.cancelRepair80();this.mechanic80?.removeFromParent();this.cancelCharge();this.closeRest58();this.junctionSignals59?.forEach(({group})=>{group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});group.removeFromParent();});this.signalAtlas127?.dispose();for(const officer of this.signalOfficers227??[this.signalOfficer59])officer?.removeFromParent();this.patrol201?.removeFromParent();this.enforcementOfficer201?.removeFromParent();this.restWalker59?.removeFromParent();this.cb.onDriverEnergy?.(this.driverEnergy);
    audio.stopCall(); audio.setTurboMusic(false); audio.setHorn(false); this.hudEl.classList.remove('on'); this.hudEl.innerHTML = ''; audio.engine(false); audio.ambience(false);  releaseAll(); this.traffic.clear(); disposeCockpit51(this.cockpit);disposeCabin218(this.cabin218); this.city3d.dispose(); this.world.shyamoli.dispose();for(const marker of [...this.world.markers])this.world.removeDestinationBeacon(marker);this.world.disposeSkyline102();this.world.roadDetail50?.dispose();this.world.streetscape52?.dispose();this.world.atmosphere52?.dispose();this.world.paving52?.dispose();this.world.sidewalk76?.dispose();this.world.sideLights76?.dispose();this.world.roundabouts.forEach(g=>disposeFountain96(g.userData.fountain96));this.stationPads244?.forEach(m=>{m.geometry.dispose();m.removeFromParent();});this.stationResources88?.forEach(r=>r.dispose());this.chargeCable?.geometry.dispose();this.chargeCable?.material.dispose();this.world.disposeRemaining125();disposeTrees125([this.model.group,this.exitWalker,this.mechanic80,...(this.signalOfficers227??[this.signalOfficer59]),this.restWalker59,this.patrol201,this.enforcementOfficer201]);
  }
  fail(reason) { if (this.done) return; this.done = true; audio.setTurboMusic(false); audio.setHorn(false); audio.engine(false);  audio.stopCall(); this.cb.onFail(reason, this.partial()); }
  partial() { return { title: this.cfg.title, elapsed: this.elapsed, score: this.score, nearMisses: this.nearMisses, collisions: this.collisions, sat: Math.round(this.sat), battUsed: this.energyConsumed||0, paidFines:this.paidFines??0, fines: this.fines, kind: this.cfg.kind }; }

  stepFrame(seconds,now=globalThis.performance?.now?.()??Date.now()){
    if(this.disposed||this.done)return;
    if(this.paused){if(this.lastCameraMode57!==this.data.settings.cam||this.lastCameraAspect57!==this.camera.aspect)this.updateCamera(0,true);return;}
    const {total,n,dt}=simulationSteps175(seconds,!!this.cfg.mobile96,this.quality167,this.performance173??this.cfg.performance173??0);
    if(total<=0)return;
    const startSpeed=this.p.speed;
    inputTimeline232.frame(total,now);this.timeline232=true;
    try{for(let i=0;i<n&&!this.done&&!this.disposed;i++)this.update(dt,false);}finally{this.timeline232=false;}
    if(!this.done&&!this.disposed){this.previousSpeed50=startSpeed;this.updateVisual(total);}
  }
  update(dt,visual=true) {
    if(this.disposed||this.done)return;
    dt = Math.max(0,Math.min(dt, 0.075));
    const p = this.p, st = this.stats;
    if (!this.paused && !this.done) {
      this.elapsed += dt;if(this.free&&this.cfg.weather170===4){const slot=Math.floor(this.elapsed*4);if(slot!==this.weatherTick195){this.weatherTick195=slot;this.weather=liveWeather195(this.elapsed);}}  this.msgT -= dt; if (this.msgT < 0) this.refs.msg.classList.remove('show');
      this.hitCd -= dt; this.potCd -= dt;
      if (this.phase === 'boarding') { this.phaseT += dt; if (this.boarder) { const t=Math.min(1,this.phaseT/1.4); const w=this.boarder; const fromX=w.mesh.position.x,fromZ=w.mesh.position.z; w.mesh.position.x=THREE.MathUtils.lerp(w.startX,roadCenterX(p.z)+p.x-w.chunk.group.position.x,t); w.mesh.position.z=THREE.MathUtils.lerp(w.startZ,p.z-w.chunk.group.position.z+.55,t); w.mesh.position.y=.16+Math.sin(t*Math.PI)*.14; w.mesh.rotation.y=faceToward(fromX,fromZ,w.mesh.position.x,w.mesh.position.z); poseWalk(w.mesh,this.phaseT*9,Math.sin(t*Math.PI)*.9); } if (this.phaseT > 1.4) { if(this.boarder){this.boarder.mesh.visible=false;this.boarder=null;this.model.passenger.visible=true;} releaseAll();this.torque50=0;this.phase = 'drive'; this.msg('Go! Drive safely 🛺'); } }
      if(this.dialogOpen || this.phase!=='drive') p.speed=0;
      if(this.phase==="charging")this.tickCharge(dt);if(this.phase==="resting58")this.tickRest58(dt);if(this.phase==="repair80")this.tickRepair80(dt);
      this.tickPendingService244();this.tickParking243(dt);const parked243=!!p.parked243||!!this.parking243;const hp=handling80(this.tier.id);const live = !parked243 && this.phase === 'drive';
      const on = (k) => (live && !this.dialogOpen ? (this.policeStop201?k==='brake':input[k]) : 0);
      const small136=this.tier.id==='rickshaw'||this.tier.id==='premium',steerActive171=live&&!this.dialogOpen&&!this.policeStop201;const segments232=this.timeline232?inputTimeline232.take(dt):[{value:steeringDemand223(dt),dt}];let demand223=0,effort232=0,manual233=0;
      if(steerActive171){for(const t of segments232){demand223+=t.value*t.dt;if(Math.abs(t.value)>.001)manual233=t.value;effort232+=step233(this.steering171,t.value,t.dt,p.speed,this.tier.id)*t.dt;}this.steer=effort232/Math.max(dt,1e-6);demand223/=Math.max(dt,1e-6);}else this.steer=resetSteering223(this.steering171);
      const previousSpeed=p.speed;this.previousSpeed50=previousSpeed; const load=rideLoad(this.model.passenger.visible||this.cfg.cargo142,this.passengerRoute?.trait??this.cfg.trait);
      const rough=shortcutRoughness(p,this.elapsed);if(rough){this.shake=Math.max(this.shake,rough);}
      const boost=driveBoost({requested:!!on('turbo')&&this.condition>=15,battery:this.battery,live:live&&!this.dialogOpen,rough:!!rough,speed:p.speed,brake:!!on('brake'),reverse:!!on('rev'),turboRatio:this.tier.id==='rickshaw'?35/30:undefined,normalMax:st.maxSpeed*(this.tier.id==='rickshaw'?Math.max(.85,conditionFactor(this.condition)):conditionFactor(this.condition))*staminaFactor58(this.driverEnergy),normalAccel:st.accel*hp.accel*(small136?1.08:1)*(this.tier.id==='rickshaw'?1.12*Math.max(.85,conditionFactor(this.condition)):conditionFactor(this.condition))*load.accel*staminaFactor58(this.driverEnergy)});
      this.turboActive=boost.active;audio.setTurboMusic(boost.active);const throttle=(!!on('gas')||boost.active)&&!on('brake');const base223=driveEnvelope214(p,this.tier.id,0,boost.max,this.condition),envelope214=steerActive171&&!on("brake")?envelope233(p,this.steering171,manual233||demand223,this.tier.id,this.weather.grip,st.steer/1.18,base223,this.traffic.list,dt):base223,maxS=envelope214.cap;
      const response=driveResponse({speed:p.speed,gas:throttle,brake:!!on('brake'),reverse:!!on('rev'),accel:boost.accel,brakeRate:st.brake*hp.brake*(small136?1.12:1)*this.weather.grip*load.brake,maxSpeed:maxS,battery:this.battery,dt,previousTorque:this.torque50||0,overCapDecel:envelope214.decel});p.speed=response.speed;this.torque50=response.torque;
      const before={...p};
      const rate223=steerActive171?rate233(p,this.steer,manual233||demand223,dt,this.tier.id,this.weather.grip,st.steer/1.18,this.steering171):0;
      const next=parked243||this.parking243?{...p,hit:false}:steeringMove223(p,rate223,dt,advanceRoad);
      p.yaw=next.yaw;p.x=next.x;p.z=next.z;p.flyover130=!!next.flyover130;
      if(this.turning)this.tickUTurn(dt);
      this.reverseHeading=Math.cos(p.yaw)<0;
      let poleHit59=false; if(live&&!this.dialogOpen){const impact=signalImpact59(before,p);if(impact){poleHit59=true;const speed=Math.abs(p.speed);Object.assign(p,{x:impact.x,z:impact.z,yaw:impact.yaw,speed:0});this.torque50=0;if(speed>.25&&this.signalContact59!==impact.pole.id){this.signalContact59=impact.pole.id;this.collisions++;const fine=poleCost78(speed);this.fines+=fine;if(fine)this.paidFines=(this.paidFines??0)+(this.cb.onCollisionFine?.(fine)??0);this.condition=wear(this.condition,1+speed*.4);this.cb.onDamage?.(this.condition);this.shake=.55;audio.crash();this.msg(fine?"ট্রাফিক সিগন্যালে ধাক্কা · জরিমানা ৳"+fine:"সিগন্যালে ধাক্কা · গাড়ির ক্ষতি",3000);}}else if(this.signalContact59&&!signalPoles59(p.z).some(o=>o.id===this.signalContact59&&Math.hypot(p.x-o.x,p.z-o.z)<3))this.signalContact59=null;}
      if(next.hit&&!poleHit59){const round=roundLimit97(p)<Infinity;if(Math.abs(p.speed)>(round?5:2)&&this.hitCd<=0)this.hit(Math.abs(p.speed),'barrier');p.speed=round?0:p.speed*.55;if(round)this.torque50=0;this.msg(round?'রাউন্ডঅ্যাবাউট · ব্রেক করে ঘুরুন':(riverEnd196(p.z,p.x+.35)?'নদীর পাড় · ফিরে যান':'Road edge — steer back'),900);}
      const crossing=live&&!this.dialogOpen&&!this.policeStop201?signalCross201(before,p,this.traffic.signalClock||0):null;
      if(crossing&&(this.lastRedJ!==crossing.j||this.elapsed-(this.lastRedT||0)>25)){
        this.lastRedJ=crossing.j;this.lastRedT=this.elapsed;this.violations=(this.violations||0)+1;
        if(!crossing.wrong){const paid=this.cb.onRedLight?.()??0;this.cb.toast(`Red light violation • ৳50 fine (paid ৳${paid})`,'bad');this.msg('RED LIGHT VIOLATION • ৳50',3500);}
        else this.msg('Wrong-way red signal · পুলিশ ধরতে পারে',2500);
      }
      if(live&&!this.dialogOpen&&!this.policeStop201){
        const wasWarning=this.police201.warning;
        const stop=policeStep201(this.police201,before,p,dt,Math.random,!!crossing?.wrong,m=>safePoliceStop211(p,this.traffic.list,m));
        if(stop)this.beginPolice201(stop);
        else if(this.police201.warning&&!wasWarning)this.msg('⚠ উল্টো লেন · নিরাপদ মোড়ে সঠিক লেনে ফিরুন',4200);
      }
      this.wrongSide=live&&!this.dialogOpen&&!!this.police201.warning&&!!laneMotion211(before,p)?.wrong;
      if(this.policeStop201)this.tickPolice201(dt);
      // Road-edge sweep above handles the shared carriageway boundary; no separate rectangular sidewalk brake.
      
      // Roadside walkers and waiting passengers were previously only visual.
      if(live&&!this.dialogOpen&&typeof this.world.nearbyPedestrians97==='function'){
        const people=this.world.nearbyPedestrians97(p,this.signalOfficers227??this.signalOfficer59);
        if(this.pedContact97&&!people.some(q=>q.id===this.pedContact97&&contactStillNear97(p,q)))this.pedContact97=null;
        const contact=pedestrianContact97(before,p,people);
        if(contact){const speed=Math.abs(p.speed);Object.assign(p,{x:contact.x,z:contact.z,yaw:contact.yaw,speed:0});this.torque50=0;
          if(speed>=1.2&&this.pedContact97!==contact.person){this.hit(speed,'ped');this.pedContact97=contact.person;}
          else if(speed>.1&&this.msgT<=0)this.msg('পথচারী সামনে · থামুন',1000);
        }
      }
      // traffic + collisions
      this.traffic.update(dt,p,!!on('horn'));
      if(this.traffic.hornResponse&&this.elapsed>(this.hornNotice||0)){this.hornNotice=this.elapsed+3;this.msg("হর্ন শুনে নিরাপদে পথ ছাড়ছে",1200);}
      const ambulance=closestEmergency(p,this.traffic.list);if(ambulance){const d=Math.hypot(p.x-ambulance.x,p.z-ambulance.z);audio.emergencySiren(d,clamp((ambulance.x-p.x)/9,-1,1));if(d<55&&(this.emergencyNotice||0)<this.elapsed){this.emergencyNotice=this.elapsed+6;this.msg('অ্যাম্বুলেন্স আসছে — নিরাপদে পথ দিন',3000);}}
      const a=this.world.street46.riskAnchor(p.z),d=Math.hypot(p.x-a.x,p.z-a.z),policeNear=this.traffic.list.some(e=>e.kind==='police'&&Math.hypot(e.x-p.x,e.z-p.z)<35);if(live&&!this.dialogOpen&&Math.abs(p.speed)<1&&d<9&&this.theftZ!==a.z){this.theftT=(this.theftT||0)+dt;const ev=theftEvent({distance:d,seconds:this.theftT,policeNear,wallet:this.data.wallet});if(ev.status==='incident'){this.theftZ=a.z;this.theftT=0;this.cb.onTheft?.(ev.loss);this.msg('ছিনতাইয়ের ঘটনা • −৳'+ev.loss,4500);}else if(ev.status==='warning'&&this.theftT<.1)this.msg('সতর্কতা: সন্দেহজনক ব্যক্তি কাছাকাছি',2500);else if(ev.status==='protected'){this.theftT=0;}}else this.theftT=0;
      if(live && !this.dialogOpen) this.reactPassenger(drivingReaction({speed:Math.abs(previousSpeed),steer:this.steer,braking:!!on('brake'),deceleration:(Math.abs(previousSpeed)-Math.abs(p.speed))/Math.max(dt,.001)}));
      if ((this.trafficHornT = (this.trafficHornT || 0)-dt) <= 0 && Math.abs(p.speed)<1 && !parkedAtCurb(p) && p.x > -6.5 && this.traffic.list.some(e=>e.type==='veh' && e.dir<0 && e.z>p.z && e.z-p.z<14 && Math.abs(e.x-p.x)<1.8)) { audio.horn(.5); this.trafficHornT=2; this.msg('পেছনে গাড়ি! রাস্তা ছাড়ুন',1500); }
      if(!parked243&&!this.rest58&&!this.repair80)for (const h of this.traffic.collide(p,before)) if(this.phase!=='dropoff'){if(h.kind==='ped')this.torque50=0;this.hit(h.rel, h.kind);}
      for (const n of parked243?[]:this.traffic.nearMiss(p)) { const pts = n.gap < 0.55 ? 40 : 25; this.score += pts; this.nearMisses++; if(n.gap<1.0) this.reactPassenger(drivingReaction({speed:Math.abs(p.speed),nearPass:true})); this.msg(`নিকট দিয়ে নিরাপদে পার! +${pts} পয়েন্ট`, 1200); if (this.refs.score) this.refs.score.textContent = this.score; }
      if (!parked243&&!this.policeStop201&&!p.flyover130&&this.free && !this.passengerRoute && !this.dialogOpen && this.phase==='drive') (canPickup(this.battery)?this.scanPassengers(dt,before):this.pickupGlow&&(this.pickupGlow.visible=false)); else if(this.pickupGlow) this.pickupGlow.visible=false;
      if((p.flyover130||!canPickup(this.battery))&&audio.callActive)audio.stopCall();
      if (this.passengerRoute&&!this.policeStop201) this.updatePassengerTrip(dt,!!on('brake'),before);
      if(!p.parked243&&!this.parking243&&!this.policeStop201&&!this.dialogOpen&&this.phase==='drive')this.scanServices244(before);
      if(p.flyover130&&!flyoverCorridor130(p.z,p.x))p.flyover130=false;
      if(p.flyover130!==before.flyover130){this.routeCache=null;this.charger68=null;this.msg(p.flyover130?(flyoverAt136(p.z)?.name??'Flyover')+' · ফ্লাইওভার':'ফ্লাইওভার থেকে নেমেছেন',1600);}
      // wrong side of the road (oncoming lanes)
      if (this.wrongSide&&!this.free) this.sat -= (this.cfg.trait === 'gentle' ? 2.5 : 1.4) * dt;
      if (!this.free && this.elapsed > this.expected) this.sat -= (this.cfg.trait === 'hurry' ? 0.3 : 0.12) * dt;
      this.sat = clamp(this.sat, 0, 100);
      // energy
      if (live) {
        if(!this.dialogOpen&&this.phase==='drive'&&this.cb.onMileage190){const distance=Math.hypot(roadCenterX(p.z)+p.x-roadCenterX(before.z)-before.x,p.z-before.z);this.pendingMileage190=(this.pendingMileage190??0)+validTravel190(distance,dt);}
        this.driverEnergy=fatigue58(this.driverEnergy,dt,p.speed);
        const used = consumption236(this.tier.id,energyUsed(p.speed,dt,st.energyFactor,st.maxSpeed,load,throttle)*boost.drain/1.4,dt,this.phase==='drive'&&!this.dialogOpen);
        this.energyConsumed=(this.energyConsumed||0)+used;this.battery = Math.max(0, this.battery - used);
        if ((this.energySaveT=(this.energySaveT??0)+dt)>=5) {this.energySaveT=0;this.flushMileage190();if(this.explorer170)this.data.explorer170=this.explorer170.snapshot();this.cb.onEnergy?.(this.battery);this.cb.onDriverEnergy?.(this.driverEnergy);}
        if (this.phase==='drive'&&this.battery <= 0 && Math.abs(p.speed) < 0.4 && !this.readyService243(p,this.nearestCharge246(),'charge')) return this.fail(fuelLabels236(this.tier?.id).empty);
        if (this.battery < 12 && Math.floor(this.elapsed * 2) % 8 === 0 && this.msgT <= 0) this.msg(fuelLabels236(this.tier?.id).low);
      }
      // Only physical driving time counts. Count red-light waiting at the legal approach,
      // not park/garage/dialog time. State applies a further daily 180s waiting cap.
      if(this.cb.onActivePlay160&&live&&!this.dialogOpen&&this.phase==='drive'){
        const distance=Math.hypot(roadCenterX(p.z)+p.x-roadCenterX(before.z)-before.x,p.z-before.z);
        let redWait=false;
        if(this.waitAnchor160!=null&&Math.abs(p.z-this.waitAnchor160)>20){this.waitAnchor160=null;this.waitCredit160=0;}
        if(distance<dt*.35&&Math.abs(p.speed)<.35&&!p.flyover130&&!parkedAtCurb(p)){
          const sig=signalHUD89(p,this.traffic.signalClock||0),dir=-Math.sign(Math.cos(p.yaw));
          redWait=!!sig&&sig.phase==='red'&&sig.distance>=8&&sig.distance<=30&&p.x*dir>=1&&p.x*dir<=9.05;
          if(redWait){this.waitAnchor160??=p.z;this.waitCredit160??=0;redWait=this.waitCredit160<30;if(redWait)this.waitCredit160+=dt;}
        }
        const credit=driveCredit160({dt,distance,phase:this.phase,paused:this.paused,dialog:this.dialogOpen,redWait});
        if(credit)this.cb.onActivePlay160(credit);
      }
      // Passport progress uses actual movement, not opening a map or waiting.
      if(live&&!this.dialogOpen&&this.phase==='drive'&&this.explorer170){
        const found=this.explorer170.step(before,p,dt,this.collisions,this.violations||0);
        if(found){this.cb.onExplorer170?.(this.explorer170.snapshot(),found);const last=found[found.length-1];
          this.cb.toast?.(last.kind==='complete'?'Tour complete · '+last.title:last.kind==='checkpoint'?'Tour checkpoint '+last.index+'/'+last.total:'Passport stamp · '+(LOCATIONS.find(l=>l.id===last.id)?.name??last.id),'good');
          this.routeCache=null;
        }
      }
      // goals
      if (!this.free && this.phase==='dropoff') {
        this.phaseT+=dt; if(exitProgress(this.phaseT)>=1){this.model.passenger.visible=false;return this.finish();}
      }
      if (!this.free && live && this.phase==='drive') {

        if((this.cfg.kind==='ride'||this.cfg.passenger150)&&arrival54(p,before,this.destination54,!!on('brake'))){this.beginDropoff(this.destination54);}
        else if(this.cfg.kind!=='ride'&&!this.cfg.passenger150&&!p.flyover130&&atDropoff(p.x,p.z,this.destination54.z)&&Math.abs(p.speed)<2.2){this.stopT+=dt;if(this.stopT>.9)return this.finish();}else this.stopT=0;
        if (!p.flyover130&&p.z < this.destination54.z - 9 && this.msgT <= 0) this.msg('Passed the drop-off — reverse back!', 2500);
        if (this.limit && this.elapsed > this.limit) return this.fail('Time is up!');
        if (!this.cfg.cargo142&&this.sat<=0&&!this.unsatisfied203){this.unsatisfied203=true;this.msg('যাত্রী অসন্তুষ্ট · নিরাপদে গন্তব্যে পৌঁছে দিন',3500);}
      }
      if ((this.streetHornT=(this.streetHornT??0)-dt)<=0 && !this.dialogOpen) {
        this.streetHornT=2+Math.random()*4;
        const nearby=this.traffic.list.filter(e=>e.type==='veh'&&Math.hypot(e.x-p.x,e.z-p.z)<30);
        if(nearby.length){const e=nearby[Math.floor(Math.random()*nearby.length)];audio.vehicleHorn(e.kind,Math.hypot(e.x-p.x,e.z-p.z),Math.max(-1,Math.min(1,(e.x-p.x)/12)));}
      }
      audio.setEngine(Math.abs(p.speed) / st.maxSpeed, throttle);
      audio.setHorn(!!input.horn && live && !this.dialogOpen,this.tier.id);
      if (this.free) this.tod = (this.tod + dt / 300) % 1;
    }
    if(visual&&!this.done&&!this.disposed)this.updateVisual(dt);
  }
  updateVisual(dt) {
    const p=this.p,st=this.stats;
    const poles=signalPoles59(p.z);
    // visuals
    if(!this.junctionSignals59){
      this.signalAtlas127=createSignalAtlas127();
      this.junctionSignals59=poles.map(()=>{const group=new THREE.Group(),metal=new THREE.MeshStandardMaterial({color:0x69767a,metalness:.4,roughness:.55}),base=new THREE.Mesh(new THREE.BoxGeometry(.54,.18,.54),metal);base.position.y=.20;group.add(base);
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.065,.09,3.35,9),metal);pole.position.y=1.85;group.add(pole);
      const housing=new THREE.Mesh(new THREE.BoxGeometry(.42,1.02,.32),new THREE.MeshStandardMaterial({color:0x15191b}));housing.position.y=3.48;group.add(housing);
      const lamps={};['red','amber','green'].forEach((k,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.135,10,8),new THREE.MeshBasicMaterial({color:0x303030}));m.position.set(0,3.82-i*.34,.18);group.add(m);lamps[k]=m;});
      const timer=createSignalDisplay127(this.signalAtlas127);group.add(timer);this.scene.add(group);return {group,lamps,timer};});
    }
    poles.forEach((q,i)=>{const entry=this.junctionSignals59[i],{group,lamps,timer}=entry,state=coordinatedSignal127(this.traffic.signalClock||0,q.junction),phase=state.phase;
      if(entry.id!==q.id){group.position.set(roadCenterX(q.z)+q.x,0,q.z);group.rotation.y=roadYaw(q.z)+(q.side>0?Math.PI:0);entry.id=q.id;}group.visible=Math.abs(q.z-p.z)<250;
      if(entry.phase!==phase){const colors={red:0xff2222,amber:0xffb000,green:0x22ff66};for(const k in lamps)lamps[k].material.color.setHex(k===phase?colors[k]:0x333333);entry.phase=phase;}
      updateSignalDisplay127(timer,state,group.visible&&Math.abs(q.z-p.z)<(this.cfg.mobile96?100:150));
    });
    this.updateSignalHUD127();
    this.updatePatrol201(p);
    if(!this.signalOfficers227){this.signalOfficers227=Array.from({length:3},(_,i)=>{
      const officer=makePerson(0x34536f,true,{style:"uniform",seed:227+i*11,trafficPolice227:true});officer.scale.setScalar(1.29);this.scene.add(officer);return officer;
    });}
    const signalSites=poles.filter(q=>q.side===-1);
    signalSites.forEach((q,i)=>{
      const o=this.signalOfficers227[i],z=q.z-1.7,phase=coordinatedPhase(this.traffic.signalClock||0,q.junction);
      o.visible=Math.abs(q.junction-p.z)<(this.cfg.mobile96?205:250);
      o.position.set(roadCenterX(z)+q.side*13.05,.14,z);o.rotation.y=q.side*Math.PI/2;
      const part=o.userData.walkParts;part.arms[0].rotation.z=phase==='red'?1.3:phase==='green'?Math.sin(this.elapsed*3.4)*.58:.48;
      part.arms[1].rotation.z=phase==='red'?-.14:-.07;
    });
    this.signalOfficer59=this.signalOfficers227.reduce((a,b)=>Math.abs(a.position.z-p.z)<Math.abs(b.position.z-p.z)?a:b);
    if (this.free && !this.paused && (this.clockVisual57===undefined||this.elapsed-this.clockVisual57>=(this.cfg.mobile96?.40:.16))){this.clockVisual57=this.elapsed;this.world.setTime(this.tod); } this.traffic.renderScale93=this.world.renderScale81??1;this.world.update(p.z, this.paused ? 0 : dt, this.weather,p.x,p,this.traffic.list); this.updateStations(); this.city3d.update(p.z, this.paused ? 0 : dt, this.world.atmosphere52.state.wet,this.world.shyamoli.layout);
    this.world.sun.target.position.set(roadCenterX(p.z),0,p.z-15);
    this.world.sun.position.copy(this.world.sun.target.position).addScaledVector(this.world.skyU.sunDir.value,65);
    this.world.sun.castShadow=!!graphicsProfile(this.quality167).shadow&&this.world.night<.75;
    const night = this.manualLights ?? (this.world.night > 0.45); this.headBeam.visible = night; this.world.headlight183=night; if (night !== this.nightOn) { this.nightOn = night; this.model.setLights(night); }
    for(const {m,side} of this.signalLamps) m.visible=(this.signal===3 || this.signal===(side<0?1:2)) && Math.floor(this.elapsed*3)%2===0;
    const g = this.model.group;const bob=this.rideBob80=surfaceRide80(p.z,p.speed,shortcutRoughness(p,this.elapsed),dt,this.rideBob80||0,st.bump*handling80(this.tier.id).bump);
    g.position.set(roadCenterX(p.z)+p.x,surfaceHeight130(p)+(p.parkHeight243||0)+bob,p.z);
    const bodyYaw245=p.yaw+roadYaw(p.z);this.suspension50=suspensionStep(this.suspension50||{},p.speed,this.previousSpeed50??p.speed,this.steer,dt,st.bump*handling80(this.tier.id).bump);
    if(p.flyover130){fitFlyover245(g,p.z,bodyYaw245,wheelAnchors245(g,this.model.wheels,p.length,p.width));}
    else {g.rotation.set(this.suspension50.pitch,bodyYaw245,this.suspension50.roll,'YXZ');g.userData.onDeck245=false;}
    const sp = (this.parking243?this.parkingWheelSpeed243||0:p.speed) * dt; if(g.userData.wheels){for(const w of g.userData.wheels)w.axle.rotation.x-=sp/w.r;}else{const w=wheelTravel147(p.speed,this.steer,dt);this.model.wheels.front.rotation.x-=w.front/.3;this.model.wheels.rl.rotation.x-=w.left/.3;this.model.wheels.rr.rotation.x-=w.right/.3;if(this.model.tailMat147)this.model.tailMat147.emissiveIntensity=brakeGlow147(this.previousSpeed50??p.speed,p.speed,!!input.brake,dt);}
    const passenger=this.model.passenger;
    const exit=this.phase==='dropoff'?exitProgress(this.phaseT):0;
    passenger.position.copy(this.passengerSeat63);
    if(g.userData.trafficLights)signalTraffic45(g,!!input.brake,this.signal===1?-1:this.signal===2?1:0,this.elapsed);
    const visualSteer223=this.steering171.effort;
    if(g.userData.wheels && ["car","cng"].includes(this.tier.id))for(const w of g.userData.wheels)if(w.axle.position.z<0){w.axle.rotation.order="YXZ";w.axle.rotation.y=wheel233(p.speed,visualSteer223,this.tier.id);}
    if(this.phase==='dropoff'){
      if(!this.exitWalker){this.exitWalker=makePerson(this.rideIdentity?.shirt??0xb23a5a,true,{identity:this.rideIdentity});this.exitWalker.scale.setScalar(1.3);this.scene.add(this.exitWalker);}
      passenger.visible=false;this.exitWalker.visible=true;
      
      const drop=this.passengerRoute?.target??this.destination54,side=drop?.type==='side',exitDir=drop?.direction??-1;this.exitWalker.position.set(roadCenterX(p.z)+p.x+(side?0:exitDir*(1.0+2.0*exit)),.08+Math.sin(exit*Math.PI)*.24,p.z+(side?-1-2*exit:.55));
      this.exitWalker.rotation.y=side?0:-exitDir*Math.PI/2;
      poseWalk(this.exitWalker,exit*Math.PI*5,Math.sin(exit*Math.PI)*.9);
    }else if(this.exitWalker)this.exitWalker.visible=false; 
    const remaining=Math.max(0,(this.reactionUntil??0)-this.elapsed);
    const strength=this.reactionPose?remaining/this.reactionPose.duration:0;
    passenger.rotation.x=passenger.visible?strength*(this.reactionPose?.kind==='accident'?.75:.25):0;
    passenger.rotation.z=passenger.visible?(-this.steer*Math.min(Math.abs(p.speed)/10,1)*.15+strength*.16):0;
    this.model.pivot.rotation.y = wheel233(p.speed,visualSteer223,this.tier.id);
    poseDriver72(this.model);
    if (this.cockpit.visible && this.cockpit.userData.handlebar) animateCockpit51(this.cockpit,visualSteer223,!!input.brake,!!input.gas||!!this.turboActive,this.elapsed,Math.abs(p.speed));
    this.updateCamera(dt);
    this.updateDriveReadout226();
    this.stepFreeArea78(); this.hudT += dt; if (this.hudT > hudInterval112(this.cfg.mobile96,this.world.renderScale81??1)) { this.hudT = 0; this.updateHud(); }
  }
  scanPassengers(dt,previous=this.p) {
    const candidates=[],playerX=roadCenterX(this.p.z)+this.p.x;
    for(const chunk of this.world.chunks)for(const w of chunk.waiters||[]){
      if(w.used||!w.mesh.visible)continue;
      const wx=chunk.group.position.x+w.mesh.position.x,wz=w.pickupZ243??(chunk.group.position.z+w.mesh.position.z);
      if(Math.abs(this.p.z-wz)>24)continue;
      const d=Math.hypot(playerX-wx,this.p.z-wz);
      if(d<=20)candidates.push({ref:w,chunk,worldZ:wz,bayX:w.bay67??PICKUP_X,distance:d});
    }
    const nearest=candidates.filter(c=>contact244(this.p,previous,curbSite243(c.worldZ,c.bayX,c.ref.side),'passenger')).sort((a,b)=>a.distance-b.distance)[0]??selectPickup70(candidates,this.p,previous,this.reverseHeading);
    if (!nearest) {this.pickupLatch243=null;if(this.pickupGlow)this.pickupGlow.visible=false;return;}
    const wz=nearest.worldZ, site=curbSite243(wz,nearest.bayX,nearest.ref.side),wx=roadCenterX(wz)+site.bayX;
    crowdDetail61(nearest.ref.mesh,0,this.quality167);nearest.ref.mesh.rotation.y=faceToward(nearest.chunk.group.position.x+nearest.ref.mesh.position.x,nearest.chunk.group.position.z+nearest.ref.mesh.position.z,playerX,this.p.z);
    if(!this.pickupGlow){const g=new THREE.Group();for(const o of [.12,.24,.35])g.add(new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0x39ff79,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4})));this.scene.add(g);this.pickupGlow=g;}
    const key=siteKey244('passenger',site);if(this.pickupGlow.userData.markerKey244!==key){for(const [i,[w,l]] of [[1.8,8.4],[1.55,7.6],[1.3,7]].entries()){const m=this.pickupGlow.children[i];m.geometry.dispose();m.geometry=ribbon244(site,l,w);}this.pickupGlow.userData.markerKey244=key;}
    this.pickupGlow.visible=true;this.pickupGlow.position.set(wx,.065,wz);this.pickupGlow.children[0].material.opacity=.12+.07*Math.sin(this.elapsed*5);
    if (canCall({distance:nearest.distance,occupied:this.model.passenger.visible,visible:nearest.ref.mesh.visible,used:nearest.ref.used,last:nearest.ref.lastCall??-Infinity,now:this.elapsed}) && this.elapsed-(this.lastStreetCall??-Infinity)>5) {
      nearest.ref.lastCall=this.elapsed; this.lastStreetCall=this.elapsed;nearest.ref.wave70=2.4;
      const index=nearest.ref.callVoice69??=Math.floor(Math.random()*callProfiles.length);
      const profile=callProfile(index,nearest.distance); this.msg(profile.line,2400); audio.passengerCall(profile,nearest.distance,index);
    }
    if (nearest.distance < 14 && this.msgT <= 0) this.msg('সবুজ চিহ্ন স্পর্শ করুন',1800);
    // Touching the green mark starts negotiation immediately. No parking
    // reservation, heading or speed threshold for a passenger pickup.
    if(contact244(this.p,previous,site,'passenger')&&this.pickupLatch243!==nearest.ref){this.pickupLatch243=nearest.ref;this.pickupGlow.visible=false;this.openRoadsidePassenger(nearest);}
    if(this.pickupLatch243&&this.pickupLatch243!==nearest.ref)this.pickupLatch243=null;
  }
  addRouteSigns(a,b,z,meters) {
    for(const g of this.routeSigns||[]) { this.world.removeDestinationBeacon(g); } this.routeSigns=[];
    const targetZ=this.passengerRoute?.target?.z??this.destination54?.z??z-meters;meters=Math.abs(targetZ-z);const travelDir=Math.sign(targetZ-z)||-1;this.areaTrip56={route:areaRoute56(a,b),start:z,target:targetZ};
    const landmarks=routeLandmarks(a,b);const parliament=landmarks.find(v=>v.l.id==='sangsad-bhaban');if(a.id==='sangsad-bhaban')this.world.setParliament(z);else if(b.id==='sangsad-bhaban')this.world.setParliament(targetZ);else if(parliament)this.world.setParliament(z+travelDir*parliament.t*meters);else this.world.setParliament(null);const district=districtSelection(a,b,z,meters,landmarks,travelDir);
    const layouts=[];if(district)layouts.push(makeShyamoliLayout(district.anchor,district.direction,undefined,{flyover130:true}));
    for(const [place,anchor,direction] of [[a,z,travelDir],[b,targetZ,-travelDir],...landmarks.map(v=>[v.l,z+travelDir*v.t*meters,travelDir])]){
      const list=district54(place.id);if(list.length)layouts.push(makeShyamoliLayout(anchor,direction,list,{flyover130:true}));
    }
    const places=[];for(const l of layouts)for(const v of l.places)if(!places.some(q=>q.id===v.id||((q.side===v.side||q.side===0||v.side===0)&&Math.abs(q.z-v.z)<(q.length+v.length)/2+3)))places.push(v);
    this.world.setDistricts54({anchor:z,stream57:true,places,min:Math.min(z,...places.map(v=>v.z-v.length/2)),max:Math.max(z,...places.map(v=>v.z+v.length/2))});
    for(const v of this.areaTrip56.route) this.routeSigns.push(this.world.addGantry(z+travelDir*(v.t*meters+(v.t===0?Math.min(15,meters/4):0)),'',v.l.name,'#176347',false));
  }
  openRoadsidePassenger(waiter) {
    if(!canPickup(this.battery)||this.phase!=='drive'||this.dialogOpen||this.passengerRoute)return; releaseAll();this.torque50=0;this.p.speed=0; this.waiter=waiter; this.dialogOpen=true;
    const choices=LOCATIONS.filter(x=>x.id!==this.origin.id).sort((a,b)=>roadKm(this.origin,a)-roadKm(this.origin,b)).slice(0,9);
    const direction=Math.cos(this.p.yaw)<0?1:-1;
    const offers=choices.map(destination=>{const km=roadKm(this.origin,destination),meters=gameMeters(km),target=destination54(destination,this.p.z+direction*meters,districtRoadMode65(this.origin,destination),direction);return {destination,km,meters,target,distance:Math.hypot(target.x-this.p.x,target.z-this.p.z)*1.15};});
    const offer=chooseTrip85(offers,this.battery,this.stats.energyFactor),{destination,km,target}=offer;
    const route=laneRoute211(this.p,target.z,()=>0,target.x),distance=Number.isFinite(route.cost)?route.distance:offer.distance;
    const rhythm=cityRhythm188(this.p.z,this.tod),baseFair=Math.round(fairFare(km,this.tier.id,this.data.upgrades)*(rhythm.id==='morning'||rhythm.id==='evening'?1.10:rhythm.id==='quiet'?1.04:1)/5)*5,profile=selectProfile187(rhythm.request),originId=this.origin.id;
    const priority=regularOffer189(this.data.service189??blankService189(),this.data.stats.reputation,originId,baseFair,Math.random()),fair=priority.fair;
    const passenger=negotiation200(applyProfile187(createPassenger(km,this.tier.id,this.data.upgrades),profile,fair,Math.random()),this.data);
    audio.stopCall(); const variant=Math.floor(Math.random()*12); const line=dialogueLine("ask",banglaName(destination),variant);
    this.dialog={destination,km,target,distance,fair,passenger,originId,regular:priority.regular,profile187:profile.id,counter:Math.max(20,Math.round(fair*1.2/5)*5),round:0,line,offer:null,variant,driverLine:""};
    this.renderPassengerDialog();
  }
  renderPassengerDialog() {
    const d=this.dialog;if(!d)return;
    const need=tripCharge85(d.distance,this.stats.energyFactor),fit=tripFits85(this.battery,d.distance,this.stats.energyFactor);
    const profileInfo='<p class="trip-estimate85">'+esc(d.passenger.traitLabel)+' · '+esc(d.passenger.traitNote)+(d.regular?' · ★ নিয়মিত যাত্রী':'')+'</p>';
    const estimate='<p class="trip-estimate85 '+(fit?'':'warn')+'">'+fuelLabels236(this.tier?.id).icon+' '+Math.round(this.battery)+'% · আনুমানিক প্রয়োজন '+need+'%'+(fit?'':(isGas236(this.tier?.id)?' · গ্যাস ভরাতে হতে পারে':' · চার্জিং প্রয়োজন হতে পারে'))+'</p>';
    let panel=this.hudEl.querySelector('#roadside-ride-dialog');
    if(!panel){panel=document.createElement('div');panel.id='roadside-ride-dialog';panel.className='ride-dialog';this.hudEl.appendChild(panel);}
    if(this.tier.id==='car'){
      const fare=Math.max(60,d.fair);
      panel.innerHTML=`<div class="ride-dialog-card"><div class="ride-dialog-title">Ride request · ${esc(d.destination.name)}</div><p>${d.km.toFixed(1)} km · ৳${fare}</p>${profileInfo}${estimate}<div class="ride-dialog-actions"><button id="ride-cancel" class="ride-dialog-btn secondary">Decline</button><button id="ride-accept" class="ride-dialog-btn primary">Accept ride</button></div></div>`;
      panel.querySelector('#ride-cancel').onclick=()=>this.closePassengerDialog(true);panel.querySelector('#ride-accept').onclick=()=>this.confirmPassengerRide(fare);return;
    }
    panel.innerHTML=`<div class="ride-dialog-card"><div class="ride-dialog-title">যাত্রী · ${esc(d.passenger.traitLabel)}</div><div class="ride-dialog-line">${d.driverLine?`<p>চালক: ${esc(d.driverLine)}</p>`:""}<p>যাত্রী: ${esc(d.line)}</p></div><div class="ride-dialog-fare">${esc(banglaName(d.destination))} · ${d.km.toFixed(1)} km</div>${profileInfo}${estimate}<div class="ride-dialog-counter"><button id="ride-minus" class="ride-dialog-btn secondary">−৳৫</button><b>আপনার ভাড়া ৳<span id="ride-counter-value">${d.counter}</span></b><button id="ride-plus" class="ride-dialog-btn secondary">+৳৫</button></div><div class="ride-dialog-actions"><button id="ride-cancel" class="ride-dialog-btn secondary">যাব না</button><button id="ride-negotiate" class="ride-dialog-btn primary">${d.round?'আরেকটু বাড়ান':'ভাড়া বলুন'}</button>${d.offer!==null?`<button id="ride-accept" class="ride-dialog-btn primary">৳${d.offer} — উঠেন</button>`:''}</div></div>`;
    const val=panel.querySelector('#ride-counter-value');panel.querySelector('#ride-minus').onclick=()=>{d.counter=Math.max(20,d.counter-5);val.textContent=d.counter;};panel.querySelector('#ride-plus').onclick=()=>{d.counter+=5;val.textContent=d.counter;};
    panel.querySelector('#ride-cancel').onclick=()=>{audio.stopCall();this.closePassengerDialog(true);};
    const accept=fare=>{this.confirmPassengerRide(fare);this.msg(dialogueLine('board',fare,d.variant),1800);};
    if(d.offer!==null)panel.querySelector('#ride-accept').onclick=()=>accept(d.offer);
    panel.querySelector('#ride-negotiate').onclick=()=>{
      d.driverLine=dialogueLine(d.round?'raise':'quote',d.counter,d.variant+d.round);
      const res=bargain(d.passenger,d.counter,d.round++);d.line=res.kind==='leave'?res.line:dialogueLine(res.kind,res.fare,d.variant+d.round);
      if(res.kind==='leave'){this.closePassengerDialog(true);this.msg(res.line);}
      else if(res.kind==='accept'){d.offer=res.fare;this.renderPassengerDialog();}
      else{d.offer=res.fare;d.passenger.offer=res.fare;this.renderPassengerDialog();}
    };
  }
  closePassengerDialog(markUsed = false) {
    const panel = this.hudEl.querySelector('#roadside-ride-dialog'); if (panel) panel.remove();
    if (markUsed && this.waiter?.ref) { this.waiter.ref.used = true; this.waiter.ref.mesh.visible = false; }
    releaseAll();this.torque50=0;this.dialogOpen = false; this.dialog = null; this.waiter = null;
  }
  confirmPassengerRide(fare) {
    const d = this.dialog; if (!d||!canPickup(this.battery)||!Number.isFinite(fare)||fare<=0) return;releaseAll();this.torque50=0;
    if (this.waiter?.ref) { const w=this.waiter.ref; w.used=true; this.boarder={mesh:w.mesh,chunk:this.waiter.chunk,startX:w.mesh.position.x,startZ:w.mesh.position.z}; }
    // Keep the waiting passenger's actual archetype when seated and when leaving.
    this.rideIdentity=this.boarder?.mesh.userData.identity??personIdentity(0xb23a5a,{seed:Math.floor(Math.random()*600)});
    if(this.exitWalker){this.exitWalker.removeFromParent();disposeTrees125([this.exitWalker]);this.exitWalker=null;}
    if(this.tier.id!=='car'){
      const old=this.model.passenger, replacement=makePerson(this.rideIdentity.shirt,false,{identity:this.rideIdentity});
      replacement.scale.copy(old.scale);replacement.position.copy(old.position);old.removeFromParent();disposeTrees125([old]);this.model.group.add(replacement);this.model.passenger=replacement;
    }
    const panel = this.hudEl.querySelector('#roadside-ride-dialog'); if (panel) panel.remove();
    this.dialogOpen = false; this.dialog = null; this.waiter=null; this.phase = 'boarding'; this.phaseT = 0; this.model.passenger.visible = !this.boarder;
    const km = d.km || 1.5, meters = gameMeters(km);
    this.routeInitial65=null;this.routeCache=null;this.lastReaction=-Infinity; this.reactionCaptionUntil=0; this.passengerRoute = { destination: d.destination, fare, fair:d.fair, meters, startZ: this.p.z, elapsed: 0, expected: Math.max(meters,d.distance||0) / (8*(this.traffic.rhythm188?.pace??1)) + 20, sat: fare>d.fair*1.15?85:100,initialSat205:fare>d.fair*1.15?85:100,originId:d.originId??this.origin.id,regular:!!d.regular,profile187:d.profile187, startCollisions: this.collisions, startViolations:this.violations||0, startFines: this.fines, name: d.passenger.name, trait:d.passenger.trait };
    const direction=this.reverseHeading?1:-1;this.passengerRoute.direction=direction;this.passengerRoute.target=d.target??destination54(d.destination,this.p.z+direction*meters,districtRoadMode65(this.origin,d.destination),direction);this.passengerMarker = this.world.addDestinationBeacon(this.passengerRoute.target.z, d.destination.name,this.passengerRoute.target);
    this.addRouteSigns(this.origin,d.destination,this.p.z,meters); this.L = meters; this.stopT = 0; this.refs.near.textContent = `যাত্রী উঠেছে • গন্তব্য ${d.destination.name}`;
    this.msg(`ভাড়া ঠিক ৳${fare} • ${d.destination.name} চলুন!`, 2400);
  }
  beginDropoff(target) {
    if(typeof target==='number')target=destination54(null,target,'main');
    this.phase='dropoff';this.phaseT=0;this.p.speed=0;this.torque50=0;this.steer=resetSteering223(this.steering171);this.turboActive=false;audio.setTurboMusic(false);this.p.x=target.type==='main'?(target.direction??-1)*7.95:target.x;
    this.p.z=target.type==='side'?target.z:clamp(this.p.z,target.z-4,target.z+4);if(target.type!=='side'){this.reverseHeading=target.direction===1;this.p.yaw=this.reverseHeading?Math.PI:0;}releaseAll();
    this.msg('যাত্রী নামছেন…',1800);
  }
  updatePassengerTrip(dt,braking=false,previous=this.p) {
    const r = this.passengerRoute; if (!r) return;
    if(this.phase==='boarding'||this.phase==='charging'||this.phase==='uturn') return;
    if(this.phase==='dropoff'){this.phaseT+=dt;} else {
    r.elapsed += dt;
    const target=r.target??destination54(null,r.startZ-r.meters,'main');const notice=journeyNotice(this.p.z,target.z,r.notices??={},target.direction??-1);
    if(notice){this.msg('Destination zone: touch the red marker to stop',2500);}
    if((!this.reverseHeading&&this.p.x>0.5&&this.p.x<ROAD_HALF+.4)||(this.reverseHeading&&this.p.x<-.5&&this.p.x>-ROAD_HALF-.4))r.sat=Math.max(0,r.sat-dt*1.4);
    r.sat = Math.min(r.sat, Math.max(0, 100 - (this.collisions-r.startCollisions) * (r.trait==='gentle'?20:12) - (this.fines-r.startFines) * 0.08));
    recoverComfort205(r,dt,{speed:Math.abs(this.p.speed),accel:(this.p.speed-(previous?.speed??this.p.speed))/Math.max(dt,.001),steer:this.steer??0,collisions:Math.max(0,this.collisions-r.startCollisions),violations:Math.max(0,(this.violations||0)-(r.startViolations??0)),wrongWay:this.wrongSide});
    if (arrival54(this.p,previous,target,braking)){this.beginDropoff(target);return;}
    }
    if(this.phase==='dropoff' && exitProgress(this.phaseT)<1)return;
    if (this.phase==='dropoff') {
      if(r.settled)return;r.settled=true;
      const collisions=this.collisions-r.startCollisions,violations=(this.violations||0)-r.startViolations;
      const payment=ridePayment(r.fare,r.sat,collisions,violations,r.elapsed,r.expected),rating=assessRide200({sat:r.sat,collisions,violations,elapsed:r.elapsed,expected:r.expected,profile:r.profile187,condition:this.condition,fare:r.fare,credibility:r.fare>r.fair*(r.profile187==="student"?1.12:1.3)?.7:1});payment.rating=rating.stars;payment.bonus=rating.bonus;payment.fulfilled=rating.fulfilled;payment.total+=rating.bonus;const payout=payment.total;
      const km=roadKm(this.origin,r.destination);
      this.receipt={...payment,feedback205:serviceFeedback205({sat:r.sat,collisions,violations,elapsed:r.elapsed,expected:r.expected,profile:r.profile187,condition:this.condition,credibility:r.fare>r.fair*(r.profile187==="student"?1.12:1.3)?.7:1}).reason,until:this.elapsed+7};this.driverEnergy=fatigue58(this.driverEnergy,0,0,true);this.cb.onDriverEnergy?.(this.driverEnergy);
      const receipt88=this.cb.onFarePaid?.(payout,r.destination.name,r.sat,collisions,violations,r.destination.id,km,payment,{origin:r.originId,regular:r.regular,profile:r.profile187,seconds205:r.elapsed});if(receipt88)Object.assign(this.receipt,{net:receipt88.net,deduction:receipt88.gross-receipt88.net});
      releaseAll();this.torque50=0;this.phase='drive'; this.origin = r.destination; this.freeAreaAnchor59=this.p.z;this.freeAreas78=null; this.areaTrip56=null; this.model.passenger.visible = false; this.passengerRoute = null; this.L = 1e9; this.stopT = 0;
      if (this.passengerMarker) { this.world.removeDestinationBeacon(this.passengerMarker); this.passengerMarker = null; } for(const sign of this.routeSigns||[])this.world.removeDestinationBeacon(sign);this.routeSigns=[];
      this.freeTrips++; this.refs.passengers.textContent = this.freeTrips; this.refs.earned.textContent = (Number(this.refs.earned.textContent) || 0) + payout;
      this.refs.near.textContent = `যাত্রী পৌঁছে গেছে • ৳${payout} আয়`; this.msg(`ভাড়া ৳${payment.fare} + টিপস ৳${payment.tip} + বোনাস ৳${payment.bonus} · ${payment.rating}★ · ৳${payout}`, 4500); return;
    }
    if (r.elapsed > r.expected * tripGrace187(r.profile187,r.trait)) r.sat = Math.max(0, r.sat - dt * 2);
    // A boarded rider remains aboard until a genuine destination stop and
    // exit animation. Poor service loses tips/rating instead of the rider.
    if(this.phase==='drive'&&r.sat<=15&&!r.warned203){r.warned203=true;this.msg('যাত্রী অসন্তুষ্ট · নিরাপদে গন্তব্যে পৌঁছে দিন',3500);}

  }
  reactPassenger(kind) {
    const e=reactionEvent(kind,this.elapsed,(kind==='accident' && this.reactionPose?.kind!=='accident')?-Infinity:(this.lastReaction??-Infinity),this.model.passenger.visible && this.phase==='drive' && !this.dialogOpen);
    if(!e)return;
    this.lastReaction=this.elapsed; this.reactionPose=e; this.reactionUntil=this.elapsed+e.duration;
    if(this.passengerRoute)this.passengerRoute.sat=Math.max(0,this.passengerRoute.sat-comfortPenalty187(this.passengerRoute.profile187,e.penalty));
    else this.sat=Math.max(0,this.sat-e.penalty);
    this.reactionCaptionUntil=0;
  }
  hit(rel, kind) {
    const st = this.stats, tm = this.cfg.trait === 'gentle' ? 1.6 : 1;
    if (kind === 'pothole') {
      if (this.potCd > 0) return; this.potCd = 0.6; this.condition = wear(this.condition, 0.6 * st.bump); this.cb.onDamage?.(this.condition); this.p.speed *= 0.7; this.shake = 0.5 * st.bump; this.sat -= 3 * st.bump * tm; audio.tone(80, 0.15, 'sine', 0.25); this.msg('Pothole!'); return;
    }
    if (kind === 'ped') { if(rel<1.2){this.p.speed=0;this.msg('Pedestrian nearby — slow down');return;}  if(this.hitCd>0)return; this.hitCd = 1; this.reactPassenger(impactReaction(rel,kind)); this.condition = wear(this.condition, 3); this.cb.onDamage?.(this.condition); this.collisions++; this.sat -= 25 * tm; const a=this.cb.onPedestrianHit(rel); this.p.speed = 0; this.shake = 0.8; audio.crash(); this.cb.toast(`${a.name} accident! Medical −৳${a.paid} · Debt ৳${a.debt}`, 'bad'); this.msg(`Pedestrian accident • compensation ৳${a.fine}`, 4500); return; }
    if (this.hitCd > 0 || rel < .8 || (parkedAtCurb(this.p)&&kind==="crash")) return;
    if(rel<2.5){this.hitCd=.65;this.condition=wear(this.condition,collisionCost78(rel,kind).damage);this.cb.onDamage?.(this.condition);this.p.speed*=.7;return;}
    this.hitCd = 1.0; this.reactPassenger(impactReaction(rel,kind)); this.collisions++; this.cb.onUnsafeDriving?.(); const impact=collisionCost78(rel,kind);this.condition = wear(this.condition, impact.damage); this.cb.onDamage?.(this.condition);
    const fine = impact.fine; this.fines += fine; if(fine)this.paidFines=(this.paidFines??0)+(this.cb.onCollisionFine?.(fine)??0); this.sat -= (5 + rel * 1.2) * tm * st.bump;
    this.p.speed *= 0.35; this.shake = Math.min(1, 0.3 + rel * 0.08) * st.bump; audio.crash();
    this.cb.toast(fine?`Collision! −৳${fine}`:'Minor bump · repair if needed', 'bad'); this.msg(fine?'💥 Collision!':'ধাক্কা লেগেছে · গাড়ির কন্ডিশন কমেছে');
  }
  enterPhoto195(){
    if(!this.paused||this.done||this.disposed||this.rest58||this.phase!=='drive'||this.dialogOpen)return false;
    this.photo195=initialPhoto195();this.updateCamera(0,true);return true;
  }
  adjustPhoto195(action){if(this.photo195){this.photo195=action==='reset'?initialPhoto195():adjustPhoto195(this.photo195,action);this.updateCamera(0,true);}}
  leavePhoto195(){if(!this.photo195)return;this.photo195=null;this.lastCameraMode57=null;this.updateCamera(0,true);}
  updateCamera(dt, snap) {
    const hidden193=this.camera.userData.occluders193??=[];hidden193.length=0;
    if(this.photo195){
      const p=this.p,x=roadCenterX(p.z)+p.x,y=surfaceHeight130(p),angle=p.yaw+roadYaw(p.z);
      this.lastCameraAspect57=this.camera.aspect;this.lastCameraMode57=this.data.settings.cam;
      this.cockpit.visible=false;this.cabin218.visible=false;this.model.group.visible=true;this.model.driver.visible=true;
      if(this.model.pivot)this.model.pivot.visible=true;if(this.model.windshield)this.model.windshield.visible=true;
      const o=photoOffset195(this.photo195,angle,this.camera.aspect);
      const target=this.photoTarget195??=new THREE.Vector3();target.set(x,y+1.35,p.z);
      const desired=this.photoDesired195??=new THREE.Vector3();desired.set(x+o.x,y+o.y,p.z+o.z);
      const limit=cameraLimit193(target,desired,this.traffic.list,hidden193,p.flyover130?null:this.world.walkStatic136,!!p.flyoverEnabled130);
      this.camera.position.copy(target).lerp(desired,limit);this.camera.lookAt(target);
      this.camera.fov=this.camera.aspect<1?58:53;this.camera.updateProjectionMatrix();return;
    }
    const p = this.p, mode = (this.rest58||this.repair80||this.charge||this.parking243)?'chase':this.data.settings.cam==='driver'?'driver':'chase';this.lastCameraAspect57=this.camera.aspect;
    // First-person camera: place the eye point ahead of the driver's head, just
    // behind the windscreen. Hide the driver mesh in this mode so the head/body
    // can never intersect the camera or obscure the road on narrow mobile screens.
    this.cockpit.visible = mode === 'driver';this.cabin218.visible=this.cockpit.visible;
    if(mode!==this.lastCameraMode57){this.lastCameraMode57=mode;this.mirrorState57=null;const hide=mode==='driver'&&!this.cfg.mobile96;this.refs.speed.parentElement.hidden=hide;this.$('h-instruments').hidden=hide;this.hudEl.classList.toggle('driver101',mode==='driver');this.hudEl.classList.toggle('external48',mode!=='driver');if(mode==='driver')drawDashboard41(this.cockpit,Math.round(Math.abs(p.speed)*3.6),this.battery,this.signal,false);}

    if (mode === 'driver') {
      this.camRatio193=1;
      this.model.group.visible = false; this.model.driver.visible = false;
      // The rickshaw's front wheel/steering assembly sat directly in the camera's sightline.
      // The camera-mounted cockpit already supplies the handlebar, so hide that duplicate assembly.
      if (this.model.pivot) this.model.pivot.visible = false;
      if (this.model.windshield) this.model.windshield.visible = false;
      const yaw = p.yaw;
      const {forward,height,offset}=cockpitEye51(this.tier.id); // pulled back toward the driver's seat so both hands and handlebar are in frame
      const eye = this.driverEye119??=new THREE.Vector3();eye.set(
        roadCenterX(p.z) + p.x - Math.sin(yaw + roadYaw(p.z)) * forward + Math.cos(yaw+roadYaw(p.z))*offset,
        height+surfaceHeight130(p)+(p.parkHeight243||0),
        p.z - Math.cos(yaw + roadYaw(p.z)) * forward - Math.sin(yaw+roadYaw(p.z))*offset
      );
      const target = this.driverTarget119??=new THREE.Vector3();target.set(
        eye.x - Math.sin(yaw + roadYaw(p.z)) * 22,
        height+surfaceHeight130(p)+(p.parkHeight243||0)-.06+(p.flyover130?-22*flyoverGrade130(p.z)*Math.cos(yaw+roadYaw(p.z)):0),
        eye.z - Math.cos(yaw + roadYaw(p.z)) * 22
      );
      cameraLimit193(eye,eye,this.traffic.list,hidden193,null,false);
      this.camPos.copy(eye);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(target);
      const fov=drivingFov134(80+clamp(Math.abs(p.speed),0,16)*.14,this.camera.aspect,this.cfg.mobile96,this.quality167,true);if(Math.abs(this.camera.fov-fov)>.04){this.camera.fov=fov;this.camera.updateProjectionMatrix();}
      if(this.cfg.mobile96){const fit=cockpitPose120(this.camera.aspect,fov,this.tier.id);this.cockpit.scale.setScalar(fit.scale);this.cockpit.position.set(0,fit.y,fit.z);}else{const fit=cockpitFit101(this.camera.aspect,false);this.cockpit.scale.set(fit.x,fit.y,fit.z);this.cockpit.position.set(0,fit.offset,0);}
      fitCabin218(this.cabin218,this.camera.aspect,fov);updateMirrors243(this.cabin218,p,this.traffic.list,this.elapsed,this.camera.aspect,this.world.night);
      this.shake = Math.max(0, this.shake - dt * 3);
      if (this.shake > 0) this.camera.position.y += Math.sin(this.elapsed*22)*this.shake*.016;
      return;
    }
    this.model.group.visible = true; this.model.driver.visible = !this.rest58;
    if (this.model.pivot) this.model.pivot.visible = true;
    if (this.model.windshield) this.model.windshield.visible = true;
    this.camWorldYaw225=chaseHeading225(this.camWorldYaw225,p.yaw+roadYaw(p.z),dt,snap);
    const back=chaseBack218;
    const worldX = roadCenterX(p.z) + p.x; const tx = worldX + Math.sin(this.camWorldYaw225) * back, tz = p.z + Math.cos(this.camWorldYaw225) * back;
    const ground=surfaceHeight130(p),height=chaseElevation218(worldX,p.z,ground,tx,tz,p.flyover130);
    // Maintain the exact chase radius while the yaw rotates. Damp only height,
    // never let a parked/nearby object drive the camera into the vehicle.
    this.camHeight218=snap||!Number.isFinite(this.camHeight218)?height:this.camHeight218+(height-this.camHeight218)*(1-Math.exp(-dt*6));
    this.camPos.set(tx,ground+this.camHeight218,tz);
    const anchor193=this.camAnchor193??=new THREE.Vector3();anchor193.set(worldX,1.5+ground,p.z);
    this.camera.position.copy(this.camPos);
    this.shake = Math.max(0, this.shake - dt * 2.5);
    if (this.shake > 0) {this.camera.position.x+=Math.sin(this.elapsed*19)*this.shake*.09;this.camera.position.y+=Math.cos(this.elapsed*23)*this.shake*.06;}
    if(!this.rest58)chaseOccluders218(anchor193,this.camera.position,this.traffic.list,this.world.walkStatic136,this.world.cameraOverhead218,hidden193);
    if(this.rest58){hidden193.length=0;this.camera.position.set(worldX-this.rest58.side*3.8,4.2,p.z+6.8);this.camera.lookAt((worldX+this.rest58.doorX)/2,1.1,(p.z+this.rest58.doorZ)/2);}else this.camera.lookAt(worldX - Math.sin(this.camWorldYaw225) * 7.5, 1.25+surfaceHeight130(p), p.z - Math.cos(this.camWorldYaw225) * 7.5);
    const fov = drivingFov134(62,this.camera.aspect,this.cfg.mobile96,this.quality167); if (Math.abs(this.camera.fov - fov) > 0.05) { this.camera.fov += (fov-this.camera.fov)*(snap?1:-Math.expm1(-dt*5)); this.camera.updateProjectionMatrix(); }
  }
  syncSound83(){const b=this.$('h-sound');if(!b)return;const v=this.data.settings.sound!==false;if(b.getAttribute?.("aria-pressed")!==String(!v))b.setAttribute?.("aria-pressed",String(!v));}
  updateSignalHUD127(){
    const box=this.$?.('h-signal89');if(!box)return;
    const sig=signalHUD89(this.p,this.traffic.signalClock||0);
    if(!sig){if(!box.hidden)box.hidden=true;this.signalHudKey127=null;return;}
    if(box.hidden)box.hidden=false;
    const distance=Math.round(sig.stopDistance??sig.distance),key=sig.phase+':'+sig.countdown+':'+distance;
    if(this.signalHudKey127===key)return;this.signalHudKey127=key;
    const label={red:'থামুন',amber:'সতর্ক',green:'চলুন'}[sig.phase];
    if(box.dataset.phase!==sig.phase)box.dataset.phase=sig.phase;
    const put=(id,value)=>{const el=this.$(id);if(el&&el.textContent!==value)el.textContent=value;};
    put('h-signal-count127',String(sig.countdown).padStart(2,'0')+'s');
    put('h-signal-phase127',label);
    put('h-signal-distance127',distance+'m');
    box.setAttribute?.('aria-label',label+' · '+sig.countdown+' seconds · '+distance+' meters');
  }
  // Cheap, frame-synchronous instrumentation. No map rebuild, layout
  // measurement or route calculation just to show a changed speed/boost.
  updateDriveReadout226(){
    const p=this.p,speed=this.refs.speed,turbo=this.$('h-turbo'),state=this.$('h-turbo-state');
    const kmh=String(Math.round(Math.abs(p.speed)*3.6));
    if(speed.textContent!==kmh)speed.textContent=kmh;
    const available=this.condition>=15&&turboAvailable({battery:this.battery,live:this.phase==='drive'&&!this.paused&&!this.dialogOpen&&!this.done&&!this.policeStop201,rough:!!shortcutRoughness(p,this.elapsed),speed:p.speed,brake:!!input.brake,reverse:!!input.rev});
    const key=Number(!!this.turboActive)+':'+Number(available)+':'+Number(this.battery<=10);
    if(key!==this.readout226){
      this.readout226=key;turbo.classList.toggle('boosting',!!this.turboActive);turbo.classList.toggle('unavailable',!available);
      turbo.setAttribute?.('aria-disabled',String(!available));speed.parentElement.classList.toggle('boosting',!!this.turboActive);
      state.textContent=this.turboActive?'BOOST':this.battery<=10?(isGas236(this.tier?.id)?'LOW GAS':'LOW CHARGE'):available?'HOLD':'WAIT';
    }
  }
  updateHud() {
    const fuel=fuelLabels236(this.tier?.id);
    const businessDay=business160(this.data),dayLabel='Day '+businessDay.day+' · '+Math.floor(businessDay.seconds/60)+'/60m',dayEl=this.$('h-business160');
    if(dayEl&&dayEl.textContent!==dayLabel)dayEl.textContent=dayLabel;
    this.syncSound83();
    const r = this.refs, p = this.p;
    if(this.cfg.mobile96){const moving=Math.abs(p.speed)>1.5;this.hudEl.classList.toggle("moving104",moving);if(moving&&this.hudEl.classList.contains("details-open103")){this.hudEl.classList.remove("details-open103");const b=this.$("h-details103");b.setAttribute("aria-expanded","false");b.textContent="＋ Stats";}}
    const canvas=this.$('h-nav'), g=canvas.getContext('2d');if(this.cfg.mobile96)g.setTransform(2,0,0,2,0,0);
    const dest=this.passengerRoute?(this.passengerRoute.target??destination54(null,this.passengerRoute.startZ-this.passengerRoute.meters,'main')):(!this.free?this.destination54:null);
    const destDistance=dest?(this.routeCache?.target===dest.z&&this.routeCache?.targetX===dest.x&&Number.isFinite(this.routeCache.route.cost)?routeProgress68(this.routeCache.world,p,this.routeCache.progress178).distance:Math.hypot(p.x-dest.x,p.z-dest.z)*1.4):null;
    const empty=this.free&&!this.passengerRoute;
    const low=chargerMode85({battery:this.battery,distance:destDistance,factor:this.stats.energyFactor,requested:!!this.chargeNav87})||(empty&&this.battery<20);
    const showCharge=low||this.battery<20;
    const restLots=this.restLots78(),workshopLots=this.workshopLots243();
    // Choose only actual, currently streamed pickup and food bays. Re-evaluate when streamed or used.
    const nearest=(lots)=>lots.reduce((best,l)=>{const d=Math.hypot(roadCenterX(l.z)+l.x-roadCenterX(p.z)-p.x,l.z-p.z);return !best||d<best.d?{...l,d}:best;},null);
    const foodCandidates=restLots.map(l=>({...l,x:l.bayX??l.side*7.75}));
    const food=(this.driverEnergy<30||this.finder110==='food')?(foodCandidates.find(l=>this.selected114?.kind==='food'&&l.z===this.selected114.z&&l.x===this.selected114.x)??nearest(foodCandidates)):null;
    const waiters=(empty||this.finder110==='passenger')?this.world.chunks.flatMap(c=>(c.waiters||[]).filter(w=>!w.used&&w.mesh.visible).map(w=>({ref:w,z:w.pickupZ243??(c.group.position.z+w.mesh.position.z),x:w.bay67??PICKUP_X}))):[];
    const previous=this.nextWaiter89;
    const passenger=empty?(waiters.find(w=>this.selected114?.kind==='passenger'&&w.ref===this.selected114.ref)??waiters.find(w=>w.ref===previous?.ref&&Math.abs(w.z-previous.z)<.1)??nearest(waiters)):null;
    this.nextWaiter89=passenger;
    const workshops=workshopLots.map(l=>({...l,x:l.bayX})),repair=empty&&this.finder110==='repair'?(workshops.find(l=>this.selected114?.kind==='repair'&&l.z===this.selected114.z&&l.x===this.selected114.x)??nearest(workshops)):null,repairRoute=!!repair&&!low;
    const foodRoute=empty&&!low&&!repairRoute&&!!food&&(this.finder110!=='passenger'||this.driverEnergy<30);
    const tourTarget=empty&&!low&&!repairRoute&&!foodRoute&&this.finder110!=='passenger'&&!this.selected114?this.explorer170?.target():null;
    const pickupRoute=empty&&!low&&!repairRoute&&!foodRoute&&!tourTarget&&!!passenger;
    // Lock the selected station while driving towards it; refresh after a real detour.
    if(showCharge&&(!this.charger68||Math.abs(p.z-this.charger68.z)>240||this.chargeRouteSite246(this.charger68.anchorZ??this.charger68.z)?.z!==this.charger68.z))this.charger68=nearestCharger68(p,(a,b)=>trafficCost(this.traffic.list,a,b),z=>this.chargeRouteSite246(z));
    if(!showCharge)this.charger68=null;
    const chargeAnchor=(this.chargeNav87&&this.selected114?.kind==='charge'?this.selected114.z:null)??this.charger68?.anchorZ??stationAt(p.z),chargeSite=this.chargeLots246().find(s=>s.anchorZ246===chargeAnchor||s.z===chargeAnchor)??(this.charger68?{z:this.charger68.z,bayX:this.chargeRouteSite246(this.charger68.anchorZ)?.x}:null),chargeTarget=chargeSite?.z??chargeAnchor,target=low?chargeTarget:repairRoute?repair.z:foodRoute?food.z:pickupRoute?passenger.z:tourTarget?tourTarget.z:dest?.z??null,targetX=low?(chargeSite?.bayX??-9.55):repairRoute?repair.x:foodRoute?food.x:pickupRoute?passenger.x:tourTarget?tourTarget.x:dest?.x??-7.15;
    const pinColor=low?"#b88600":repairRoute?"#137d8e":foodRoute?"#c66212":pickupRoute?"#16803d":tourTarget?"#2c6dd2":"#df3838";
    let routeProgress=null,mapEta180=null;
    if(target!==null){
      const oldProgress=this.routeCache&&Number.isFinite(this.routeCache.route.cost)?routeProgress68(this.routeCache.world,p,this.routeCache.progress178):null;
      if(reroute87(this.routeCache,p,target,targetX,this.elapsed,oldProgress)){
       const route=laneRoute211(p,target,(a,b)=>trafficCost(this.traffic.list,a,b),targetX);
       const world=route.world??routeWorld(route.path);this.routeCache={route,target,targetX,world,progress178:prepareRoute178(world),guide178:prepareGuidance178(route.path),t:this.elapsed,z:p.z,x:p.x,laneKey211:laneKey211(p)};
       routeProgress=Number.isFinite(route.cost)?routeProgress68(world,p,this.routeCache.progress178):null;
       if(!low&&Number.isFinite(route.distance)&&(this.routeInitialTarget65!==target||!this.routeInitial65)){this.routeInitial65=route.distance;this.routeInitialTarget65=target;}
      }else routeProgress=oldProgress;
    }else{this.routeCache=null;this.routeInitial65=null;}
    this.remaining68=routeProgress?.distance??null;
    const frame=navigationFrame(p,target,targetX,this.routeCache?.world,this.localMap68),project=frame.project;
    const span=85/frame.scale,step=Math.max(2,span/(this.cfg.mobile96&&this.world.renderScale81<.84?65:110));
    g.clearRect(0,0,150,150);g.fillStyle=mapInk140.background;g.fillRect(0,0,150,150);
    g.fillStyle='rgba(108,125,119,.30)';
    for(const b of this.world.urbanBackdrop196?.parcels212??[]){
     if(Math.abs(b.z-p.z)>span+22||Math.abs(b.x-(roadCenterX(p.z)+p.x))>span+22||b.height<=0)continue;
     const a=project(b.x-b.depth/2,b.z-b.width/2),c=project(b.x+b.depth/2,b.z+b.width/2);
     g.fillRect(Math.min(a.x,c.x),Math.min(a.y,c.y),Math.abs(c.x-a.x),Math.abs(c.y-a.y));
    }
    // Offline map uses actual simulated geometry, not GPS tiles or fake routes.
    const stroke=(points,width,color)=>{if(!points.length)return;g.beginPath();points.forEach((v,i)=>{const q=project(v.x,v.z);i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y);});g.lineCap='round';g.lineJoin='round';g.strokeStyle=color;g.lineWidth=width;g.stroke();};
    const road=(points,width)=>{stroke(points,width+1.5,mapInk140.roadBorder);stroke(points,width,mapInk140.road);};
    for(const [offset,width] of [[()=>0,MAIN_HALF*2],[()=>BYPASS_X,BYPASS_HALF*2],[localX65,localHalf65*2]]){
      const pts=[];for(let z=p.z-span;z<=p.z+span;z+=step)pts.push({x:roadCenterX(z)+offset(z),z});
      road(pts,Math.max(2,width*frame.scale));
    }
    for(const z of shortcutCenters(p.z-span,p.z+span))road([{x:roadCenterX(z)+localX65(z),z},{x:roadCenterX(z),z}],Math.max(1.5,SHORTCUT_HALF*2*frame.scale));
    for(const a of diagonalSites79(p.z-span,p.z+span)){const points=[];for(let i=0;i<=8;i++){const t=i/8,z=a.start+(a.end-a.start)*t;points.push({x:roadCenterX(z)+diagonalAt79(z).x,z});}road(points,Math.max(1.5,DIAGONAL_HALF*2*frame.scale));}
    for(let z=junctionAt(p.z-span).z;z<p.z+span;z+=180){const j=junctionAt(z);road([{x:roadCenterX(z)+(localJunction65(z)?localX65(z):BYPASS_X),z},{x:roadCenterX(z)+(j.four?29:0),z}],Math.max(2,JUNCTION_HALF*2*frame.scale));}
    for(let z=roundZ(p.z-span);z<p.z+span;z+=180){const pts=[];for(let i=0;i<=24;i++){const a=i*Math.PI/12,zz=z+ROUND_LANE*Math.sin(a);pts.push({x:roadCenterX(zz)+BYPASS_X+ROUND_LANE*Math.cos(a),z:zz});}road(pts,Math.max(1.5,(ROUND_RADIUS-ROUND_ISLAND)*frame.scale));const q=project(roadCenterX(z)+BYPASS_X,z);g.fillStyle='#9fbf99';g.beginPath();g.arc(q.x,q.y,Math.max(1,ROUND_ISLAND*frame.scale),0,Math.PI*2);g.fill();}
    for(const FLYOVER130 of FLYOVERS136)if(p.z+span>=FLYOVER130.lo&&p.z-span<=FLYOVER130.hi){
      const pts=[];for(let z=FLYOVER130.lo;z<=FLYOVER130.hi;z+=3)pts.push({x:roadCenterX(z)+FLYOVER130.x,z});
      stroke(pts,Math.max(4,(FLYOVER130.half*2+1.3)*frame.scale),'#fff');stroke(pts,Math.max(2.5,FLYOVER130.half*2*frame.scale),'#3165b4');
      for(const z of [FLYOVER130.lo,FLYOVER130.hi]){const q=project(roadCenterX(z)+FLYOVER130.x,z);if(q.y>12&&q.y<118&&q.x>7&&q.x<143){g.fillStyle='#3165b4';g.strokeStyle='#fff';g.lineWidth=1.4;g.beginPath();g.arc(q.x,q.y,5.1,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#fff';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('F',q.x,q.y+2.8);g.textAlign='start';}}
    }
    if(target!==null){
      const {route,world}=this.routeCache;
      const remaining=thinRoute68(routeProgress?.remaining??[],frame.scale);
      stroke(remaining,5.6,'#fff');stroke(remaining,3.8,low?'#b88600':repairRoute?'#137d8e':foodRoute?'#c66212':tourTarget?'#2c6dd2':'#18954b');routeArrows211(g,remaining,project);
      const q=project(roadCenterX(target)+targetX,target),pin=mapPin180(q.x,q.y),x=pin.x,y=pin.y;
      g.fillStyle=pinColor;g.strokeStyle='#fff';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y+5);g.bezierCurveTo(x-4,y-1,x-7,y-3,x-7,y-8);g.arc(x,y-8,7,Math.PI,0);g.bezierCurveTo(x+7,y-3,x+4,y-1,x,y+5);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x,y-8,2.5,0,7);g.fill();
      const guide=guidance71(route.path,p,routeProgress,route.distance,this.routeCache.guide178),eta=routeProgress?routeEta87(routeProgress.distance,Math.max(routeProgress.distance,route.cost-(route.distance-routeProgress.distance))):null;g.fillStyle='#213d36';g.font='bold 10px sans-serif';g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2.2;
      if(guide){const label=(guide.side==='Left'?'←':guide.side==='Right'?'→':'STOP')+' '+Math.round(guide.distance)+'m';g.strokeText?.(label,5,25);g.fillText(label,5,25);}
      mapEta180=eta;if(pin.off){g.save();g.translate(x,y+3);g.rotate(pin.angle);g.fillStyle=pinColor;g.beginPath();g.moveTo(0,-7);g.lineTo(-4,5);g.lineTo(4,5);g.closePath();g.fill();g.restore();}
    }
    const servicePin=(z,x,color,label)=>{const q=project(roadCenterX(z)+x,z),pin=mapPin180(q.x,q.y);g.fillStyle=color;g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(pin.x,pin.y,7,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#fff';g.font='bold 10px sans-serif';g.fillText(label==='C'&&isGas236(this.tier?.id)?'G':label,pin.x-4,pin.y+3);};
    for(const [id,active] of [['h-food110',this.finder110==='food'||foodRoute],['h-pass110',this.finder110==='passenger'||pickupRoute],['h-service243',repairRoute||this.finder110==='repair']])this.$(id)?.setAttribute?.('aria-pressed',String(active));
    this.$('h-charge-nav87')?.setAttribute?.('aria-pressed',String(low));
    this.mapPins114=[];
    const visiblePin=(z,x,color,label,ref)=>{const q=project(roadCenterX(z)+x,z);if(q.x>11&&q.x<139&&q.y>20&&q.y<118){servicePin(z,x,color,label);this.mapPins114.push({z,x,px:q.x,py:q.y,kind:label==='C'?'charge':label==='F'?'food':label==='R'?'repair':'passenger',ref});}};
    if(this.chargeNav87||low)for(const z of stationsNear(p.z,Math.min(span,1200)))if(z!==chargeAnchor){const s=this.chargeRouteSite246(z);if(s)visiblePin(s.z,s.x,'#b88600','C');}
    if(this.finder110==='food'||foodRoute)for(const l of restLots)if(!foodRoute||l.z!==food?.z)visiblePin(l.z,l.bayX??l.side*7.75,'#c66212','F');
    if(this.finder110==='repair')for(const l of workshopLots)visiblePin(l.z,l.bayX,'#137d8e','R');
    if(this.finder110==='passenger'||pickupRoute)for(const w of waiters)if(w.ref!==passenger?.ref||!pickupRoute)visiblePin(w.z,w.x,'#16803d','P',w.ref);
    if(showCharge&&!low)servicePin(chargeTarget,-9.55,'#b88600',isGas236(this.tier?.id)?'G':'⚡');
    if(food&&!foodRoute)servicePin(food.z,food.x,'#c66212','F');
    if(low&&dest)servicePin(dest.z,dest.x,'#df3838','D');
    if(low||repairRoute||foodRoute||pickupRoute){const q=project(roadCenterX(target)+targetX,target),pin=mapPin180(q.x,q.y);g.fillStyle='#fff';g.font='bold 9px sans-serif';g.fillText(low?(isGas236(this.tier?.id)?'G':'⚡'):repairRoute?'R':foodRoute?'F':'P',pin.x-3,pin.y-5);}
    const energy=Math.round(this.driverEnergy);this.$('h-driver-energy').textContent=energy+'%';this.$('h-driver-energy-fill').style.width=energy+'%';this.$('h-driver-energy-chip').classList.toggle('warn',energy<25);
    const restLot=this.nearestRest58(restLots),canRest=this.free&&!this.passengerRoute&&!this.dialogOpen&&this.phase==='drive'&&!this.paused;
    this.foodStops78?.update(p,restLots,canRest&&this.driverEnergy<99.99);
    const workshop=nearbyFood78(p,workshopLots)[0],service=canRest&&this.condition<99.99,ready=service&&this.readyService243(p,workshop,'repair');
    this.workshopMarkers80?.update(p,workshopLots,service||!!this.repair80);

    const q25=repairQuote80(this.condition,this.data.wallet,25),q100=repairQuote80(this.condition,this.data.wallet,100);
    for(const [id,q] of [['h-repair-25',q25],['h-repair-full',q100]]){const b=this.$(id);b.hidden=true;b.disabled=!q;b.textContent=(id.endsWith('25')?'🔧 +25%':'🔧 Full')+(q?' · ৳'+q.cost:' · Cash low');}
    this.$('h-repair-cancel').hidden=!this.repair80;
    this.$('h-repair-status').textContent=this.repair80?'🔧 মেরামত চলছে · '+Math.ceil(Math.max(0,this.repair80.seconds-this.repair80.t))+'s':service&&workshop&&(!this.cfg.mobile96||ready||foodDistance78(p,workshop)<12&&Math.abs(p.speed)<1)?'🔧 Workshop · '+Math.round(foodDistance78(p,workshop))+'m':'';

    this.$('h-break').hidden=true;this.$('h-break-cancel').hidden=!this.rest58||this.rest58.paid||this.rest58.cancelled;
    const restStatus=this.$('h-break-status');
    restStatus.textContent=this.rest58?({enter:'🚶 দোকানে যাচ্ছেন',eat:'🍽 খাবার বিরতি · '+Math.ceil(Math.max(0,this.rest58.walk+this.rest58.seconds-this.rest58.t))+'s',return:'🚶 রিকশায় ফিরছেন',done:'বিরতি শেষ'}[this.rest58.stage]??'বিশ্রাম'):canRest&&restLot&&(!this.cfg.mobile96||restReady58(p,restLot)||this.driverEnergy<25&&foodDistance78(p,restLot)<15)?'🍴 '+restLot.name+' · '+Math.round(foodDistance78(p,restLot))+'m · '+(energy>=100?'Energy full':'কমলা মার্কে থামুন'):energy<25?(this.free?'⚠ Driver tired · slow down & take a break':'⚠ Driver tired · rest in Free Ride after trip'):'';

    g.save();g.translate(75,75);g.rotate(-(p.yaw+roadYaw(p.z)));g.fillStyle='#2384f5';g.beginPath();g.moveTo(0,-10);g.lineTo(-7,7);g.lineTo(0,4);g.lineTo(7,7);g.closePath();g.strokeStyle='#fff';g.lineWidth=1.7;g.fill();g.stroke();g.restore();g.fillStyle='#2c4240';g.font='10px sans-serif';g.fillText('N ↑',5,12);
    const lane=laneHint211(p),normalHint=target!==null&&!routeProgress?{kind:'straight',text:'ROUTE RECALCULATING'}:routeHint170(routeProgress?.remaining,p,routeProgress?.distance);
    const hint170=lane?.wrong?{kind:'reverse',text:'⚠ WRONG LANE · SAFE TURN'}:normalHint?.kind==='reverse'?{...normalHint,text:'↶ SAFE U-TURN'}:normalHint??(lane?{kind:'straight',text:'↑ KEEP LEFT'}:null);
    mapFooter180(g,routeProgress?.distance,mapEta180,hint170,this.localMap68);
    // Dim only the left HUD if a traffic signal projects into that occupied area.
    const hudRect=this.hudEl.getBoundingClientRect?.(),leftRects=[this.$('h-instruments'),this.hudEl.querySelector('.drive-stats59')].filter(e=>e&&!e.hidden&&e.getBoundingClientRect).map(e=>e.getBoundingClientRect());
    this.camera.updateMatrixWorld();const signalNear=!!hudRect&&(this.junctionSignals59||[]).some(({group})=>{
      if(!group.visible)return false;const v=new THREE.Vector3(group.position.x,3.5,group.position.z).project(this.camera);
      if(v.z<-1||v.z>1)return false;const x=hudRect.left+(v.x+1)*hudRect.width/2,y=hudRect.top+(1-v.y)*hudRect.height/2;
      return leftRects.some(r=>x>=r.left-13&&x<=r.right+13&&y>=r.top-13&&y<=r.bottom+13);
    });this.hudEl.classList.toggle('signal-clear65',signalNear);
    if(this.cockpit.visible)drawDashboard41(this.cockpit,Math.round(Math.abs(p.speed)*3.6),this.battery,this.signal,!!this.signal&&Math.floor(this.elapsed*3)%2===0,p.speed<0?'R':'D');
    this.$('h-park-cancel243').hidden=!this.pendingService244&&!this.exitParking246&&(!this.parking243||!!this.parking243.cancelled);
    this.$('h-charge').hidden=true;this.$('h-charge-25').hidden=true;
    this.updateServiceOffer244();
    this.$('h-uturn').hidden=!(this.phase==='drive'&&!p.parked243&&!this.dialogOpen&&Math.abs(p.z-junctionAt(p.z).z)<3&&Math.abs(p.speed)<1&&Math.abs(p.x)>1&&Math.abs(p.x)<=MAIN_LIMIT);
    this.$('h-charge-status').textContent=this.charge?fuel.icon+' '+fuel.ongoing+' '+Math.round(this.battery)+'% · '+Math.ceil(Math.max(0,this.charge.seconds-this.charge.t))+'s':showCharge?fuel.icon+' '+fuel.station+' · '+Math.round(low?(this.remaining68??Math.abs(p.z-chargeTarget)):Math.abs(p.z-chargeTarget))+' m route': '';
    const advanced193=this.$('h-advanced'),condition193=Math.round(this.condition);advanced193.textContent=`${this.weather.name} · Condition ${condition193}%`;advanced193.classList.toggle('critical193',condition193<=15);this.$('h-rear193').hidden=!this.traffic.list.some(e=>e.type==='veh'&&e.dir<0&&e.z>p.z&&e.z-p.z<12&&Math.abs(e.x-p.x)<1.5&&Math.abs(surfaceHeight130(e)-surfaceHeight130(p))<2.6); this.$("h-rain").classList.toggle("active", !!this.weather.rain);
    this.$("h-cash").textContent=cashLabel(this.data.wallet);
    const debtEl=this.$('h-debt89'),debt=totalDebt89(this.data);if(debtEl){debtEl.hidden=debt<=0;debtEl.textContent='বকেয়া ৳'+debt+' · আয় থেকে কিস্তি';}
    this.updateSignalHUD127();
    const rep=this.$('h-rep'); if(rep)rep.textContent=this.data.stats.reputation??75;

    this.updateDriveReadout226();
    this.$('h-batt-fill').style.width=Math.max(0,Math.min(100,this.battery))+'%';
    if (r.score) r.score.textContent = this.score;
    const receiptEl=this.$('h-receipt');
    if(receiptEl){const a=this.receipt;receiptEl.hidden=!(a&&this.elapsed<a.until);if(a)receiptEl.textContent=`ভাড়া ৳${a.fare} + টিপস ৳${a.tip} + বোনাস ৳${a.bonus??0} · ${"★".repeat(a.rating??0)} · মোট ৳${a.total}${a.deduction?' · বকেয়া −৳'+a.deduction+' · হাতে ৳'+a.net:''}${a.feedback205?' · '+a.feedback205:''}`;}
    const reactionEl=this.$('h-reaction');
    if(reactionEl){reactionEl.textContent=this.model.passenger.visible && this.elapsed<(this.reactionCaptionUntil??0)?this.reactionCaption:'';reactionEl.hidden=!reactionEl.textContent;}
    r.time.textContent = this.limit ? fmtTime(this.limit - this.elapsed) : fmtTime(this.elapsed);
    const area=this.areaTrip56&&areaProgress56(this.areaTrip56.route,this.areaTrip56.start,this.areaTrip56.target,p.z);
    const place110=this.free?(locationAt163(p.z)??this.origin):(area?.current??this.origin);this.traffic.routeArea153=place110.id;this.traffic.rhythm188=cityRhythm188(p.z,this.tod);const rhythmEl=this.$('h-rhythm188');if(rhythmEl)rhythmEl.textContent=this.traffic.rhythm188.label;const requestEl=this.$('h-request187');if(requestEl){const pr=profile187(this.passengerRoute?.profile187);requestEl.hidden=!pr;const ride=this.passengerRoute,feedback=ride?serviceFeedback205({sat:ride.sat,collisions:Math.max(0,this.collisions-ride.startCollisions),violations:Math.max(0,(this.violations||0)-(ride.startViolations??0)),elapsed:ride.elapsed,expected:ride.expected,profile:ride.profile187,condition:this.condition}):null;const label=pr?pr.label+' · '+Math.round(ride.sat)+'% · '+feedback.status+(ride.regular?' ★':''):'';if(requestEl.textContent!==label)requestEl.textContent=label;}
    if(this.areaId110!==place110.id){this.areaId110=place110.id;this.areaUntil110=this.elapsed+3;}
    const entry110=this.elapsed<(this.areaUntil110??0),areaEl110=this.$('h-area');
    areaEl110.textContent=(entry110?'📍 ':'Crossing: ')+banglaName(place110);areaEl110.classList.toggle('entry110',entry110);
    const bridgeHud=this.$('h-flyover133'),dir=-Math.sign(Math.cos(p.yaw||0))*(p.speed<-.1?-1:1),bridge=p.flyover130?flyoverAt136(p.z):nextPortal136(p.z,dir),portal=bridge?flyoverPortal130(dir,bridge):Infinity,approach=bridge?(portal-p.z)*dir:Infinity;
    if(bridgeHud){const hint=p.flyover130?'FLYOVER · '+surfaceHeight130(p).toFixed(1)+'m · Exit '+Math.round(Math.abs(flyoverExit130(dir,bridge??FLYOVER130)-p.z))+'m':approach>=-4&&approach<80&&Math.abs(p.x-(bridge?.x??0))<12?'FLYOVER '+Math.round(Math.max(0,approach))+'m · '+((Math.abs(p.x)<2.5)?'↑':p.x>0?(dir<0?'←':'→'):(dir<0?'→':'←')):'';bridgeHud.hidden=!hint;bridgeHud.textContent=hint;}
    if (this.free) { r.batt.textContent=Math.round(this.battery)+"%";r.batt.parentElement.classList.toggle("warn",this.battery<15); if (this.passengerRoute) { const left = this.remaining68??(low?Math.hypot(p.x-targetX,p.z-chargeTarget):destinationDistance54(p,dest)); r.rem.textContent = Math.round(left) + ' m'; r.near.textContent = low?`${fuel.icon} ${fuel.stationBn} · ${Math.round(left)}m · যাত্রা পরে চালিয়ে যান`:this.cfg.mobile96?`${this.passengerRoute.destination.name} · ${Math.round(left)}m · ${left<40?'লাল মার্কে থামুন':'৳'+this.passengerRoute.fare}`:`এলাকা: ${area?.current?.name??this.origin.name} · গন্তব্য: ${this.passengerRoute.destination.name} · ${dest.label} • ${Math.round(left)}m • ${left<40?'ব্রেক করে লাল মার্ক স্পর্শ করুন':'ভাড়া ৳'+this.passengerRoute.fare}`; } else { r.rem.textContent = Math.round(this.remaining68??Math.abs(p.z-(this.freeAreaAnchor59??0))) + ' m'; if (this.msgT <= 0) r.near.textContent = low?fuel.icon+' '+fuel.stationBn+'ের হলুদ পথ ধরুন':repairRoute?'🔧 মেরামতের দোকান · নীল পথ ধরুন':foodRoute?'🍴 খাবারের দোকান · কমলা পথ ধরুন':tourTarget?`◈ ${tourTarget.index+1}/${tourTarget.total} · ${tourTarget.place.name} · ${Math.round(this.remaining68??Math.abs(p.z-tourTarget.z))}m`:pickupRoute?(this.cfg.mobile96?'👤 যাত্রী · সবুজ পথ ধরুন':'👤 পরবর্তী যাত্রী · সবুজ পথ অনুসরণ করুন'):(this.cfg.mobile96?"যাত্রী খুঁজুন":`Free roam · শুরু: ${this.origin.name} • যাত্রী খুঁজুন`); } return; }
    r.batt.textContent = Math.round(this.battery) + '%'; r.sat.textContent = this.cfg.cargo142?(this.collisions||this.violations?'Failed':'Safe'):Math.round(this.sat) + '%'; r.fare.textContent = this.cfg.quick142?this.cfg.reward:(this.cfg.fare || this.cfg.reward || 0);
    const rem = this.remaining68??(low?Math.hypot(p.x-targetX,p.z-chargeTarget):destinationDistance54(p,dest)); r.rem.textContent = Math.round(rem) + ' m';
    const prog = low?(this.rideProgress71??0):clamp(1-rem/Math.max(this.L,this.routeInitial65??this.L),0,1);if(!low)this.rideProgress71=prog; r.prog.style.width = prog * 100 + '%';
    const near=area?.current??this.cfg.pickup;
    r.near.textContent = low?`${fuel.icon} ${fuel.station} · ${Math.round(rem)}m · Resume ride after service`:this.phase === 'boarding' ? 'Passenger boarding…' : (this.wrongSide ? '⚠ Oncoming lanes! Keep left' : `Route: ${dest.label} · ${near.name}${area?.next?` → ${area.next.name}`:""}${rem < 80 ? ' — Brake and touch the red zone' : ''}`);
    r.batt.parentElement.classList.toggle('warn', this.battery < 15); r.sat.parentElement.classList.toggle('warn',this.cfg.cargo142?!!(this.collisions||this.violations):this.sat<50);
  }
  stepFreeArea78(){
    if(!this.free||this.passengerRoute||this.dialogOpen||this.phase!=='drive'||this.paused)return;
    const p=this.p;
    const id=stableDistrict170(this.origin.id,p.z);
    if(id===this.origin.id)return;
    const next=LOCATIONS.find(l=>l.id===id);if(!next)return;
    const dir=p.z>=this.freeAreaAnchor59?1:-1;this.origin=next;this.traffic.routeArea153=next.id;this.freeAreaAnchor59=p.z;
    const district=district54(next.id);if(next.id==='shyamoli')this.world.setShyamoli(p.z,dir);else this.world.setDistricts54(makeShyamoliLayout(p.z,dir,district,{flyover130:true}));
    this.world.setParliament(next.id==='sangsad-bhaban'?p.z+dir*45:null);
  }
  restLots78(){return this.world.serviceRegistry246.list('food');}
  chargeLots246(){return this.world.serviceRegistry246.list('charge');}
  chargeRouteSite246(z){
    const registry=this.world.serviceRegistry246,site=registry.fixed.get(bayKey246('charge',curbSite243(z,-9,-1)));
    if(site)return {z:site.z,x:site.bayX,anchorZ:z};
    return registry.unavailable.has(bayKey246('charge',curbSite243(z,-9,-1)))?null:{z,x:-9.55,anchorZ:z};
  }
  nearestCharge246(){return this.p.parked243?.kind==='charge'?this.p.parked243.lot:nearbyFood78(this.p,this.chargeLots246())[0]??null;}
  nearestRest58(lots=this.restLots78()){return nearbyFood78(this.p,lots)[0]??null;
  }
  serviceLevel244(kind){return kind==='food'?this.driverEnergy:kind==='repair'?this.condition:this.battery;}
  serviceTitle244(kind){return kind==='food'?'🍴 খাবার / Food':kind==='repair'?'🔧 মেরামত / Workshop':fuelLabels236(this.tier?.id).icon+' '+fuelLabels236(this.tier?.id).action;}
  serviceSites244(){
    const empty=this.free&&!this.passengerRoute;
    return [['food',empty?this.foodStops78?.activeLots227??[]:[]],['repair',empty?this.workshopMarkers80?.activeLots227??[]:[]],['charge',this.chargeLots246()]];
  }
  scanServices244(previous){
    if(this.paused||this.p.flyover130||previous?.flyover130)return false;
    const p=this.p,latches=this.serviceContacts244??=new Map(),contacts=[];
    for(const [key,{kind,lot}] of latches)if(!contact244(p,previous,lot,kind))latches.delete(key);
    for(const [kind,lots] of this.serviceSites244())for(const lot of lots){
      const key=siteKey244(kind,lot),policy=servicePolicy244(this.serviceLevel244(kind));
      if(policy!=='none'&&!latches.has(key)&&contact244(p,previous,lot,kind))contacts.push({kind,lot,key,policy});
    }
    if(!contacts.length)return false;
    contacts.sort((a,b)=>(a.policy==='auto'?0:1)-(b.policy==='auto'?0:1)||foodDistance78(p,a.lot)-foodDistance78(p,b.lot));
    const hit=contacts[0];latches.set(hit.key,hit);
    this.serviceOffer244={...hit,expires:this.elapsed+9};
    if(hit.policy==='auto')return this.openServiceMenu244(hit.kind,hit.lot);
    this.updateServiceOffer244();return false;
  }
  scanFood227(previous){return this.scanServices244(previous);}
  updateServiceOffer244(){
    const button=this.$('h-service-offer244');if(!button)return;
    const parked=this.p.parked243,o=this.serviceOffer244,offer=parked?{kind:parked.kind,lot:parked.lot}:o;
    const eligible=offer&&this.phase==='drive'&&!this.dialogOpen&&!this.p.flyover130&&!this.paused&&!this.completion246&&(parked||(this.elapsed<=offer.expires&&foodDistance78(this.p,offer.lot)<=13&&fixedParking246(this.p,offer.lot,this.world.walkStatic136)))&&servicePolicy244(this.serviceLevel244(offer.kind))!=='none'&&(offer.kind==='charge'||this.free&&!this.passengerRoute);
    button.hidden=!eligible;if(eligible){button.textContent=this.serviceTitle244(offer.kind)+' ›';this.visibleServiceOffer244=offer;}else this.visibleServiceOffer244=null;
    if(o&&(this.elapsed>o.expires||foodDistance78(this.p,o.lot)>13))this.serviceOffer244=null;
  }
  chooseService244(){const o=this.visibleServiceOffer244;if(!o||this.$('h-service-offer244').hidden)return false;return this.openServiceMenu244(o.kind,o.lot);}
  openServiceMenu244(kind,lot){
    if(this.phase!=='drive'||this.dialogOpen||this.paused||this.p.flyover130||!lot)return false;
    this.clearComplete246();this.phase='servicemenu244';this.p.speed=0;releaseAll();this.torque50=0;this.turboActive=false;audio.stopCall();audio.setTurboMusic(false);this.serviceMenu244={kind,lot};this.renderServiceMenu244();this.updateServiceOffer244();return true;
  }
  renderServiceMenu244(note=''){
    const m=this.serviceMenu244;if(!m)return;
    const {kind,lot}=m,level=this.serviceLevel244(kind),options=[];
    if(kind==='food')for(const item of REST_MENU58.filter(x=>x.kinds.includes(lot.kind))){
      const q=foodQuote89(this.data,item.id,this.driverEnergy,lot.kind);options.push({id:item.id,label:item.name,detail:'৳'+item.cost+' · +'+Math.min(item.gain,Math.floor(100-level))+'% · '+item.seconds+'s',value:item.id,ok:!!q});
    }else if(kind==='repair')for(const gain of [25,100]){
      const q=repairQuote80(this.condition,this.data.wallet,gain);options.push({id:gain,label:gain===100?'Full repair':'Repair +25%',detail:q?'৳'+q.cost+' · +'+Math.round(q.gain)+'%':'Cash low',value:gain,ok:!!q});
    }else for(const target of [Math.min(100,this.battery+25),100]){
      const q=chargeQuote89(this.data,this.battery,target);if(options.some(x=>x.value===target))continue;options.push({id:options.length,label:target===100?fuelLabels236(this.tier?.id).action+' to full':'+25%',detail:'৳'+q.cost+' · +'+Math.round(q.gain)+'%',value:target,ok:!!q.gain});
    }
    this.hudEl.querySelector('#service-menu244')?.remove();
    const panel=document.createElement('div');panel.id='service-menu244';panel.className='ride-dialog driver-break58';
    panel.innerHTML='<div class="ride-dialog-card"><div class="ride-dialog-title">'+esc(this.serviceTitle244(kind))+'</div><p>'+esc(lot.name??'Roadside station')+' · '+Math.round(level)+'% · Cash '+cashLabel(this.data.wallet)+'</p><p>সম্মতি দিলে গাড়ি নির্ধারিত পার্কিংয়ে যাবে।</p>'+ (note?'<p class="trip-estimate85 warn">'+esc(note)+'</p>':'')+options.map((o,i)=>'<button class="rest-item58" id="service-choice244-'+i+'" '+(o.ok?'':'disabled')+'><b>'+esc(o.label)+'</b><span>'+esc(o.detail)+'</span></button>').join('')+'<button class="ride-dialog-btn secondary" id="service-cancel244">পরে / Later</button></div>';
    this.hudEl.appendChild(panel);options.forEach((o,i)=>panel.querySelector('#service-choice244-'+i).onclick=()=>this.acceptService244(o.value));panel.querySelector('#service-cancel244').onclick=()=>this.closeServiceMenu244();
  }
  closeServiceMenu244(){this.hudEl.querySelector('#service-menu244')?.remove();this.serviceMenu244=null;this.serviceOffer244=null;if(this.phase==='servicemenu244')this.phase='drive';releaseAll();this.updateServiceOffer244();}
  acceptService244(value){
    const m=this.serviceMenu244;if(!m||this.phase!=='servicemenu244')return false;
    const {kind,lot}=m;
    const action=()=>{if(kind==='food'){this.phase='restmenu58';this.restLot58=lot;if(!this.startRest58(value)){this.phase='drive';this.restLot58=null;}}else if(kind==='repair')this.startRepair80(value,lot);else this.startCharge(value);};
    // The dialogue must precede parking. Payment/action starts only after the
    // existing checked parking animation has reached the bay.
    this.closeServiceMenu244();
    if(this.p.parked243?.kind===kind){action();return true;}
    if(this.beginParking243(lot,kind,action))return true;
    // A moving queue may temporarily block the manoeuvre. Wait and retry
    // automatically, with a cancel action and no deductions before parking.
    if(Math.cos(this.p.yaw||0)*lot.side<=-.45&&fixedParking246(this.p,lot,this.world.walkStatic136)){
      this.pendingService244={kind,lot,action,deadline:this.elapsed+12,next:this.elapsed+.4};this.phase='parkingwait244';this.p.speed=0;this.msg('Parking · waiting for a safe gap',1600);return true;
    }
    this.openServiceMenu244(kind,lot);this.renderServiceMenu244('Parking space unavailable from this approach. Reposition and try again.');return false;
  }
  tickPendingService244(){
    const pending=this.pendingService244;if(!pending||this.elapsed<pending.next)return;
    this.phase='drive';if(this.beginParking243(pending.lot,pending.kind,pending.action)){this.pendingService244=null;return;}
    if(this.elapsed>=pending.deadline){this.pendingService244=null;this.openServiceMenu244(pending.kind,pending.lot);this.renderServiceMenu244('Parking still busy. Retry or return to the road.');return;}
    pending.next=this.elapsed+.5;this.phase='parkingwait244';this.p.speed=0;
  }
  // The player makes a short, checked manoeuvre to a real roadside bay.
  beginParking243(site,kind,action,ignored=null){
    const p=this.p;if(p.flyover130||this.parking243||p.parked243||this.phase!=='drive'||this.dialogOpen||this.policeStop201||this.paused||Math.cos(p.yaw||0)*site.side>-.45)return false;
    const bay=fixedParking246(p,site,this.world.walkStatic136);if(!bay){if(this.msgT<=0)this.msg('Parking space blocked · try another stop',1700);return false;}
    const to={x:bay.parkX,z:bay.z,yaw:bayHeading246(bay,bay.z),parkHeight243:0};
    const people=this.world.nearbyPedestrians97?.(p,this.signalOfficers227,22)??[];
    if(!parkingClear246(p,to,this.traffic.list,people,false,ignored)){if(this.msgT<=0)this.msg('Parking · wait for clear space',1300);return false;}
    this.parking243={from:{...p},to,site:bay,kind,action,ignored,t:0,duration:Math.max(1.4,Math.hypot(to.x-p.x,to.z-p.z)/2.6),exit:false};p.parked243={kind,site:bay,lot:site};p.speed=0;this.phase='parking243';releaseAll();this.torque50=0;this.steer=resetSteering223(this.steering171);this.turboActive=false;audio.setTurboMusic(false);
    return true;
  }
  serviceComplete246(kind){
    if(!this.p.parked243)return;
    this.p.parked243.completed246=true;
    const bn=this.data.settings?.language==='bn',title=bn?({food:'খাবার বিরতি সম্পন্ন',repair:'মেরামত সম্পন্ন',charge:'রিফিল সম্পন্ন'}[kind]):({food:'MEAL COMPLETED',repair:'SERVICE COMPLETED',charge:isGas236(this.tier?.id)?'REFUELLING COMPLETED':'CHARGING COMPLETED'}[kind]);
    this.hudEl.querySelector('#service-complete246')?.remove();
    const n=document.createElement('div');n.id='service-complete246';n.className='service-complete246';n.setAttribute?.('role','status');n.innerHTML='<b>✓ '+esc(title)+'</b><span>'+esc(bn?'এখন যেতে পারেন।':'You can go now!')+'</span><button type="button">'+esc(bn?'নিরাপদে রাস্তায় ফিরুন':'Return to road')+'</button>';
    this.hudEl.appendChild(n);n.querySelector('button').onclick=()=>{this.exitParking246=true;n.querySelector('button').disabled=true;n.querySelector('button').textContent=bn?'নিরাপদ ফাঁকের অপেক্ষায়…':'Waiting for safe gap…';};
    this.completion246=n;
  }
  clearComplete246(){this.completion246?.remove();this.completion246=null;this.exitParking246=false;}
  cancelParking243(){
    const a=this.parking243;if(!a||a.cancelled)return false;
    const p=this.p,to={...a.from,speed:0};delete p.merge246;
    this.parking243={from:{...p},to,site:a.site,t:0,duration:Math.max(.6,Math.hypot(to.x-p.x,to.z-p.z)/2),exit:!a.exit,cancelled:true,ignored:a.ignored};
    releaseAll();this.msg('Cancelling manoeuvre · waiting for safe gap',1200);return true;
  }
  tickParking243(dt){
    const p=this.p;let a=this.parking243;
    if(!a&&p.parked243&&this.phase==='drive'&&!this.dialogOpen&&this.battery>0&&(input.gas||input.rev||input.turbo||this.exitParking246)){
      this.exitParking246=true;const bay=p.parked243.site,to=bayExit246(bay);
      p.merge246={x:to.x,z:to.z,dir:bay.side};
      if(this.completion246){const b=this.completion246.querySelector('button');b.disabled=true;b.textContent=this.data.settings?.language==='bn'?'নিরাপদ ফাঁকের অপেক্ষায়…':'Waiting for safe gap…';}
      if(!parkingClear246(p,to,this.traffic.list,this.world.nearbyPedestrians97?.(p,this.signalOfficers227,22)??[],true)){if(this.msgT<=0)this.msg('Wait for a safe gap before merging',1300);return;}
      a=this.parking243={from:{...p},to,site:bay,t:0,duration:2.6,exit:true};this.clearComplete246();this.phase='parking243';p.speed=0;releaseAll();
    }
    if(!a){this.parkingWheelSpeed243=0;return;}
    const t=Math.min(1,(a.t+dt)/a.duration),next=parkingPose243(a.from,a.to,t);
    // Recheck moving actors throughout the manoeuvre, not just at its start.
    if(!parkingClear246(p,next,this.traffic.list,this.world.nearbyPedestrians97?.(p,this.signalOfficers227,22)??[],false,a.ignored,false)){if(this.msgT<=0)this.msg('Parking · waiting for clear space',800);return;}
    this.parkingWheelSpeed243=Math.hypot(next.x-p.x,next.z-p.z)/Math.max(dt,.001);a.t+=dt;Object.assign(p,next);
    if(t<1)return;
    this.parking243=null;this.parkingWheelSpeed243=0;this.phase='drive';releaseAll();this.torque50=0;
    delete p.merge246;if(a.exit){this.clearComplete246();delete p.parked243;delete p.parkHeight243;this.msg('Merged safely · accelerate to continue',1200);}
    else{if(a.cancelled&&p.parked243?.completed246)this.serviceComplete246(p.parked243.kind);this.msg('Parked off the road',1200);if(a.kind==='repair'||a.kind==='food'){this.finder110=null;this.selected114=null;this.routeCache=null;}a.action?.();}
  }
  readyService243(p,lot,kind){return !!lot&&((p.parked243?.kind===kind&&p.parked243.lot?.key246===lot.key246)||arrivalReady243(p,lot)||(kind==='charge'&&this.battery<=0&&!p.parked243&&!p.flyover130&&Math.abs(p.speed)<.7&&Math.abs(p.z-lot.z)<=6&&Math.abs(p.x-lot.bayX)<=3.7));}
  requestRest243(){const lot=this.p.parked243?.lot??this.nearestRest58();if(!this.readyService243(this.p,lot,'food'))return false;if(this.p.parked243)return this.openRest58(lot);return this.beginParking243(lot,'food',()=>this.openRest58(lot));}
  workshopLots243(){return this.world.serviceRegistry246.list('repair');}
  requestRepair243(gain){const lot=this.p.parked243?.lot??nearbyFood78(this.p,this.workshopLots243())[0];if(!this.readyService243(this.p,lot,'repair'))return false;if(this.p.parked243)return this.startRepair80(gain,lot);return this.beginParking243(lot,'repair',()=>this.startRepair80(gain,lot));}
  requestCharge243(target){const lot=this.nearestCharge246();if(!this.readyService243(this.p,lot,'charge'))return false;if(this.p.parked243)return this.startCharge(target);return this.beginParking243(lot,'charge',()=>this.startCharge(target));}
  openRest58(selectedLot=null){if(this.p.flyover130){this.msg('Exit the flyover first',1400);return;}
    const lot=selectedLot??this.nearestRest58();if(!this.free||this.passengerRoute||this.dialogOpen||this.paused||this.phase!=='drive'||!(this.p.parked243?this.readyService243(this.p,lot,'food'):restReady58(this.p,lot)))return false;
    if(this.driverEnergy>=99.99)return false;
    this.phase='restmenu58';this.p.speed=0;releaseAll();audio.stopCall();this.restLot58=lot;this.foodLatch227=lot;this.torque50=0;
    const panel=document.createElement('div');panel.id='driver-rest58';panel.className='ride-dialog driver-break58';
    const menu=REST_MENU58.filter(m=>m.kinds.includes(lot.kind));
    panel.innerHTML='<div class="ride-dialog-card"><div class="ride-dialog-title">'+esc(lot.name)+'<br>খাবার খাবেন?</div><p>Energy '+Math.round(this.driverEnergy)+'% · Cash '+cashLabel(this.data.wallet)+'</p>'+menu.map(m=>'<button class="rest-item58" id="rest-'+m.id+'" '+(!foodQuote89(this.data,m.id,this.driverEnergy,lot.kind)?'disabled':'')+'><b>'+esc(m.name)+'</b><span>৳'+m.cost+' · +'+Math.min(m.gain,Math.floor(100-this.driverEnergy))+'% · '+m.seconds+'s'+(this.data.wallet<m.cost?' · বাকি ৳'+(m.cost-this.data.wallet):'')+'</span></button>').join('')+'<button class="ride-dialog-btn secondary" id="rest-cancel58">ফিরে যান</button></div>';
    this.hudEl.appendChild(panel);for(const m of menu)panel.querySelector('#rest-'+m.id).onclick=()=>this.startRest58(m.id);
    panel.querySelector('#rest-cancel58').onclick=()=>this.closeRest58();return true;
  }
  startRest58(id){
    const lot=this.restLot58;if(this.phase!=='restmenu58'||!(this.p.parked243?this.readyService243(this.p,lot,'food'):restReady58(this.p,lot)))return false;
    const q=foodQuote89(this.data,id,this.driverEnergy,lot.kind);if(!q)return false;
    this.hudEl.querySelector('#driver-rest58')?.remove();const p=this.p, startX=roadCenterX(p.z)+p.x,startZ=p.z;
    const doorX=lot.doorX??roadCenterX(lot.anchorZ246??lot.z)+lot.side*16.9,doorZ=lot.doorZ??lot.anchorZ246??lot.z;
    const walk=Math.max(2.2,Math.hypot(doorX-startX,doorZ-startZ)/2.5);
    this.rest58={...q,kind:lot.kind,t:0,walk,stage:'enter',side:lot.side,doorX,doorZ,startX,startZ,parkX:p.x,parkZ:p.z,parkYaw:p.yaw};
    if(!this.restWalker59){this.restWalker59=makePerson(0x3b4b6b,true,{identity:this.model.driver.userData.identity,style:'shirt'});this.restWalker59.scale.setScalar(1.23);this.scene.add(this.restWalker59);}
    this.restWalker59.position.set(startX,.14,startZ);this.restWalker59.visible=true;this.phase='resting58';releaseAll();this.msg(q.name+' · গাড়ি পার্ক করা হয়েছে',2000);return true;
  }
  tickRest58(dt){
    const r=this.rest58;if(!r)return;
    const p=this.p;p.x=r.parkX;p.z=r.parkZ;p.yaw=r.parkYaw;p.speed=0;
    r.t+=dt;
    const state=restStage59(r.t,r.walk,r.seconds);r.stage=state.stage;
    if(!r.cancelled&&!r.paid&&(state.stage==='return'||state.stage==='done')){
      const q=this.cb.onRestPurchase?.(r.id,r.kind,this.driverEnergy);r.paid=!!q;
      if(q){this.driverEnergy=stamina58(q.target);r.payment=q;}else r.cancelled=true;
    }
    const walker=this.restWalker59,progress=state.progress;
    walker.visible=state.stage==='enter'||state.stage==='return';
    if(walker.visible){walker.position.set(THREE.MathUtils.lerp(r.startX,r.doorX,progress),.14,THREE.MathUtils.lerp(r.startZ,r.doorZ,progress));
      walker.rotation.y=faceToward(r.startX,r.startZ,r.doorX,r.doorZ)+(state.stage==='return'?Math.PI:0);poseWalk(walker,r.t*9,1);}
    if(state.stage!=='done')return;
    this.rest58=null;this.restLot58=null;walker.visible=false;this.phase='drive';releaseAll();this.torque50=0;
    const q=r.payment;if(q)this.serviceComplete246('food');this.msg(q?'বিশ্রাম শেষ · +'+Math.round(q.gain)+'% Energy · −৳'+(q.paid??q.cost)+(q.borrowed?' · বাকি ৳'+q.borrowed:''):'বিরতি বাতিল · টাকা কাটা হয়নি',3000);
  }
  closeRest58(){
    this.hudEl.querySelector('#driver-rest58')?.remove();
    const r=this.rest58;
    if(r&&!this.disposed){
      if(r.paid||r.cancelled)return;
      const progress=restStage59(r.t,r.walk,r.seconds).progress;r.cancelled=true;
      r.t=r.walk+r.seconds+(1-progress)*r.walk;return;
    }
    this.rest58=null;this.restLot58=null;if(this.restWalker59)this.restWalker59.visible=false;
    if(this.phase==='restmenu58'||this.phase==='resting58')this.phase='drive';
  }
  startRepair80(gain,selectedLot=null){if(this.p.flyover130){this.msg('Exit the flyover first',1400);return;}
    const p=this.p,lot=selectedLot??nearbyFood78(p,this.world.streetscape52.workshopLots80())[0];
    if(!this.free||this.passengerRoute||this.dialogOpen||this.paused||this.phase!=='drive'||!(p.parked243?this.readyService243(p,lot,'repair'):restReady58(p,lot))||!this.cb.onRepair80)return false;
    this.flushMileage190();const q=repairQuote80(this.condition,this.data.wallet,gain);if(!q)return false;
    this.repair80={...q,t:0,parkX:p.x,parkZ:p.z,parkYaw:p.yaw,mechanicSite234:mechanicSite234(p,lot.side,this.tier.id)};this.phase='repair80';p.speed=0;releaseAll();this.torque50=0;audio.stopCall();
    if(!this.mechanic80){this.mechanic80=makePerson(0x32616b,true,{style:'uniform',accessory:'none'});this.scene.add(this.mechanic80);}
    poseMechanic234(this.mechanic80,this.repair80.mechanicSite234,0);this.mechanic80.visible=true;
    this.msg('মেরামত চলছে · ৳'+q.cost);return true;
  }
  tickRepair80(dt){
    const r=this.repair80;if(!r)return;
    Object.assign(this.p,{x:r.parkX,z:r.parkZ,yaw:r.parkYaw,speed:0});r.t+=dt;
    poseMechanic234(this.mechanic80,r.mechanicSite234,r.t);
    if(r.t<r.seconds)return;
    const q=this.cb.onRepair80(r.gain,r.start);if(q)this.condition=q.target;
    this.cancelRepair80(true);if(q)this.serviceComplete246('repair');this.msg(q?'মেরামত সম্পন্ন · Condition '+Math.round(q.target)+'% · −৳'+q.cost:'মেরামত বাতিল · টাকা কাটা হয়নি',3000);
  }
  cancelRepair80(silent=false){
    if(!this.repair80)return false;this.repair80=null;if(this.mechanic80)this.mechanic80.visible=false;this.phase='drive';this.p.speed=0;this.torque50=0;releaseAll();if(!silent&&!this.disposed)this.msg('মেরামত বাতিল · টাকা কাটা হয়নি');return true;
  }
  createStations(){
    const gas=isGas236(this.tier?.id);
    this.stationMeshes=[];this.stationPads244=[];
    const mats=new Map(),geo=new Map(),mat=color=>{if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.63,metalness:.13}));return mats.get(color);};
    const cv=document.createElement('canvas');cv.width=384;cv.height=128;const c=cv.getContext('2d',{willReadFrequently:true});c.fillStyle='#07573c';c.fillRect(0,0,384,128);c.fillStyle='#e3ffef';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText(gas?'সিএনজি গ্যাস স্টেশন':'চার্জিং স্টেশন',192,49);c.fillStyle='#b9e6d3';c.font='bold 22px sans-serif';c.fillText(gas?'CNG GAS FILLING':'⚡ EV CHARGING',192,92);
    const tx=new THREE.CanvasTexture(cv),signMat=new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}),signGeo=new THREE.PlaneGeometry(2.05,.68),padMat=new THREE.MeshBasicMaterial({color:0xffd455,transparent:true,opacity:.40,depthWrite:false});
    const resources=[signMat,signGeo,padMat,tx];
    for(let i=0;i<3;i++){
      const g=new THREE.Group();const box=(w,h,d,x,y,z,color)=>{const k=[w,h,d].join(',');if(!geo.has(k))geo.set(k,new THREE.BoxGeometry(w,h,d));const m=new THREE.Mesh(geo.get(k),mat(color));m.position.set(x,y,z);g.add(m);return m;};
      box(.7,1.65,.6,0,.82,0,gas?0xd3a340:0x119b6d);if(gas){box(.19,.55,.21,-.44,.85,0,0x233234);box(.21,.16,.23,-.44,1.17,0,0x40494b);box(.06,.30,.10,.42,.78,0,0x101c1b);}box(.52,.4,.04,.36,1.25,0,0x1a2930);box(.15,.12,.05,.36,1.05,0,0x7dffaf);box(1.1,.08,.8,0,.04,0,0x565b50);
      // Cabinet frame, vents and a small weatherproof canopy confined to the sidewalk.
      box(.075,1.4,.64,-.35,.85,0,0x33494d);box(.73,.1,.64,0,1.65,0,0xe3e8e5);
      for(let j=0;j<4;j++)box(.035,.035,.44,.37,.48+j*.075,0,0x26453e);
      box(.13,1.9,.13,-.5,1.0,-.86,0x56645f);box(.13,1.9,.13,-.5,1.0,.86,0x56645f);
      box(1.4,.12,2.05,-.33,2.02,0,0x084e3a);box(1.43,.045,2.1,-.33,2.1,0,0xc5d6d0);
      const sign=new THREE.Mesh(signGeo,signMat);sign.position.set(-.05,2.48,0);g.add(sign);
      const pad=new THREE.Mesh(new THREE.BufferGeometry(),padMat);this.scene.add(pad);this.stationPads244.push(pad);
      this.scene.add(g);this.stationMeshes.push(g);
    }
    this.stationResources88=[...resources,...mats.values(),...geo.values()];
    this.chargeCable=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:gas?0x313137:0x42ff92}));this.chargeCable.visible=false;this.scene.add(this.chargeCable);this.updateStations();
  }
  updateStations(){
    const sites=this.chargeLots246(),key=sites.map(s=>s.key246).join('|');if(key===this.stationKey246)return;this.stationKey246=key;
    this.stationMeshes.forEach((g,i)=>{const site=sites[i],pad=this.stationPads244[i];g.visible=pad.visible=!!site;if(!site)return;
      const b=site.bay246,q=b.z;g.position.set(roadCenterX(q)+edge246(b,q)+b.side*4.75,0,q);g.rotation.y=roadYaw(q);
      pad.geometry.dispose();pad.geometry=ribbon244(site,MARKER_LENGTH244.charge);pad.position.set(roadCenterX(site.z)+site.bayX,.07,site.z);
    });
  }
  startCharge(target=100){if(this.policeStop201)return;if(this.p.flyover130){this.msg('Exit the flyover first',1400);return;}
    if(this.phase!=='drive'||this.dialogOpen||!(this.p.parked243?this.p.parked243.kind==='charge':chargingReady(this.p,stationAt(this.p.z))))return;
    const q=chargeQuote89(this.data,this.battery,target);const borrowed=Math.max(0,q.cost-this.data.wallet);if(!q.gain||!this.cb.onCharge?.(q.cost,this.battery)){this.msg('Not enough cash to '+fuelLabels236(this.tier?.id).action.toLowerCase());return;}
    this.charge={...q,seconds:refillSeconds236(this.tier?.id,q),start:this.battery,t:0,z:this.p.parked243?.site.z??stationAt(this.p.z)};this.phase='charging';this.p.speed=0;releaseAll();this.chargeCable.visible=true;this.chargeCable.geometry.setFromPoints([new THREE.Vector3(roadCenterX(this.charge.z)+(this.p.parked243?edge246(this.p.parked243.site,this.charge.z)+this.p.parked243.site.side*4.75:-14.65),1,this.charge.z),new THREE.Vector3(roadCenterX(this.p.z)+this.p.x,.7,this.p.z)]);this.msg(fuelLabels236(this.tier?.id).ongoing+' • ৳'+q.cost+(borrowed?' · বাকি ৳'+borrowed:''),3000);
  }
  tickCharge(dt){const c=this.charge;if(!c)return; c.t+=dt;this.battery=Math.min(c.target,c.start+c.gain*Math.min(1,c.t/Math.max(.01,c.seconds)));if(Math.floor(c.t)!==c.lastSave){c.lastSave=Math.floor(c.t);this.cb.onEnergy?.(this.battery);}if(c.t>=c.seconds){this.phase='drive';this.charge=null;this.chargeCable.visible=false;releaseAll();this.torque50=0;this.cb.onChargeSettled?.(this.battery);this.cb.onEnergy?.(this.battery);this.chargeNav87=false;this.$('h-charge-nav87').setAttribute?.('aria-pressed','false');this.routeCache=null;this.charger68=null;this.msg(fuelLabels236(this.tier?.id).complete,2500);this.serviceComplete246('charge');}}
  updatePatrol201(p){
    const cell=Math.round((p.z+30)/120),seed=(this.cfg.sessionSeed199??0)>>>0,road=nearestRoad169(p.z,p.x),key=road+':'+cell;
    if(this.patrolCell201===key)return;this.patrolCell201=key;
    let h=(Math.imul(cell+1,2654435761)^seed)>>>0;h=(h^(h>>>16))>>>0;
    if(!this.patrol201){this.patrol201=makePerson(0x28467d,true,{style:'uniform'});this.patrol201.scale.setScalar(1.2);this.scene.add(this.patrol201);}
    const z=cell*120-8+(h%3)*7,side=h%2?1:-1,offset=curb169(road,side,z);this.patrol201.visible=h%5<4&&onSidewalk76(z,offset,.20);
    this.patrol201.position.set(roadCenterX(z)+offset,.13,z);this.patrol201.rotation.y=side*Math.PI/2;
    const arms=this.patrol201.userData.walkParts?.arms;if(arms?.[0])arms[0].rotation.z=.35;
  }
  beginPolice201(stop){
    if(this.policeStop201)return;
    releaseAll();this.torque50=0;this.violations=(this.violations||0)+1;this.fines+=stop.fine;
    const paid=this.cb.onPoliceFine201?.(stop.fine,'Wrong-way driving · Traffic Police')??0;
    this.paidFines=(this.paidFines??0)+paid;
    const p=this.p,side=Math.sign(stop.offset),z=p.z+stop.dir*Math.max(9,Math.min(28,6+p.speed*p.speed/9));
    if(!this.enforcementOfficer201){this.enforcementOfficer201=makePerson(0x28467d,true,{style:'uniform'});this.enforcementOfficer201.scale.setScalar(1.22);this.scene.add(this.enforcementOfficer201);}
    const mesh=this.enforcementOfficer201;
    mesh.visible=true;mesh.position.set(roadCenterX(z)+stop.center+side*(stop.road==='main'?11.8:6.2),.1,z);
    mesh.rotation.y=faceToward(mesh.position.x,mesh.position.z,roadCenterX(p.z)+p.x,p.z);
    this.policeStop201={...stop,t:0,turnFrom:null};
    this.msg('🚔 ট্রাফিক পুলিশ · ধীরে থামুন · জরিমানা ৳'+stop.fine,4500);this.cb.toast('Wrong-way fine ৳'+stop.fine+' · paid ৳'+paid,'bad');
  }
  tickPolice201(dt){
    const a=this.policeStop201,p=this.p,mesh=this.enforcementOfficer201;if(!a)return;
    if(Math.abs(p.speed)>.22){
      // The officer gestures from the shoulder; no pedestrian teleport into traffic.
      const targetX=roadCenterX(p.z)+p.x;mesh.rotation.y=faceToward(mesh.position.x,mesh.position.z,targetX,p.z);
      const arms=mesh.userData.walkParts?.arms;if(arms?.[0])arms[0].rotation.z=1.65;
      return;
    }
    p.speed=0;this.torque50=0;a.t+=dt;const arms=mesh.userData.walkParts?.arms;if(arms?.[0])arms[0].rotation.z=1.4+.15*Math.sin(a.t*6);
    if(a.turnFrom===null){
      a.turnFrom=p.yaw;
      a.safeTurn211=safePoliceStop211(p,this.traffic.list,a);
    }
    // Turn the stopped vehicle back along its present legal lane instead of
    // dragging it through a barrier or cutting off the adjacent lane.
    const want=legalYaw201(a.offset),angle=Math.atan2(Math.sin(want-a.turnFrom),Math.cos(want-a.turnFrom)),u=Math.max(0,Math.min(1,(a.t-.9)/1.4));
    if(a.t<.9&&!safePoliceStop211(p,this.traffic.list,a))a.safeTurn211=false;
    if(a.safeTurn211)p.yaw=a.turnFrom+angle*u*u*(3-2*u);
    if(a.t>=2.35){if(a.safeTurn211)p.yaw=want;this.reverseHeading=Math.cos(p.yaw)<0;mesh.visible=false;this.policeStop201=null;this.routeCache=null;releaseAll();this.msg(a.safeTurn211?'সঠিক লেনে চলুন · Keep left':'নিরাপদ মোড়ে সঠিক লেনে ফিরুন',3000);}
  }
  startUTurn(){if(this.policeStop201)return;if(this.p.flyover130){this.msg('Exit the flyover first',1400);return;}const p=this.p,j=junctionAt(p.z);if(this.phase!=='drive'||p.parked243||this.dialogOpen||Math.abs(p.speed)>=1||Math.abs(p.z-j.z)>=3||Math.abs(p.x)>MAIN_LIMIT||this.traffic.list.some(e=>e.type==='veh'&&Math.abs(e.z-j.z)<13&&Math.abs(e.x)<9)){this.msg('Wait for a safe gap at the junction');return;}this.phase='uturn';this.turning={t:0,x:p.x,z:j.z,base:this.reverseHeading?Math.PI:0};releaseAll();}
  tickUTurn(dt){const a=this.turning,p=this.p;a.t=Math.min(1,a.t+dt/2.8);const ang=a.t*Math.PI;p.x=a.x*Math.cos(ang);p.z=a.z+(a.base?1:-1)*Math.min(3,Math.abs(a.x))*Math.sin(ang);p.yaw=a.base+Math.PI*a.t;if(a.t>=1){this.reverseHeading=a.base===0;p.yaw=this.reverseHeading?Math.PI:0;this.turning=null;this.phase='drive';this.msg('U-turn complete');}}
  finish() {
    if (this.done) return; this.done = true; audio.setTurboMusic(false); audio.setHorn(false); audio.engine(false);  audio.stopCall();
    if(this.cfg.kind==='ride'){this.driverEnergy=fatigue58(this.driverEnergy,0,0,true);this.cb.onDriverEnergy?.(this.driverEnergy);}
    const used = this.energyConsumed||0;
    const t = { violations:this.violations||0,score: this.score, nearMisses: this.nearMisses, collisions: this.collisions, sat: Math.round(this.sat), elapsed: this.elapsed, battUsed: used, meters: this.L };
    const objectives = evaluateObjectives(this.cfg.obj || [], t), allOk = objectives.every((o) => o.ok);
    const r = { violations:this.violations||0, kind: this.cfg.kind, score: this.score, nearMisses: this.nearMisses, title: this.cfg.title, pickup: this.cfg.pickup, dest: this.cfg.dest, id: this.cfg.id, elapsed: this.elapsed, sat: t.sat, collisions: this.collisions, fines: this.fines, battUsed: used, battery: this.battery, meters: this.L, objectives, allOk, fare: 0, tip: 0, reward: 0, payout: 0 };
    if (this.cfg.kind === 'ride') {
      const payment=ridePayment(this.cfg.fare,t.sat,this.collisions,this.violations||0,this.elapsed-1.6,this.expected);r.fare=payment.fare;r.tip=payment.tip;const rating=assessRide200({sat:t.sat,collisions:this.collisions,violations:this.violations||0,elapsed:this.elapsed,expected:this.expected,condition:this.condition,fare:r.fare});r.rating200=rating.stars;r.satisfactionBonus200=rating.bonus;
      r.reward = allOk ? this.cfg.reward || 0 : 0; r.payout = Math.max(0, r.fare + r.tip + (r.satisfactionBonus200??0)) + r.reward;
    } else { r.reward = allOk ? this.cfg.reward : 0; r.payout = r.reward; }
    r.perfect = this.collisions === 0 && !this.violations && t.sat >= 90;
    this.cb.onFinish(r);
  }
}
