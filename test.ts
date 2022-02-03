import {Canvas, distort, preloadImg} from './src/index';
import {Distortion} from "./src";

distort<Canvas>(preloadImg('sss'), Distortion.ARC, [90])
.then(result => {
   return result.image.getImageElement()
});