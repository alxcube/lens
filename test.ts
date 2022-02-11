import {Canvas, distort, preloadHtmlImage} from './src/index';
import {Distortion} from "./src";

distort<Canvas>(preloadHtmlImage('sss'), Distortion.ARC, [90])
.then(result => {
   return result.image.getImageElement();
});