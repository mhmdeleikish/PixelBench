
'use strict';
const $ = id => document.getElementById(id);
const num = id => Number($(id).value);
const stats = entries => '<div class="stats">' + entries.map(([k,v]) =>
  '<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
const table = (heads, rows) => '<div class="scroll"><table><thead><tr>'+
  heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
  rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function refresh() {
  $('error').textContent='';
  try { render(); }
  catch(e) { $('result').replaceChildren(); $('error').textContent=e.message; }
}

const source=document.createElement('canvas'), ctx=source.getContext('2d',{willReadFrequently:true});
function sample(){
  source.width=640; source.height=480;
  const sky=ctx.createLinearGradient(0,0,0,480);
  sky.addColorStop(0,'#f5ae7d');sky.addColorStop(1,'#fff1bd');
  ctx.fillStyle=sky;ctx.fillRect(0,0,640,480);
  ctx.fillStyle='#fff1c8';ctx.beginPath();ctx.arc(417,138,86,0,Math.PI*2);ctx.fill();
  ['#d56e46','#934440','#513544','#1a323b'].forEach((c,i)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,480);
    for(let x=0;x<=640;x+=4)ctx.lineTo(x,210+i*63+54*Math.sin(x/95+i)+12*Math.cos(x/26));
    ctx.lineTo(640,480);ctx.fill();
  });
}
sample();
function filter(src,op,mix){
  const {width:w,height:h,data:d}=src,out=new ImageData(w,h);
  const gray=new Float32Array(w*h);
  for(let i=0;i<gray.length;i++)gray[i]=.299*d[4*i]+.587*d[4*i+1]+.114*d[4*i+2];
  const k=op==='Gaussian blur'?[1,2,1,2,4,2,1,2,1]:[0,-1,0,-1,5,-1,0,-1,0];
  const sx=[-1,0,1,-2,0,2,-1,0,1],sy=[-1,-2,-1,0,0,0,1,2,1];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    let r=0,g=0,b=0,gx=0,gy=0;
    if(op==='Grayscale'||op==='Threshold')r=g=b=op==='Threshold'?(gray[i]>=128?255:0):gray[i];
    else {
      for(let j=0;j<9;j++){
        const p=Math.max(0,Math.min(h-1,y+Math.floor(j/3)-1))*w+Math.max(0,Math.min(w-1,x+j%3-1));
        if(op==='Sobel edges'){gx+=gray[p]*sx[j];gy+=gray[p]*sy[j]}
        else {r+=d[p*4]*k[j];g+=d[p*4+1]*k[j];b+=d[p*4+2]*k[j]}
      }
      if(op==='Sobel edges')r=g=b=Math.hypot(gx,gy);
      if(op==='Gaussian blur'){r/=16;g/=16;b/=16}
    }
    for(let c=0;c<3;c++)out.data[i*4+c]=d[i*4+c]*(1-mix)+Math.min(255,Math.max(0,c===0?r:c===1?g:b))*mix;
    out.data[i*4+3]=d[i*4+3];
  }
  return out;
}
function render(){
  const w=source.width,h=source.height;
  $('pct').textContent=num('mix')+'%';
  const frame=(id,label)=>'<div><h2>'+label+'</h2><canvas id="'+id+'" width="'+w+'" height="'+h+'"></canvas></div>';
  $('result').innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:14px">'+frame('before','Original')+frame('after',$('op').value)+'</div>'+
    stats([['Pixels',w+' × '+h],['Effect mix',num('mix')+'%']])+'<small>Longest side limited to 1200 px · Border pixels repeated</small>';
  $('before').getContext('2d').drawImage(source,0,0);
  $('after').getContext('2d').putImageData(filter(ctx.getImageData(0,0,w,h),$('op').value,num('mix')/100),0,0);
}
$('file').onchange=async()=>{
  const f=$('file').files[0];if(!f)return;
  try{
    const img=await createImageBitmap(f), s=Math.min(1,1200/Math.max(img.width,img.height));
    source.width=Math.max(1,Math.round(img.width*s));source.height=Math.max(1,Math.round(img.height*s));
    ctx.drawImage(img,0,0,source.width,source.height);img.close();refresh();
  }catch{$('error').textContent='Unable to decode this image.'}
};
$('mix').oninput=$('op').onchange=refresh;
$('reset').onclick=()=>{$('file').value='';sample();refresh()};
$('save').onclick=()=>{const a=document.createElement('a');a.download='filtered.png';a.href=$('after').toDataURL();a.click()};

refresh();
