const $=id=>document.getElementById(id);
window.mactroll.onScene(scene=>{
 document.body.dataset.theme=scene.theme||'midnight';document.body.dataset.effect=scene.effect||'custom';
 $('title').textContent=scene.title||'Surprise!';$('message').textContent=scene.message||'Just a prank!';
 $('scene-card').className='scene-card anim-'+(scene.animation||'float');
 $('symbol').textContent=scene.effect==='achievement'?'🏆':scene.effect==='disco'?'♫':scene.effect==='error'?'⚠':'✦';
 if(scene.image){$('scene-image').src=scene.image;$('scene-image').classList.remove('hidden');}
 if(scene.audio){$('scene-audio').src=scene.audio;$('scene-audio').classList.remove('hidden');$('scene-audio').play().catch(()=>{});}
 const effects=$('effects');effects.className='scene-effects effect-'+(scene.effect||'custom');
 if(scene.effect==='confetti'||scene.effect==='explosion'||scene.effect==='emoji'){for(let i=0;i<36;i++){const bit=document.createElement('span');bit.textContent=scene.effect==='emoji'?['😂','✨','🎉','💀','🍕'][i%5]:'✦';bit.style.left=(Math.random()*100)+'%';bit.style.animationDelay=(Math.random()*4)+'s';effects.appendChild(bit);}}
});
$('close').addEventListener('click',()=>window.close());document.addEventListener('keydown',e=>{if(e.key==='Escape')window.close();});
