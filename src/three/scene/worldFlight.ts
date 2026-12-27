import {MathUtils} from 'three';
import type {DivisionId} from '../../config/universeData';

const ids = ['agency','studio','training','podcast'] as const;

// Retarget from the currently displayed pose, including a partially completed
// flight. A division-to-division change never brings the central sphere back.
export class WorldFlight {
  readonly weights = {agency:0,studio:0,training:0,podcast:0};
  private readonly from = {...this.weights};
  private target: DivisionId | null | undefined;
  private progress = 1;
  private duration = .82;

  get moving() { return this.progress < 1; }

  advance(target: DivisionId | null, dt:number, motion:boolean) {
    if(this.target !== target) {
      Object.assign(this.from,this.weights);
      this.duration = this.target && target ? .94 : .82;
      this.progress = this.target === undefined ? 1 : 0;
      this.target = target;
    }
    this.progress = motion ? Math.min(1,this.progress + dt / this.duration) : 1;
    const t = MathUtils.smootherstep(this.progress,0,1);
    let focus = 0;
    for(const id of ids) {
      this.weights[id] = MathUtils.lerp(this.from[id], Number(id===target), t);
      focus += this.weights[id];
    }
    return Math.min(1,focus);
  }
}
