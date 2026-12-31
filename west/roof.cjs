// Site coordinates in metres. Extend the two outside corners of the storage
// room behind the ceremony hall, rotated by +90° around Y in the site view.
const {placement:[cx,,cz]}=require('../ceremony/scene.cjs')
const {placement:[,,tz]}=require('../tiju/scene.cjs')
const skew=1.44/14.96
// Ease into the extended store over two full court tiles, beyond the canopy.
const {extension}=require('../doors/shutter.cjs')
const fence=z=>cx-6.32-.86-skew*(z-(cz-7.48))-extension*Math.max(0,Math.min(1,(z-30.096)/2))
const back=x=>-1.0971-(4.9143-1.0971)*x/29
const rear=back(fence(0))/(1-skew*(4.9143-1.0971)/29)
const front=tz-1.64 // leave 8 cm clear of the rearmost decoration
const wall=-.08
// The lowest long tile fascia is at 4.179 and the drip edge at X=-.105.
// Provisional 7% cross fall. No longitudinal step at a change of width.
const level=x=>4.04+.07*(x-wall)
module.exports={fence,back,rear,front,wall,level}
