export function ArenaBackground() {
  return (
    <div aria-hidden="true" className="arena-bg">
      <div className="arena-grid" />
      <div className="arena-orb arena-orb--paper" />
      <div className="arena-orb arena-orb--scissors" />
      <div className="arena-orb arena-orb--rock" />
    </div>
  );
}
