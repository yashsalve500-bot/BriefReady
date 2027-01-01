import { test } from 'node:test'
import assert from 'node:assert/strict'
import {analyse,printText,questions,samples,open} from '../src/engine.ts'

test('payment exclusions and studio duties stay out of tasks',()=>{
 const items=analyse(samples[0].text)
 const tasks=items.filter(x=>x.kind==='Deliverables')
 assert.equal(tasks.length,2)
 assert.ok(tasks.every(x=>!/payment|phone|photos/i.test(x.text)))
 assert.match(printText('Project',items),/Out of scope\n• Please don’t collect payment online/)
 assert.equal(questions(items)[0].topic,'scheduling')
})
test('exact evidence for examples and no invented evidence for missing decisions',()=>{
 for(const {text} of samples){
 const items=analyse(text)
 for(const x of items)assert.ok(x.kind==='Missing'?x.quote==='':x.quote&&text.includes(x.quote))
 assert.ok(questions(items).length<=5)
 }
})
test('a contradictory payment request must not become a deliverable',()=>{
 const items=analyse('Include online payments. No payments please.')
 assert.ok(!items.some(x=>x.kind==='Deliverables'))
 assert.ok(items.some(open))
})
test('private notes never enter client text',()=>{
 const items=analyse('Make a website')
 items.push({kind:'Private notes',text:'private-marker'})
 assert.doesNotMatch(printText('Draft',items),/private-marker/)
})
test('short input does not inherit example details',()=>{
 assert.doesNotMatch(printText('Draft',analyse('We need a website')),/yoga studio/)
})
test('video questions are relevant and mixed follow-ups have distinct topics',()=>{
 const items=analyse(samples[2].text)
 assert.equal(questions(items)[0].topic,'length')
 assert.doesNotMatch(printText('Draft',items),/booking|website/)
 assert.deepEqual(analyse('Take a deposit online. Launch by 20 May.','Website',true).map(x=>x.topic),['payment','deadline'])
})

test('Newsletter reversal is comparable and cannot enter via an unrelated answer', async () => {
 const {excludedReply,guardReason}=await import('../src/decisions.ts')
 const items=analyse('Create a landing page and we will supply the images. Include a contact form but no newsletter signup.','Website')
 const change=analyse('Add a newsletter signup.','Website',true)[0]
 assert.equal(items.find(x=>x.kind==='Out of scope').topic,change.topic)
 assert.ok(excludedReply(change.text,items))
 assert.ok(!excludedReply('No newsletter signup.',items))
 assert.match(guardReason({...change,kind:'Details'},items,true),/conflicts/)
 assert.deepEqual(items.filter(x=>x.kind==='Deliverables').map(x=>x.text),['Create a landing page','Include a contact form'])
})
test('Dated logo brief keeps the task, deadline and currency separate',()=>{
 const items=analyse('Design a logo for Pine Cafe by 18 June. Budget is $500. We will supply the brand guidelines. No printing.','Design')
 const brief=printText('Pine',items)
 assert.match(brief,/Design a logo for Pine Cafe/)
 assert.match(brief,/Delivery by 18 June/)
 assert.match(brief,/\$500/)
 assert.doesNotMatch(brief,/When do you need|budget range/i)
})

test('every sample produces a local review with traceable evidence',()=>{
 assert.equal(new Set(samples.map(s=>s.name)).size,samples.length)
 for(const s of samples){
 const rows=analyse(s.text,s.type)
 assert.ok(rows.length,s.name)
 for(const row of rows) if(row.quote) assert.ok(s.text.includes(row.quote),s.name)
 }
})
