// Eyes that look and blink, and a jaw that moves with the voice. Placed by hand once for each head.
// Until a head has its marks, the painted face stays as it is.
export const MARKS = {};
export class Face { constructor(body, id) { this.b = body; this.on = !!MARKS[id]; } update() {} say() {} }
