// node test.js
import assert from 'node:assert'
import {GROUPS,EYE_COLOURS,HAIR,SKIN,nearestEye,nearestHair,nearestSkin} from './match.js'
import {avatar} from './avatar.js'
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
for(const[list,near]of[[EYE_COLOURS,nearestEye],[HAIR,nearestHair],[SKIN,nearestSkin]])for(const[n,h]of list)assert.equal(near(rgb(h)),n)
const base=Object.fromEntries(Object.entries(GROUPS).map(([k,g])=>[k,g.options[0]])),c={skin:'#c98e66',hair:'#38271f',eye:'#3c2417'}
for(const[k,g]of Object.entries(GROUPS))for(const o of g.options){const s=avatar({...base,[k]:o},c);assert(!/NaN|undefined|Infinity/.test(s),`${k}: ${o}`)}
console.log('ok')
