const Bone = (props) => <span className="skeleton" style={props} />

// Shapes that stand in for the page while its content loads.
export function SiteSkeleton() {
  return <div role="status" aria-label="Loading">
    <div className="top"><div className="wrap top-in"><Bone width={240} height={18} /></div></div>
    <div className="hero on-dark"><div className="wrap hero-in">
      <div className="bones"><Bone width="85%" height={72} /><Bone width="60%" height={72} /><Bone width="70%" height={22} /><Bone width="95%" height={16} /><Bone width="88%" height={16} /><Bone width={150} height={46} /></div>
      <div className="bones center"><Bone width="min(340px, 100%)" aspectRatio="4 / 5" /></div>
    </div></div>
    <div className="wrap block"><Bone width={200} height={40} />
      <div className="tiles">{[0, 1, 2].map((i) => <Bone key={i} width="100%" height={320} />)}</div></div>
  </div>
}
export function DeskSkeleton() {
  return <div className="desk" role="status" aria-label="Loading">
    <div className="side on-dark"><Bone width="80%" height={24} /><div className="bones side-bones">{[...Array(8)].map((_, i) => <Bone key={i} width="100%" height={36} />)}</div></div>
    <div className="editor"><Bone width="min(360px, 80%)" height={56} /><Bone width="min(640px, 100%)" height={46} /><Bone width="100%" height={300} /></div>
  </div>
}
