// Chromatic metal over the alpha of an image. The edge softening is computed once on a 2D canvas, so
// each frame only costs the noise itself. Runs only while on screen.
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAGMENT = `
precision highp float;
uniform vec2 u_res;
uniform sampler2D u_mask;
uniform float u_phase, u_evo, u_angle;
const float TILE = 8.0;
const float LIGHT = 0.98;
const float DARK = 0.039;
float hash3(vec3 p){ vec3 q=fract(p*vec3(0.1031,0.1030,0.0973)); q+=dot(q,q.yxz+33.33); return fract((q.x+q.y)*q.z); }
float wrapTile(float v){ return v-floor(v/TILE)*TILE; }
float noise3(vec3 p){
  vec3 i=floor(p), f=fract(p), s=f*f*(3.0-2.0*f);
  float x0=wrapTile(i.x), x1=wrapTile(i.x+1.0), z0=wrapTile(i.z), z1=wrapTile(i.z+1.0), y0=i.y, y1=i.y+1.0;
  return mix(
    mix(mix(hash3(vec3(x0,y0,z0)),hash3(vec3(x1,y0,z0)),s.x), mix(hash3(vec3(x0,y1,z0)),hash3(vec3(x1,y1,z0)),s.x), s.y),
    mix(mix(hash3(vec3(x0,y0,z1)),hash3(vec3(x1,y0,z1)),s.x), mix(hash3(vec3(x0,y1,z1)),hash3(vec3(x1,y1,z1)),s.x), s.y),
    s.z);
}
float ramp(float t){
  if(t<=0.18) return LIGHT;
  if(t<0.43) return mix(LIGHT,DARK,(t-0.18)/0.25);
  if(t<0.55) return LIGHT;
  if(t<0.70) return DARK;
  return LIGHT;
}
float lookup(float h, float fw){
  float w=fract(h-0.58);
  float blend=clamp(min(w,1.0-w)/(max(fw,1e-5)*1.5),0.0,1.0);
  float other=w>0.5?w-1.0:w+1.0;
  return mix(ramp(clamp(other,0.0,1.0)),ramp(w),blend);
}
float heightAt(vec2 frag){
  vec2 uv=vec2(frag.x/u_res.x, 1.0-frag.y/u_res.y);
  float a=texture2D(u_mask, uv).a;
  vec2 c=uv-0.5;
  float ca=cos(u_angle), sa=sin(u_angle);
  vec2 r=vec2(c.x*ca-c.y*sa, c.x*sa+c.y*ca)+0.5;
  vec3 b=vec3(r.x/0.44+u_phase, r.y/0.44/3.16, 0.37+u_evo);
  float e=0.0114;
  float n=noise3(b);
  float dx=noise3(b+vec3(e,0,0))-noise3(b-vec3(e,0,0));
  float dy=noise3(b+vec3(0,e,0))-noise3(b-vec3(0,e,0));
  float grain=(hash3(vec3(floor(r*900.0),1.0))*2.0-1.0)*0.012;
  return clamp(mix(0.5,n*a,1.87)+(dx+dy)*0.28+grain*a, 0.0, 1.0);
}
void main(){
  vec2 p=gl_FragCoord.xy;
  float a=texture2D(u_mask, vec2(p.x/u_res.x, 1.0-p.y/u_res.y)).a;
  float soft=smoothstep(0.45,0.55,a);
  if(a<0.02){ gl_FragColor=vec4(0.0); return; }
  float h=heightAt(p);
  float d=(abs(heightAt(p+vec2(1,0))-h)+abs(heightAt(p+vec2(0,1))-h))*3.0;
  float v=0.0;
  for(int k=0;k<4;k++){ v+=lookup(h*3.0+((float(k)+0.5)/4.0-0.5)*d, d); }
  v/=4.0;
  gl_FragColor=vec4(vec3(v)*soft, soft);
}`

export function runMetal(box) {
  const canvas = box.querySelector('canvas')
  const img = box.querySelector('img')
  // Phones keep the still image: at that size the live surface only reads as noise.
  if (!canvas || !img || matchMedia('(prefers-reduced-motion: reduce), (max-width: 48rem)').matches) return

  const setup = async () => {
    const source = new Image()
    source.src = img.getAttribute('src')
    await source.decode()
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
    if (!gl) return
    const shader = (type, code) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, code)
      gl.compileShader(s)
      return s
    }
    const program = gl.createProgram()
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    const uniform = (n) => gl.getUniformLocation(program, n)
    const res = uniform('u_res'), phase = uniform('u_phase'), evo = uniform('u_evo'), angle = uniform('u_angle')

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      const w = Math.round(box.clientWidth * dpr)
      const h = Math.round(box.clientHeight * dpr)
      if (!w || !h || (canvas.width === w && canvas.height === h)) return
      canvas.width = w
      canvas.height = h
      const flat = document.createElement('canvas')
      flat.width = w
      flat.height = h
      const ctx = flat.getContext('2d')
      ctx.filter = `blur(${Math.max(1, w / 520)}px)`
      ctx.drawImage(source, 0, 0, w, h)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat)
      gl.viewport(0, 0, w, h)
      gl.uniform2f(res, w, h)
    }
    new ResizeObserver(resize).observe(box)
    resize()

    let pointer = 0
    let eased = 0
    addEventListener('pointermove', (e) => (pointer = e.clientX / innerWidth - 0.5), { passive: true })
    let frame = 0
    let last = 0
    const draw = (now) => {
      frame = requestAnimationFrame(draw)
      if (now - last < 32) return // 30 frames a second is plenty for slow metal
      last = now
      eased += (pointer - eased) * 0.06
      gl.uniform1f(phase, -0.32 + now * 0.00004 + eased * 0.9)
      gl.uniform1f(evo, -0.96 + now * 0.00009)
      gl.uniform1f(angle, 0.82 + eased * 0.35)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      box.setAttribute('data-live', '')
    }
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    }).observe(box)
  }

  // Nothing is compiled until the footer is close.
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      setup().catch(() => {})
    },
    { rootMargin: '600px' },
  )
  near.observe(box)
}
