export const penState={
  curves:[[[.055,.61],[.22,.04],[.70,.91],[.945,.25]],[[.10,.23],[.41,.84],[.68,.04],[.92,.67]]],
  home:[.70,.91],handle:[.70,.91],target:[.70,.91],pointer:[.5,.5],dragging:false,paused:matchMedia('(prefers-reduced-motion:reduce)').matches,
  discipline:'ai',color:[.69,.55,1],clock:0,progress:0,visible:true
};
export const palettes={ai:[[.69,.55,1],[.28,.88,.81],[1,.49,.79]],three:[[1,.278,.075]],motion:[[.6,.6,1]],edit:[[.918,.467,1]]};
export function cubic(c,t){let a=1-t;return [a*a*a*c[0][0]+3*a*a*t*c[1][0]+3*a*t*t*c[2][0]+t*t*t*c[3][0],a*a*a*c[0][1]+3*a*a*t*c[1][1]+3*a*t*t*c[2][1]+t*t*t*c[3][1]]}
export function tangent(c,t){let a=1-t;return [3*a*a*(c[1][0]-c[0][0])+6*a*t*(c[2][0]-c[1][0])+3*t*t*(c[3][0]-c[2][0]),3*a*a*(c[1][1]-c[0][1])+6*a*t*(c[2][1]-c[1][1])+3*t*t*(c[3][1]-c[2][1])]}
export function aiColor(phase){let p=((phase%3)+3)%3,i=Math.floor(p),t=p-i;t=t*t*(3-2*t);return palettes.ai[i].map((v,n)=>v+(palettes.ai[(i+1)%3][n]-v)*t)}
