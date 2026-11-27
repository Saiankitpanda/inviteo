'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import styles from './HomeDemoAnimation.module.css';

const SCENES = [
  { label: 'The plan', left: [{name:'Riya',text:'We need a proper catch-up next weekend.'},{name:'Kabir',text:'yes please! somewhere with good food?'}], right: [{name:'Arjun',text:'Rooftop dinner at mine? 🌿'},{name:'Riya',text:'send the details, I’m in!'}] },
  { label: 'The replies', left: [{name:'Kabir',text:'RSVP’d! Can I bring a friend?'} ,{name:'Arjun',text:'Of course, added a +1 option.'}], right: [{name:'Riya',text:'Going! I put my veggie note in.'},{name:'Kabir',text:'No need for 50 more messages 😂'}] },
  { label: 'The day arrives', left: [{name:'Arjun',text:'See you at 7:30, terrace door is open.'},{name:'Riya',text:'Just added it to my calendar.'}], right: [{name:'Kabir',text:'On my way! Bringing the playlist.'},{name:'Riya',text:'Finally, all of us together 🫶'}] },
];

function Messages({ messages }: { messages: {name:string;text:string}[] }) {
  return <ul className={styles.messages}>{messages.map(({name,text}) => (
    <li key={text} className={styles.message}>
      <span className={styles.avatar} aria-hidden="true">{name[0]}</span>
      <div><span className={styles.name}>{name}</span><p>{text}</p></div>
    </li>
  ))}</ul>;
}

export function HomeDemoAnimation() {
  const [index,setIndex] = useState(0);
  const [playing,setPlaying] = useState(true);
  const [visible,setVisible] = useState(false);
  const [reduced,setReduced] = useState(false);
  const [scrolling,setScrolling] = useState(false);
  const [hovered,setHovered] = useState(false);
  const [tabVisible,setTabVisible] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const active = playing && visible && !reduced && !scrolling && !hovered && tabVisible;
  const scene = SCENES[index];

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReduced(query.matches); if(query.matches) setPlaying(false); };
    update(); query.addEventListener('change',update);
    return () => query.removeEventListener('change',update);
  },[]);
  useEffect(() => {
    if(!sectionRef.current) return;
    if(typeof IntersectionObserver === 'undefined'){setVisible(true);return;}
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= .25)),{threshold:[0,.25]});
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  },[]);
  useEffect(() => {
    let timer:number|undefined;
    const onScroll = () => {setScrolling(true);window.clearTimeout(timer);timer=window.setTimeout(()=>setScrolling(false),250);};
    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility(); window.addEventListener('scroll',onScroll,{passive:true}); document.addEventListener('visibilitychange',onVisibility);
    return () => {window.clearTimeout(timer);window.removeEventListener('scroll',onScroll);document.removeEventListener('visibilitychange',onVisibility);};
  },[]);
  useEffect(() => {
    if(!active) return;
    const timer=window.setTimeout(()=>setIndex(i=>(i+1)%SCENES.length),6500);
    return () => window.clearTimeout(timer);
  },[active,index]);

  const navigate=(next:number)=>{setPlaying(false);setIndex((next+SCENES.length)%SCENES.length);};

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Example of friends sharing an Inviteo invitation" data-running={active}
      onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(true);}}
      onPointerLeave={()=>setHovered(false)}
      onFocusCapture={()=>setPlaying(false)}>
      <div className={styles.scene}>
        <div className={styles.left} key={`l-${index}`}><Messages messages={scene.left}/></div>
        <div className={styles.invite}>
          <EventPreview3D title="Rooftop Supper" description="Sat · 7:30 PM · Indiranagar" startAt="2026-12-12T14:00:00Z" accentColor="#263d30" coverPath="/assets/covers/festival.svg" href="/sample?theme=rooftop" actionLabel="Open invitation" editorial />
          <span className={styles.ticketCaption}>A little invitation, a lot to look forward to.</span>
        </div>
        <div className={styles.right} key={`r-${index}`}><Messages messages={scene.right}/></div>
      </div>
      <footer className={styles.footer}>
        <span className={styles.notice}>Illustrative demo · {scene.label}</span>
        <div className={styles.controls}>
          <button type="button" onClick={()=>navigate(index-1)} aria-label="Previous scene"><ArrowLeft size={16}/></button>
          {SCENES.map((s,i)=><button key={s.label} type="button" onClick={()=>navigate(i)} aria-label={s.label} aria-current={i===index?'step':undefined} className={i===index?styles.current:''}><span className={styles.dot}/></button>)}
          {!reduced && <button type="button" onClick={()=>setPlaying(p=>!p)} aria-label={playing?'Pause demo':'Play demo'}>{playing?<Pause size={16}/>:<Play size={16}/>}</button>}
          <button type="button" onClick={()=>navigate(index+1)} aria-label="Next scene"><ArrowRight size={16}/></button>
        </div>
      </footer>
    </section>
  );
}
