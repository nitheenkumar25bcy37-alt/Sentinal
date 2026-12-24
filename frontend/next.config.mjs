const origins=[process.env.NEXT_PUBLIC_API_URL||"http://localhost:8000",process.env.NEXT_PUBLIC_SUPABASE_URL].filter(Boolean).map(x=>new URL(x).origin).join(" ")
export default {devIndicators:false,poweredByHeader:false,async headers(){return [{source:"/:path*",headers:[
{key:"Content-Security-Policy",value:"default-src 'self'; script-src 'self' 'unsafe-inline' "+(process.env.NODE_ENV==="development"?"'unsafe-eval'":"")+"; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' "+origins+"; frame-ancestors 'none'; base-uri 'self'; object-src 'none'"},
{key:"X-Content-Type-Options",value:"nosniff"},{key:"Referrer-Policy",value:"no-referrer"}]}]}}
