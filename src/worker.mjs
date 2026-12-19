import {jwtVerify,createRemoteJWKSet} from 'jose'
import {handle} from './server.mjs'
let keys
async function authorized(req,env){
 const issuer=env.ACCESS_ISSUER
 const token=req.headers.get('Cf-Access-Jwt-Assertion')
 if(!token||!env.ACCESS_AUD||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer))return false
 try{
  keys??=createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'))
  const {payload}=await jwtVerify(token,keys,{issuer,audience:env.ACCESS_AUD,algorithms:['RS256'],requiredClaims:['exp','email','sub']})
  return payload.email.toLowerCase()==='contato@abimaelborges.adv.br'
 }catch{return false}
}
export default {fetch(req,env){return handle(req,env,authorized)}}
