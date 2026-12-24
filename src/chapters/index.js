// Which chapters exist in the build so far. Loaded one at a time.
export const READY = ['0', '1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '3.7', '4.1', '4.2', '4.3', '4.35', '4.4', '4.5', '4.6', '4.7', '5.1', '5.2', '5.3', '5.35', '5.4', '5.5', '5.55', '5.6', '5.7', '6.1', '6.2'];
export const load = async (id) => (await import(`./${id}.js`)).default;
export const LABS = ['lab'];
