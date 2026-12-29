import { drawLessons } from "./prerender";

/** Drawn while this file loads: the build closes its module runner right after, and the app's code can't come in later */
export default await drawLessons();
