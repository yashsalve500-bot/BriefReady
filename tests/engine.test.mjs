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
