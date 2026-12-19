import { Character } from '../Character/Character';
import { TilemapSystem } from '../World/TilemapSystem';
import { GameClock } from './GameClock';

export class GameEngine {
    private running = false;
    private lastTime = 0;

    private keys = new Set<string>();
	private frame: number | null = null;
	private last = 0;
  	private down = (e: KeyboardEvent) => {
    	if (e.key.startsWith('Arrow')) {
      		e.preventDefault();
      		this.keys.add(e.key);
    	}
  	};

  	private up = (e: KeyboardEvent) => {
    	this.keys.delete(e.key);
  	};

  	private blur = () => this.keys.clear();

    constructor(
        private readonly clock: GameClock,
        private readonly characters: Character[]
    ) {}

    start(): void {
        if (this.running) {
            return;
        }

        window.addEventListener('keydown', this.down);
        window.addEventListener('keyup', this.up);
        window.addEventListener('blur', this.blur);

        this.running = true;
        this.lastTime = performance.now();

        requestAnimationFrame(this.loop);
    }

    stop(): void {
        this.running = false;
        window.removeEventListener('keydown', this.down);
        window.removeEventListener('keyup', this.up);
        window.removeEventListener('blur', this.blur);
        this.keys.clear();
    }

    private loop = (timestamp: number): void => {
        if (!this.running) {
            return;
        }

        const deltaTime =
            (timestamp - this.lastTime) / 1000;

        this.lastTime = timestamp;

        const player = this.characters.find(character => character.id === 'mage');
        if (!player?.sprite.moving) {
            const dirs: [string, number, number][] = [
                ['ArrowUp', 0, -1],
        		['ArrowDown', 0, 1],
        		['ArrowLeft', -1, 0],
        		['ArrowRight', 1, 0],
            ];
            const d = dirs.find((x) => this.keys.has(x[0]));
            
            if (d) {
                let newDir = { x: d[1], y: d[2] }
                player?.moveTo(newDir)
            }
        }

        this.update(deltaTime);
        this.render();

        if (this.running) {
            requestAnimationFrame(this.loop);
        }



        //     	const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
//     	this.last = now;
//     	this.world.update(dt);

//     	if (!this.player.sprite.moving) {
//       		const dirs: [string, number, number][] = [
//         		['ArrowUp', 0, -1],
//         		['ArrowDown', 0, 1],
//         		['ArrowLeft', -1, 0],
//         		['ArrowRight', 1, 0],
//       		];
//       		const d = dirs.find((x) => this.keys.has(x[0]));
//       		if (d) this.world.move(this.player, d[1], d[2]);
//     	}

//     	const ctx = this.canvas.getContext('2d')!;
//     	const m = this.world.map.data;
//     	const scale = Math.min(
//       		this.canvas.width / (m.width * m.tilewidth),
//       		this.canvas.height / (m.height * m.tileheight),
//     	);

// 		ctx.setTransform(1, 0, 0, 1, 0, 0);
// 		ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
// 		ctx.imageSmoothingEnabled = false;

//     	ctx.setTransform(
//       		scale,
//       		0,
//       		0,
//       		scale,
//       		(this.canvas.width - m.width * m.tilewidth * scale) / 2,
//       		(this.canvas.height - m.height * m.tileheight * scale) / 2,
//     	);

//     	this.world.render(ctx);
    };

    update(deltaTime: number): void {
        this.clock.update(deltaTime);

        for (const character of this.characters) {
            character.update(deltaTime);
        }
    }

    render(): void {
        // Canvas renderer.
    }
}

// export class GameEngine {
// 	private keys = new Set<string>();
// 	private frame: number | null = null;
// 	private last = 0;
//   	private down = (e: KeyboardEvent) => {
//     	if (e.key.startsWith('Arrow')) {
//       		e.preventDefault();
//       		this.keys.add(e.key);
//     	}
//   	};

//   	private up = (e: KeyboardEvent) => {
//     	this.keys.delete(e.key);
//   	};

//   	private blur = () => this.keys.clear();

// 	constructor(
// 		private canvas: HTMLCanvasElement,
// 		private world: TilemapSystem,
// 		private player: Character,
// 	) {}

// 	start() {
// 		if (this.frame !== null) return;
// 		window.addEventListener('keydown', this.down);
// 		window.addEventListener('keyup', this.up);
// 		window.addEventListener('blur', this.blur);
// 		this.last = performance.now();
// 		this.frame = requestAnimationFrame(this.tick);
// 	}

// 	stop() {
// 		if (this.frame !== null) cancelAnimationFrame(this.frame);
// 		this.frame = null;
// 		window.removeEventListener('keydown', this.down);
// 		window.removeEventListener('keyup', this.up);
// 		window.removeEventListener('blur', this.blur);
// 		this.keys.clear();
// 	}

//   	private tick = (now: number) => {
//     	const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
//     	this.last = now;
//     	this.world.update(dt);

//     	if (!this.player.sprite.moving) {
//       		const dirs: [string, number, number][] = [
//         		['ArrowUp', 0, -1],
//         		['ArrowDown', 0, 1],
//         		['ArrowLeft', -1, 0],
//         		['ArrowRight', 1, 0],
//       		];
//       		const d = dirs.find((x) => this.keys.has(x[0]));
//       		if (d) this.world.move(this.player, d[1], d[2]);
//     	}

//     	const ctx = this.canvas.getContext('2d')!;
//     	const m = this.world.map.data;
//     	const scale = Math.min(
//       		this.canvas.width / (m.width * m.tilewidth),
//       		this.canvas.height / (m.height * m.tileheight),
//     	);

// 		ctx.setTransform(1, 0, 0, 1, 0, 0);
// 		ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
// 		ctx.imageSmoothingEnabled = false;

//     	ctx.setTransform(
//       		scale,
//       		0,
//       		0,
//       		scale,
//       		(this.canvas.width - m.width * m.tilewidth * scale) / 2,
//       		(this.canvas.height - m.height * m.tileheight * scale) / 2,
//     	);

//     	this.world.render(ctx);
//     	this.frame = requestAnimationFrame(this.tick);
//   	};
// }
