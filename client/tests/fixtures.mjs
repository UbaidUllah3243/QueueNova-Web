// Isolated render fixtures only; never used by the application or sent to MongoDB.
export function installFixtures(){
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))};
 const user={_id:'u1',role:'Customer',fullName:'Fixture Customer',email:'fixture@example.test',emailVerified:true,preferences:{theme:'dark'}};
 const org={_id:'org1',name:'Fixture Center',organizationCode:'FIX',description:'Fixture organization',address:'Fixture address',timeZone:'Asia/Karachi',workingDays:[0,1,2,3,4,5,6],openingTime:'09:00',closingTime:'17:00',isActive:true};
 const vehicle={_id:'v1',manufacturer:'Toyota',model:'Corolla',registrationNumber:'TEST-1',manufacturingYear:2020,vehicleType:'Car',fuelType:'Petrol',color:'White',isActive:true};
 const service={_id:'s1',name:'Oil Change',organizationId:org,category:'Maintenance',description:'Fixture service',priceMinorUnits:350000,estimatedDurationMinutes:30,maximumDailyTokens:80,supportedVehicleTypes:['Car'],availableSlots:1,queueStatus:'OPEN',isActive:true,supportsQueue:true,supportsAppointments:true,supportsWalkIns:true};
 const employee={_id:'staff1',fullName:'Fixture Staff',email:'staff@example.test',emailVerified:true};
 const membership={_id:'m1',userId:employee,organizationId:org._id,assignedServiceIds:[service],isActive:true};
 const bay={_id:'b1',bayName:'Bay 01',status:'AVAILABLE',assignedServiceIds:[service],assignedStaffId:employee,supportedVehicleTypes:['Car'],isActive:true};
 const now=new Date().toISOString();const day=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Karachi'});
 const token={_id:'t1',tokenNumber:'Q-001',status:'WAITING',userId:user,vehicleId:vehicle,serviceId:service,organizationId:org,createdAt:now,estimatedWait:15,peopleAhead:1,currentServing:[],bayId:bay};
 const appointment={_id:'a1',status:'CONFIRMED',startTime:now,endTime:now,userId:user,vehicleId:vehicle,serviceId:service,organizationId:org,bayId:bay};
 const slot={_id:'slot1',status:'AVAILABLE',startTime:now,endTime:now,serviceId:service,bayId:bay};
 const record={_id:'r1',completedAt:now,serviceId:service,vehicleId:vehicle,staffId:employee,bayId:bay,priceAtService:350000,serviceNotes:'Fixture notes'};
 const metrics={customers:1,staff:1,services:1,requests:1,completed:1,waiting:1,cancelled:0,appointments:1,averageWait:15,averageDuration:30,availableBays:1,occupiedBays:0,noShowRate:0,appointmentCompletion:100,rating:4,estimatedRevenue:3500};
 const rows={tokens:[token],appointments:[appointment],vehicles:[vehicle],notifications:[{_id:'n1',title:'Fixture notification',message:'Ready',createdAt:now,isRead:false}],services:[service],organizations:[org],queues:[{serviceId:service,serviceDate:day,status:'OPEN'}],bays:[bay],staff:[membership],customers:[user],slots:[slot],'service-records':[record],feedback:[{_id:'f1',serviceId:service,serviceRecordId:'r1',rating:4,comment:'Great',createdAt:now}],audit:[{_id:'audit1',createdAt:now,performedBy:employee,action:'TEST',entityType:'Service'}],analytics:{metrics,charts:Object.fromEntries(['trend','services','staff','source','appointments','queues'].map(k=>[k,[{label:'Fixture',value:1}]]))},'ai/conversations':[{_id:'c1',title:'Fixture conversation'}],'ai/conversations/c1':[{_id:'msg1',sender:'assistant',content:'**Fixture** <img src=x onerror=alert(1)>'}]};
 globalThis.fetch=async input=>{const key=String(input).replace(/^\/api\//,'').split('?')[0];if(!(key in rows))throw Error('Unexpected fixture endpoint: '+key);return {ok:true,json:async()=>structuredClone(rows[key])}};
 return {user,membership};
}
export async function checkViews({publicModule,workspace,render,assert}){
 const {user,membership}=installFixtures();let count=0;
 for(const page of ['home','features','how','about','contact','faq','privacy','terms']){const html=render(publicModule.renderPublic(page));assert.match(html,/QueueNova/);assert.doesNotMatch(html,/\[object Object\]/);count++}
 for(const [kind,role] of [['login',null],['login','Customer'],['login','Staff'],['login','Admin'],...['register','forgot','resend','verify','reset','invite'].map(k=>[k,'Customer'])]){const html=render(publicModule.authPage(kind,role,'test-token'));assert.match(html,/QueueNova/);assert.doesNotMatch(html,/\[object Object\]/);count++}
 for(const role of ['Customer','Staff','Admin']){Object.assign(workspace.state,{user:{...user,role},membership,cache:{},filter:{},convo:null});let snapshot;const unbind=workspace.bindPageListener(x=>snapshot=x);for(const [page] of workspace.menus[role]){await workspace.renderPage(page);assert.equal(snapshot.page,page);const html=render(snapshot.content);assert.doesNotMatch(html,/Unable to load this page|\[object Object\]/,role+' '+page+': '+html.slice(0,250));assert.match(html,/<h1/);if(page==='ai')assert.doesNotMatch(html,/<img src=x/);count++}unbind()}
 return count;
}
