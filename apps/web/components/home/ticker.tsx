export default function Ticker() {
  return (
    <div className="ticker">
      <div className="ticker-track">
        {Array.from({ length: 2 }, (_, n) => (
          <div className="ticker-group" key={n}>
            <span>BUILT FOR VOICE AI</span>
            <b>·</b>
            <span>PRIORITY FIRST</span>
            <b>·</b>
            <span>WORKER AWARE</span>
            <b>·</b>
            <span>MEASURE WHAT YOU RUN</span>
            <b>·</b>
            <span>NO GPU REQUIRED TO START</span>
            <b>·</b>
          </div>
        ))}
      </div>
    </div>
  );
}
