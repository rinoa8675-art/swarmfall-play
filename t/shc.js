/* 셰이더만 따로 만들어 걸리는 시간을 잰다. 아무것도 그리지 않는다: await SHC(목록, 한도 ms) */
window.SHC=async(src,names,lim)=>{const c=document.createElement('canvas');c.width=c.height=16;const gl=c.getContext('webgl2',{powerPreference:'high-performance'});if(!gl)return'gl 없음';let lost=0;c.addEventListener('webglcontextlost',()=>{lost=performance.now()});
const ex=gl.getExtension('KHR_parallel_shader_compile'),out={};for(const e of['EXT_color_buffer_float','EXT_color_buffer_half_float','OES_texture_float_linear'])gl.getExtension(e);if(!ex)return'병렬 확장 없음';
for(const n of names){const[v,f]=src[n],t0=performance.now(),mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},a=mk(gl.VERTEX_SHADER,v),b=mk(gl.FRAGMENT_SHADER,f),p=gl.createProgram();gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);gl.flush();
 let ok=false;while(performance.now()-t0<lim){await new Promise(r=>setTimeout(r,10));if(lost)break;if(gl.getProgramParameter(p,ex.COMPLETION_STATUS_KHR)){ok=true;break}}
 out[n]=Math.round(performance.now()-t0)+(ok?'':' 못 끝냄')+(lost?' 끊김':'');if(ok){if(!gl.getProgramParameter(p,gl.LINK_STATUS))out[n]+=' 오류 '+(gl.getProgramInfoLog(p)||'').slice(0,300)+(gl.getShaderInfoLog(b)||'').slice(0,300);gl.deleteProgram(p)}else break}
return JSON.stringify({out,lost})};
