// Which chapters exist in the build so far. Loaded one at a time.
export const READY = ['1.1'];
export const load = async (id) => (await import(`./${id}.js`)).default;
export const LABS = ['lab'];
