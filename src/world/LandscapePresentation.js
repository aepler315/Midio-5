// Listening owns the landscape from frame zero in every registered world.
const landscape = Object.freeze({ performers: true, decorativeActors: true, artificialNearProps: true, inhabitants: true });
export function resolveLandscapePresentation() { return landscape; }
