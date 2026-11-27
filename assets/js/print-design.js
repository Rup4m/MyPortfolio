/* New visual effects only: no changes to the existing animation engines. */
(function(){
 'use strict';
 var root=document.documentElement, hero=document.querySelector('.hero'), cursor=document.querySelector('[data-cursor-root]'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover: hover) and (pointer: fine)');
 var heading='.work__title,.design-show__title,.dev-show__title,.toolbox__title,.cv__title,.hire__title,.contact__title,.works-hero__title,.works-cta__title';
 var frame=heading+',.dproj__media,.dev-card__preview,.wcard__media,.svc,.more-card';
 var observer='IntersectionObserver' in window?new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('print-inview');observer.unobserve(e.target);}});},{threshold:.08}):null;
 function decorate(scope){scope.querySelectorAll(frame).forEach(function(el){if(el.classList.contains('print-frame'))return;el.classList.add('print-frame');if(el.matches(heading))el.classList.add('print-heading');if(observer&&!reduced.matches)observer.observe(el);else el.classList.add('print-inview');});}
 decorate(document);
 var grid=document.querySelector('[data-works-grid]');
 if(grid&&'MutationObserver' in window)new MutationObserver(function(){decorate(grid);}).observe(grid,{childList:true,subtree:true});
 var scheduled=false;
 function scroll(){if(scheduled)return;scheduled=true;requestAnimationFrame(function(){var max=root.scrollHeight-window.innerHeight;root.style.setProperty('--page-progress',max>0?Math.min(1,Math.max(0,window.scrollY/max)):0);scheduled=false;});}
 window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);scroll();
 var seam=50;
 function setSeam(value){seam=value;if(hero)hero.style.setProperty('--seam',value.toFixed(2)+'%');}
 window.addEventListener('pointermove',function(e){if(!fine.matches)return;var onHero=hero&&hero.getBoundingClientRect().bottom>e.clientY;var designer=onHero?e.clientX/window.innerWidth*100>seam:!!(e.target.closest&&e.target.closest('.design-show,.wcard--design,.wcard--ui,[data-theme="dark"]'));if(cursor)cursor.style.setProperty('--cursor-print',designer?'#E1140A':'#F3EFE9');if(onHero&&!reduced.matches)hero.dataset.seamTarget=String(50+(e.clientX/window.innerWidth-.5)*24);},{passive:true});
 if(hero){hero.addEventListener('pointerleave',function(){hero.dataset.seamTarget='50';});if(!fine.matches&&!reduced.matches){var start=performance.now(), visible=true, pending=false;function sway(t){pending=false;if(reduced.matches||fine.matches||!visible)return;if(hero.getBoundingClientRect().bottom>0)hero.dataset.seamTarget=String(50+4*Math.sin((t-start)/1500));pending=true;requestAnimationFrame(sway);}if('IntersectionObserver' in window)new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;if(visible&&!pending){pending=true;requestAnimationFrame(sway);}}).observe(hero);pending=true;requestAnimationFrame(sway);}}
 var links=Array.from(document.querySelectorAll('.nav__link[href^="#"]'));
 if(links.length&&'IntersectionObserver' in window){var navObserver=new IntersectionObserver(function(entries){entries.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(a){if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});});},{rootMargin:'-20% 0px -60% 0px'});links.forEach(function(a){var target=document.getElementById(a.hash.slice(1));if(target)navObserver.observe(target);});}
})();

/* Dark scratch refinements — independent of original scroll engine. */
(function(){
 'use strict';
 var reduced=matchMedia('(prefers-reduced-motion: reduce)'), header=document.querySelector('.header');
 var bands=Array.from(document.querySelectorAll('.identity-band')).map(function(el){return {el:el,track:el.querySelector('.identity-band__track'),x:0,paused:false,visible:true,width:0};});
 bands.forEach(function(b){if('IntersectionObserver' in window)new IntersectionObserver(function(e){b.visible=e[0].isIntersecting;}).observe(b.el);b.el.addEventListener('mouseenter',function(){b.paused=true;});b.el.addEventListener('mouseleave',function(){b.paused=false;});});
 var headings=document.querySelectorAll('.work__title,.design-show__title,.dev-show__title,.toolbox__title,.cv__title,.hire__title,.contact__title,.works-hero__title,.works-cta__title');
 headings.forEach(function(h,i){h.dataset.printNumber=String(i+1).padStart(2,'0');var n=document.createElement('span');n.className='print-number';n.setAttribute('aria-hidden','true');n.textContent=h.dataset.printNumber;h.appendChild(n);});
 var process=document.querySelector('.process');if(process){if('IntersectionObserver' in window&&!reduced.matches){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){process.classList.add('print-inview');io.disconnect();}});io.observe(process);}else process.classList.add('print-inview');}
 document.querySelectorAll('[data-showcase-current]').forEach(function(el){new MutationObserver(function(){if(reduced.matches)return;el.classList.remove('print-flip');requestAnimationFrame(function(){el.classList.add('print-flip');});}).observe(el,{childList:true,characterData:true,subtree:true});});
 function invalidateWidths(){bands.forEach(function(b){b.width=0;});}window.addEventListener('resize',invalidateWidths);if(document.fonts)document.fonts.ready.then(invalidateWidths);
 var lastY=window.scrollY,lastT=performance.now(),velocity=0;
 function tick(delta,t){var dt=Math.min(40,delta*16.667);lastT=t;var y=window.scrollY;velocity+=(Math.min(30,Math.abs(y-lastY)/Math.max(.5,delta)) - velocity)*window.RD.damp(.09,delta);lastY=y;if(header)header.classList.toggle('print-scrolled',y>window.innerHeight*.8);bands.forEach(function(b){if(!b.track||!b.visible)return;if(reduced.matches){b.track.style.transform='none';return;}if(b.paused)return;var w=b.width||(b.width=b.track.scrollWidth/2);if(!w)return;b.x=(b.x+dt*(.075+velocity*.008))%w;b.track.style.transform='translate3d('+(-b.x)+'px,0,0) skewX('+Math.min(8,velocity*.25)+'deg)';});}
 window.RD.ticker.add(tick);
})();
