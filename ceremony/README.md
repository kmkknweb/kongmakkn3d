# อาคารอเนกประสงค์ M5.6.2

Building 02 faces the courtyard on the west side of the plan. In the GLB, +Y is up, +X runs to the right when seen from the court, and +Z points toward the viewer. The site transform puts the front post line at (-0.70, 0, 39.72) and rotates the building by +90 degrees around Y. Dimensions are estimates from the plan and the survey photographs. The 15 m front is split into three bays. The back store follows the sloping site boundary and stays closed.

The roof, ceiling and beam switches apply to the assembly. Dedicated wall, post and ceiling views omit obstructions. Returning to ปะรำ restores the full assembly. Left and right are from the courtyard looking at the hall.

The rear murals use separate survey strips. The lower right mural and the landscape by the right roundel have small areas filled from the nearby painted rocks and water where portable barriers obscure the surface. The gables and inner faces use separate survey plates. Sculpted details, relief depths, roof pitches and unseen faces are approximations. Loose equipment, freestanding floodlight towers and items in storage are excluded.

## Build and checks

Use the project dependencies for three, sharp and esbuild. Set PICTURES to a private directory containing the 68 upright survey JPEGs in filename order from IMG20261230123454 through IMG20261230124012. Use a 1580 px long edge and names courtref1_0.jpg through courtref1_67.jpg. Keep originals outside dist. Also provide the original 3072 × 4096 IMG20261230123822.jpg as ceremonyOriginal41.jpg and 3072 × 4096 IMG20261230123532.jpg as ceremonyOriginal9.jpg, plus 4096 × 3072 IMG20261230123514.jpg as ceremonyOriginal5.jpg in the same directory.

Both windows share the same pierced relief and cloud border. The right window reflects the left across the hall so both heads face the courtyard as in the photographs. Each wall retains its own landscape. The left wall uses the centre of photo 41 to connect the two oblique views. The two fish use the sharper left-hand casting in opposite orientations. Carving depths, scale relief and the hidden reverse surfaces are estimates.

```sh
node ceremony/build.cjs
node pavilion/proofs.cjs ceremony-qilin ceremony-qilin-side ceremony-qilin-right ceremony-qilin-right-side ceremony-carp-left ceremony-carp-right ceremony ceremony-front ceremony-inside ceremony-roof ceremony-posts ceremony-ceiling ceremony-wall-left ceremony-wall-center ceremony-wall-right ceremony-west ceremony-east ceremony-left ceremony-right ceremony-plan site exterior street court
node build.cjs
node ceremony/check.cjs
node pavilion/check.cjs
```
