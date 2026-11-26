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
 window.addEventListener('pointermove',function(e){if(!fine.matches)return;var onHero=hero&&hero.getBoundingClientRect().bottom>e.clientY;var designer=onHero?e.clientX/window.innerWidth*100>seam:!!(e.target.closest&&e.target.closest('.design-show,.wcard--design,.wcard--ui,[data-theme="dark"]'));if(cursor)cursor.style.setProperty('--cursor-print',designer?'#E1140A':'#0B0B0B');if(onHero&&!reduced.matches)setSeam(50+(e.clientX/window.innerWidth-.5)*24);},{passive:true});
 if(hero){hero.addEventListener('pointerleave',function(){setSeam(50);});if(!fine.matches&&!reduced.matches){var start=performance.now();function sway(t){if(reduced.matches||fine.matches)return;if(hero.getBoundingClientRect().bottom>0)setSeam(50+4*Math.sin((t-start)/1500));requestAnimationFrame(sway);}requestAnimationFrame(sway);}}
 var links=Array.from(document.querySelectorAll('.nav__link[href^="#"]'));
 if(links.length&&'IntersectionObserver' in window){var navObserver=new IntersectionObserver(function(entries){entries.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(a){if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});});},{rootMargin:'-20% 0px -60% 0px'});links.forEach(function(a){var target=document.getElementById(a.hash.slice(1));if(target)navObserver.observe(target);});}
})();
