import {findDevice,getSymptoms,getGuide} from './catalog.js';
export function encodeCase(plan) {
  return JSON.stringify({format:'wickworks-repair-case',version:1,case:plan},null,2);
}
export function decodeCase(text) {
  if (typeof text !== 'string' || text.length>100000) throw new Error('Choose a repair case smaller than 100 KB.');
  const packet=JSON.parse(text);
  if(packet?.format!=='wickworks-repair-case'||packet.version!==1)throw new Error('This is not a supported WickWorks case.');
  const item=packet.case;
  const device=findDevice(item?.model,item?.applianceId);
  if(!device||device.applianceId!==item.applianceId||!getSymptoms(item.applianceId).some(s=>s.id===item.symptomId))throw new Error('The case model or symptom is not supported.');
  const guide=getGuide(item.applianceId,item.symptomId);
  if(!Array.isArray(item.checks)||item.checks.length!==guide.steps.length)throw new Error('The case does not match this checklist.');
  if (item.observations !== undefined && !Array.isArray(item.observations)) throw new Error('The case observations are invalid.');
  const stop=item.outcome==='Needs a technician'||item.observations?.some(o=>o?.action==='stop');
  return {
    applianceId:item.applianceId,deviceId:device.id,model:device.model,deviceName:device.name,icon:device.icon,
    symptomId:item.symptomId,symptomTitle:getSymptoms(item.applianceId).find(s=>s.id===item.symptomId).title,
    checks:guide.steps.map((step,index)=>({title:step.title,checked:item.checks[index]?.checked===true})),
    outcome:stop?'Needs a technician':['Fixed','In progress'].includes(item.outcome)?item.outcome:'In progress',
    identitySource:'Imported case · unverified',
    observations:(Array.isArray(item.observations)?item.observations:[]).slice(0,30).map(o=>({question:String(o?.question??'').slice(0,1200),action:['continue','clarify','stop'].includes(o?.action)?o.action:'clarify',message:String(o?.message??'').slice(0,2000),source:'imported-unverified',createdAt:String(o?.createdAt??'').slice(0,40)}))
  };
}
