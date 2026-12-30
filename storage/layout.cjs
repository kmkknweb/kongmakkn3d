// Dimensions are fitted to the inside of the wall lines in the shrine GLB.
// +Z is the entrance. Yaw turns the picking face (+Z) towards the aisle.
const rooms={
 S1:{left:.08,right:5.105,door:[3.295,4.658],center:2.5925},
 S2:{left:5.265,right:11.015,door:[8.348,10.458],center:8.14}
}
const racks=[]
const add=(room,code,x,z,yaw)=>racks.push({id:room+'-'+code,x,z,yaw})
const q=Math.PI/2
for(const [row,x,a] of [['D',.63,q],['C',2.24,-q],['B',2.87,q],['A',4.42,-q]])
 for(let j=1;j<=3;j++)add('S1',row+j,x,7.35-2*j,a)
for(const [row,z,a] of [['D',.615,0],['C',2.455,Math.PI],['B',3.085,0],['A',5.02,Math.PI]])
 for(const j of [1,2])add('S2',row+j,j===1?8.33:6.375,z,a)
add('S2','E2',10.56,1.29,-q)
add('S2','E1',10.56,3.265,-q)
module.exports={rooms,racks}
