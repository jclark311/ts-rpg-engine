import type { Behavior } from "../Behavior";
import { BehaviorStatus } from "../BehaviorStatus";
import { ParallelSuccessPolicy } from "../../../Combinators/Actions/ParallelPolicy";

export class ParallelBehavior<T> implements Behavior<T> {
    private readonly statuses: BehaviorStatus[];

    constructor(
        private readonly children: readonly Behavior<T>[],

        private readonly policy: ParallelSuccessPolicy =
            ParallelSuccessPolicy.RequireAll
    ) {
        this.statuses = children.map(
            () => BehaviorStatus.Running
        );
    }

    tick(context: T): BehaviorStatus {
        for (let i = 0; i < this.children.length; i++) {
            if (this.statuses[i] === BehaviorStatus.Running) {
                this.statuses[i] =
                    this.children[i].tick(context);
            }
        }

        const successes = this.statuses.filter(
            status => status === BehaviorStatus.Success
        ).length;

        const failures = this.statuses.filter(
            status => status === BehaviorStatus.Failure
        ).length;

        if (this.policy === ParallelSuccessPolicy.RequireAll) {
            if (failures > 0) {
                return this.finish(BehaviorStatus.Failure);
            }

            if (successes === this.children.length) {
                return this.finish(BehaviorStatus.Success);
            }
        } else {
            if (successes > 0) {
                return this.finish(BehaviorStatus.Success);
            }

            if (failures === this.children.length) {
                return this.finish(BehaviorStatus.Failure);
            }
        }

        return BehaviorStatus.Running;
    }

    private finish(status: BehaviorStatus): BehaviorStatus {
        this.reset();
        return status;
    }

    reset(): void {
        this.statuses.fill(BehaviorStatus.Running);

        for (const child of this.children) {
            child.reset();
        }
    }
}

// NPC patrol example
// const patrolBehavior = new ParallelBehavior<NPCContext>([
//     new FollowPatrolPathBehavior(),
//     new PlayWalkingAnimationBehavior(),
//     new ScanForEnemiesBehavior()
// ], ParallelSuccessPolicy.RequireOne);