export class Quest {
    constructor(
        public id: string,
        public name: string,
        public completed: boolean = false
    ) {}

    complete() {
        this.completed = true;
    }
}

