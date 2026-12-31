// Sorts newest first and puts undated items last, for the gallery and its modal alike

export const compareDatesDescending = (a?: string, b?: string): number => {
  const timeA = a ? Date.parse(a) : Number.NEGATIVE_INFINITY;
  const timeB = b ? Date.parse(b) : Number.NEGATIVE_INFINITY;
  return timeB - timeA;
};
