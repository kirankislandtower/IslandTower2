import styles from './flange.module.css';

const bolts = Array.from({length: 12}, (_, i) => {
  const angle = i * Math.PI / 6;
  return [Math.round(81 * Math.cos(angle)), Math.round(81 * Math.sin(angle))];
});

function circle(x: number, y: number, r: number) {
  return `M${x-r},${y}a${r},${r} 0 1,0 ${2*r},0a${r},${r} 0 1,0 ${-2*r},0Z`;
}

const plate = circle(0,0,98) + circle(0,0,55) + bolts.map(([x,y]) => circle(x,y,6)).join('');

// Shared perforated faces, separated in depth around a red sealing ring.
export default function Flange() {
  return <div aria-hidden="true" className={styles.stage} dir="ltr">
    <svg width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="flange-steel" x2=".85" y2=".65">
          {['#575d62','#faf9f5','#898d91','#dedfdd','#53565b','#e6e5df','#999da0'].map((color,i)=>
            <stop key={i} offset={i/6} stopColor={color}/>)}
        </linearGradient>
        <path id="flange-profile" fillRule="evenodd" d={plate}/>
      </defs>
    </svg>
    <div className={styles.stack}>
      {[-1,1].map(side=><div key={side} className={side===1 ? styles.front : styles.back}>
        {Array.from({length:9},(_,i)=><svg key={i} viewBox="-100 -100 200 200" style={{transform:`translateZ(${(i-4)*.75}cqw)`}}>
          <use href="#flange-profile" fill={i===8?'url(#flange-steel)':'#43474a'} stroke={i===8||i===0?'#e9e9e6':'#55595c'} strokeWidth=".55"/>
          {i===8 && [57,59,63,65,95].map(r=><circle key={r} r={r} fill="none" stroke="#2227" strokeWidth=".45"/>)}
        </svg>)}
      </div>)}
      <svg viewBox="-100 -100 200 200"><circle r="64" fill="none" stroke="#ed1c25" strokeWidth="16"/></svg>
    </div>
  </div>;
}
