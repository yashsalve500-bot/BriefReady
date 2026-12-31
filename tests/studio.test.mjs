import test from 'node:test'
import assert from 'node:assert/strict'
import {readiness,guardReason,chatMessages,checkReply,interpretations} from '../src/decisions.ts'
import {analyse,samples,printText,questions} from '../src/engine.ts'
const items=analyse(samples[0].text)
test('reply check ignores list markers but compares complete commitments',()=>{
 const draft=questions(items).map((q,i)=>`${i+1}. ${q.text}`).join('\n')
 assert.equal(questions(items).length,5)
 assert.deepEqual(checkReply(draft,items),[])
 const terms=[{kind:'Details',text:'Budget $500, delivery in 15 days.'}]
 assert.deepEqual(checkReply('1. $500 in 15 days',terms),[])
 assert.match(checkReply('1) $50 in 5 days',terms).join(' '),/\$50, 5 days/)
})
test('scoring rewards confirmed answers, not deferrals or assumptions',()=>{
 const before=readiness(items)
 assert.ok(before.score>0&&before.score<100)
 const driver=before.drivers[0]
 assert.equal(readiness(items.map(x=>({...x,skip:true}))).score,before.score)
 assert.equal(readiness([...items,{topic:"test",kind:"Private notes"}]).score,before.score)
 const settled=items.map(x=>x.topic===driver.topic?{...x,kind:"Details"}:x)
 assert.equal(readiness(settled).score,before.score+driver.gain)
 assert.equal(readiness([]).score,0)
})
test('interpretations are private hypotheses',()=>{
 const options=interpretations(items.find(x=>x.topic==="scheduling"))
 assert.equal(options.length,2)
 assert.ok(!printText("Draft",items).includes(options[0]))
})
test('guard checks unsupported edits and exclusions',()=>{
 const old=items.find(x=>x.kind==="Deliverables")
 assert.ok(guardReason({...old,text:'Add chat for $900'},items))
 assert.match(guardReason({...old,text:'Add online payment'},items),/conflicts/)
 assert.ok(!guardReason(old,items))
 assert.ok(checkReply("Guaranteed tomorrow for $450",items).length>=2)
})
test('WhatsApp Android and iOS exports preserve speaker and line breaks',()=>{
 const lines=chatMessages("12/05/26, 09:15 - Maya: A logo\nand a website\n[12/05/26, 09:18:02] Alex: Sounds good.\n12/05/26, 09:21 - Maya: <Media omitted>")
 assert.deepEqual(lines,[{speaker:"Maya",text:"A logo\nand a website"},{speaker:"Alex",text:"Sounds good."}])
})
