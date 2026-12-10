const F2=0.3660254037844386
const G2=0.21132486540518713
const mod289=(x:number)=>x-Math.floor(x/289)*289
const permute=(x:number)=>mod289(((x*34)+1)*x)

function corner(x:number,y:number,hash:number):number {
 const attenuation=Math.max(.5-x*x-y*y,0)
 const angle=(hash/289)*Math.PI*2
 return attenuation*attenuation*attenuation*attenuation*(Math.cos(angle)*x+Math.sin(angle)*y)
}

function simplex2(xin:number,yin:number):number {
 const skew=(xin+yin)*F2
 const i=Math.floor(xin+skew),j=Math.floor(yin+skew)
 const unskew=(i+j)*G2
 const x0=xin-(i-unskew),y0=yin-(j-unskew)
 const i1=x0>y0?1:0,j1=x0>y0?0:1
 const x1=x0-i1+G2,y1=y0-j1+G2
 const x2=x0-1+2*G2,y2=y0-1+2*G2
 const ii=mod289(i),jj=mod289(j)
 const h0=permute(permute(ii)+jj)
 const h1=permute(permute(ii+i1)+jj+j1)
 const h2=permute(permute(ii+1)+jj+1)
 return 70*(corner(x0,y0,h0)+corner(x1,y1,h1)+corner(x2,y2,h2))
}

export function turbulence(x:number,y:number,time:number):number {
 return simplex2(x*.027+time*.19,y*.027-time*.14)*.72
   + simplex2(x*.011-time*.08,y*.013+time*.1)*.28
}
