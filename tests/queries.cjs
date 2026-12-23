const assert = require('node:assert/strict')
const {valid} = require('../extension/queries.js')
for (const [name, args] of [
  ['shell',{command:'other'}],
  ['git_log',{repo:'kernel',count:31}],
  ['git_log',{repo:'kernel',args:['other']}],
  ['git_diff',{repo:'ict',base:'--help'}],
  ['git_diff',{repo:'ict',mode:'patch'}],
  ['git_diff',{repo:'ict',target:'abcdef0'}],
  ['ict_status',{problem:'../other'}],
  ['ict_status',{problem:'demo',set_hot:true}],
  ['ict_score_diff',{problem:'demo',before:'../a.json',after:'b.json'}],
]) assert.equal(valid(name,args),false)
console.log('PASS rejected query arguments')
