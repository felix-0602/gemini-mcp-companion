// Shared between the isolated Chrome content script and the local Node server.
const researchQueries = (() => {
  const repo={type:'string',enum:['ict','kernel']}
  const problem={type:'string',pattern:'^[a-z][a-z0-9_]{0,47}$'}
  const snapshot={type:'string',pattern:'^[A-Za-z0-9][A-Za-z0-9_.-]{0,159}\\.json$'}
  const commit={type:'string',pattern:'^[0-9a-f]{7,40}$'}
  const tools=[
    ['git_log','Recent commit summaries on HEAD',{repo,problem,count:{type:'integer',minimum:1,maximum:30}},['repo']],
    ['git_diff','Tracked changes vs HEAD or base, or between base and target. Patch requires a problem.',{repo,problem,base:commit,target:commit,mode:{type:'string',enum:['stat','patch']}},['repo']],
    ['ict_status','Read local operator status',{problem},[]],
    ['ict_score_diff','Compare two JSON filenames in scratch/judge_ranking',{problem,before:snapshot,after:snapshot},['problem','before','after']]
  ].map(([name,description,properties,required])=>({name,description,
    inputSchema:{type:'object',properties,required,additionalProperties:false},
    annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}))
  function valid(name,args) {
    const schema=tools.find(t=>t.name===name)?.inputSchema
    if (!schema || !args || Array.isArray(args) || typeof args!=='object') return false
    if (!schema.required.every(k=>Object.hasOwn(args,k))) return false
    if ((args.target && !args.base) || (args.mode==='patch' && !args.problem)) return false
    return Object.entries(args).every(([key,value])=>{
      if (!Object.hasOwn(schema.properties,key)) return false
      const rule=schema.properties[key]
      if (rule.type==='integer') return Number.isInteger(value)&&value>=rule.minimum&&value<=rule.maximum
      return typeof value==='string' && !/[\r\n]/.test(value) &&
        (rule.enum ? rule.enum.includes(value) : new RegExp(rule.pattern).test(value))
    })
  }
  return {tools,valid}
})()
if (typeof module!=='undefined') module.exports=researchQueries
