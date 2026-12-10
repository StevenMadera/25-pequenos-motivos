import { turbulence } from './noise'
import { THEME } from './theme'

export interface Flake { x:number; y:number; vx:number; vy:number; r:number; depth:number; alpha:number; phase:number }
export function createFlakes(count:number, width:number, height:number): Flake[] {
  return Array.from({length:count},(_,i)=>({
    x:Math.random()*width, y:Math.random()*height, vx:0, vy:Math.random()*5+1,
    r:0.55+Math.random()*1.8, depth:0.25+Math.random()*.75,
    alpha:0.35+Math.random()*.6, phase:i*0.73,
  }))
}
export function burstFlakes(flakes:Flake[], strength:number, width:number, height:number) {
  const force=Math.min(THEME.maxImpulse,Math.max(.25,strength))
  for(const f of flakes) {
    const dx=f.x-width*.5, dy=f.y-height*.55
    const angle=Math.atan2(dy,dx)+(Math.random()-.5)*1.3
    const speed=(1.2+Math.random()*5.2)*force*f.depth
    f.vx=Math.cos(angle)*speed+(Math.random()-.5)*2
    f.vy=-Math.abs(Math.sin(angle)*speed)-Math.random()*3
  }
}
export function stepFlakes(flakes:Flake[],dt:number,width:number,height:number,time:number,mound:Float32Array,storm:number) {
  let energy=0
  const drag=Math.pow(THEME.airDrag,dt*60)
  for(const f of flakes) {
    const n=turbulence(f.x,f.y,time+f.phase)*storm
    f.vx=(f.vx+n*7*f.depth*dt)*drag
    f.vy=(f.vy+THEME.gravity*f.depth*dt)*drag
    f.x+=(f.vx+n*5)*dt*18
    f.y+=f.vy*dt*18
    const dx=f.x-width/2,dy=f.y-height/2,dist=Math.hypot(dx,dy),limit=width*.485
    if(dist>limit) {
      const nx=dx/(dist||1),ny=dy/(dist||1)
      f.x=width/2+nx*(limit-1);f.y=height/2+ny*(limit-1)
      const dot=f.vx*nx+f.vy*ny
      f.vx-=1.55*dot*nx;f.vy-=1.55*dot*ny
    }
    const col=Math.max(0,Math.min(mound.length-1,Math.floor(f.x/2)))
    const floor=height*.82-mound[col]
    if(f.y>floor) {
      mound[col]=Math.min(height*.09,mound[col]+f.r*.08)
      f.y=height*.18+Math.random()*height*.12;f.vy=0.3+Math.random()*.5
    }
    const terminal=dt>0?THEME.gravity*f.depth*dt/(1-drag):0
    energy+=(f.vx*f.vx+(f.vy-terminal)*(f.vy-terminal))*f.depth
  }
  return energy/Math.max(1,flakes.length)
}
