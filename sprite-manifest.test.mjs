import test from 'node:test';
import assert from 'node:assert/strict';
import {validateManifest, renderFrame} from './sprite-manifest.mjs';
import {sliceGrid} from './slice.mjs';
const fixture = {version:1,image:{file:'fixture.png',width:2,height:1},frames:[{x:0,y:0,width:1,height:1},{x:1,y:0,width:1,height:1}]};
test('slicer and consumer agree on frame order',()=>{
 assert.deepEqual(sliceGrid({width:2,height:1,frameWidth:1,frameHeight:1}),fixture.frames);
 const calls=[]; const image={naturalWidth:2,naturalHeight:1};
 renderFrame({drawImage:(...args)=>calls.push(args)},image,fixture,1);
 assert.deepEqual(calls,[[image,1,0,1,1,0,0,1,1]]);
});
test('rejects incompatible metadata and out-of-bounds frames',()=>{
 for(const bad of [{...fixture,version:2},{...fixture,frames:[]},{...fixture,frames:[{x:2,y:0,width:1,height:1}]}])
  assert.throws(()=>validateManifest(bad));
 assert.throws(()=>renderFrame({}, {naturalWidth:1,naturalHeight:1}, fixture));
});
