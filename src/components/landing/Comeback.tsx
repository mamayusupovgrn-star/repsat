import { useState } from "react";
import { Ball } from "./Ball";

/**
 * The logo's three bars as steps: a missed question bounces up them and turns into one you own.
 * landing.css moves it: three climbs, then it rests at the top. With reduced motion it only rests there.
 */
export function Comeback() {
  const [climb, setClimb] = useState(0);
  return (
    <div className="l-stairs">
      <div className="l-stair l-stair-1" aria-hidden="true">Today</div>
      <div className="l-stair l-stair-2" aria-hidden="true">Day 3</div>
      <div className="l-stair l-stair-3" aria-hidden="true">Day 7</div>
      <button type="button" className="l-miss" onClick={() => setClimb(climb + 1)}>Miss one</button>
      {/* A new key starts the climb over */}
      <div className="l-climb-x" key={climb} aria-hidden="true">
        <div className="l-climb-y">
          <div className="l-climb-squash">
            <Ball is="miss" className="l-face-1" />
            <Ball is="hit" className="l-face-2" />
            <Ball is="done" className="l-face-3" />
          </div>
        </div>
      </div>
    </div>
  );
}
