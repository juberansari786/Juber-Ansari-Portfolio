// Anisotropic highlights, a dark brushed face and a thin polished bevel.
export const vertex = `
attribute vec3 fold;
varying vec3 vFold;
varying vec3 vPosition;
void main() {
  vFold = fold;
  vec4 p = modelViewMatrix * vec4(position,1.);
  vPosition = p.xyz;
  gl_Position = projectionMatrix * p;
}`

export const fragment = `
varying vec3 vFold;
varying vec3 vPosition;
uniform float uShift;
void main() {
  float t=vFold.x, across=vFold.y, i=vFold.z;
  vec3 n=normalize(cross(dFdx(vPosition),dFdy(vPosition)));
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float q=t*13.+i*.65+uShift*1.6+r.x*.42+r.y*.35;
  float rim=1.-smoothstep(.0,.075,across);
  float light=pow(.5+.5*cos(q-.6),6.);
  float edge=pow(.5+.5*cos(q+1.25),3.);
  float flare=pow(.5+.5*cos(q*1.7+i*.6),24.);
  vec3 c=vec3(.055,.032,.045)+vec3(.19,.11,.12)*light;
  c+=vec3(.43,.005,.017)*edge*(.12+across*.58);
  c*=.52+.48*smoothstep(0.,.8,across);
  c+=rim*(vec3(.46,.023,.035)+vec3(.58,.26,.22)*flare)*(.25+1.4*edge);
  c+=vec3(.53,.43,.41)*pow(across,32.)*(.07+.72*light);
  c+=vec3(.56,.007,.035)*smoothstep(.92,1.,i)*(.28+.9*edge);
  c+=vec3(.23,.095,.08)*flare*pow(across,4.);
  gl_FragColor=vec4(c,1.);
}`
