import {randomBytes} from 'node:crypto'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {sampleFiles,sendSample,lookup,normalize} from '../lib/press.mjs'

const [command='preview',arg,extra]=process.argv.slice(2)
const e=process.env
async function main(){
  if(command==='status' && /^TEST[A-F0-9]{10}$/.test(arg) && !extra){
    const status=await lookup(arg,e)
    console.log(arg,status.state,status.changed ? new Date(status.changed).toISOString() : '')
    if(!['received','printing','packed','cancelled'].includes(status.state))process.exitCode=1
    return
  }
  if(!['preview','send-test'].includes(command)||!['one','same','different'].includes(arg??'one')||extra)
    throw Error('usage')
  const images=[]
  for(const name of arg==='different'?['Alma','Leo']:arg==='same'?['Alma','Alma']:['Alma']){
    const png=await readFile(new URL('../test/fixtures/'+name+'.png',import.meta.url))
    images.push(normalize('data:image/png;base64,'+png.toString('base64')))
  }
  const ref='TEST'+randomBytes(5).toString('hex').toUpperCase()
  if(command==='preview'){
    await mkdir(ref)
    for(const f of await sampleFiles(ref,images))await writeFile(ref+'/'+f.name,f.data,{flag:'wx'})
    console.log('Local preview only:',ref)
    return
  }
  if(e.PREPRI_NON_PRINT_CONFIRMED!=='yes'||!e.PREPRI_PASSWORD||!e.PREPRI_HOST_SHA256)
    throw Error('config')
  console.log('Test reference:',ref)
  await sendSample(ref,images,e)
  console.log('SFTP complete. Verify import with Markbladet:',ref)
}
main().catch(err=>{
  console.error(err.message==='usage'?'preview [one|same|different] | send-test [one|same|different] | status TEST…':
    err.message==='config'?'Missing test confirmation, password or trusted host fingerprint.':
    'Operation failed. Check configuration and import status before retrying.')
  process.exitCode=1
})
