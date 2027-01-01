export enum ParallelPolicy {
    All = "all",
    Any = "any",
    Race = "race",
    AllSettled = "all-settled"
}

export enum ParallelSuccessPolicy {
    RequireAll,
    RequireOne
}